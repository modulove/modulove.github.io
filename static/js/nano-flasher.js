/*
 * Modulove Nano flasher: firmware upload to Arduino-Nano-type boards over the STK500v1
 * serial bootloader protocol (ATmegaBOOT "old bootloader", Optiboot "new bootloader",
 * LGT8F328P bootloaders). No dependencies, no build step.
 *
 * Browser: <script src="/js/nano-flasher.js"> defines window.NanoFlasher.
 *          UI binding: static/js/nano-flasher-ui.js, markup: layouts/partials/nano-flasher.html.
 * Node:    require('.../nano-flasher.js') returns the same object (test transports plug in).
 *
 * Flow (flash()): open port -> explicit DTR/RTS reset pulse -> sync (115200, then 57600 by
 * default, a few attempts each) -> read bootloader version + signature -> LGT fingerprint
 * (READ_PAGE 0x7400 and 0x77FE) -> classify -> pick image -> size check -> write pages ->
 * verify (optional) -> LEAVE_PROGMODE.
 *
 * Transport interface (all async except read's promise semantics noted):
 *   open(baud)                 open the port at this speed
 *   close()                    close it (never throws)
 *   write(Uint8Array)          send bytes
 *   read(n, timeoutMs)         resolve with n bytes, or with fewer (maybe none) at the timeout
 *   setSignals({dtr, rts})     true = asserted
 * A transport throws FlashError('PORT_LOST') when the device goes away and
 * FlashError('PORT_BUSY' | 'OPEN_FAILED') when open() fails. ByteQueue helps implement read().
 *
 * Facts this relies on (measured on real boards, see the A-RYTH-MATIK LGT research notes):
 *  - LGT8F328P bootloaders fake signature 1E 95 0F and report version 5.0 (so does a real
 *    Optiboot 5.0), so an LGT is only recognised by its bootloader code: 16 bytes at 0x7400
 *    and the version word at 0x77FE.
 *  - On the LGT, flash 0x0000-0x0003 and 0x0018-0x001B read back from RAM copies (garbage)
 *    in a read-only session, so they are never used for identification. Inside a write
 *    session they read back what was written, so verify-after-write is fine.
 *  - The LGT bootloader erases a 1 KB block on the first write into it. Pages are therefore
 *    written once each, in order, from 0x0000; an aborted upload leaves the app erased (the
 *    bootloader survives).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NanoFlasher = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VERSION = '1.0.0';

  // ---------------------------------------------------------------- STK500v1 constants
  const STK = {
    OK: 0x10, FAILED: 0x11, INSYNC: 0x14, NOSYNC: 0x15, CRC_EOP: 0x20,
    GET_SYNC: 0x30, GET_PARAMETER: 0x41, ENTER_PROGMODE: 0x50, LEAVE_PROGMODE: 0x51,
    LOAD_ADDRESS: 0x55, PROG_PAGE: 0x64, READ_PAGE: 0x74, READ_SIGN: 0x75
  };
  const PARAM_HW = 0x80, PARAM_SW_MAJOR = 0x81, PARAM_SW_MINOR = 0x82;
  const PAGE = 128;                       // flash page of the ATmega328P; the LGT bootloader takes the same

  // ---------------------------------------------------------------- timing (ms)
  const T = {
    resetLow: 120,       // DTR/RTS released: lets the auto-reset capacitor recharge
    resetWait: 80,       // after asserting DTR/RTS: reset pulse + 65 ms crystal start-up delay
    syncTry: 300,        // wait for an answer to one GET_SYNC
    syncTries: 3,        // GET_SYNC sends per reset
    roundsAuto: 2,       // resets per speed when the speed is detected automatically
    roundsForced: 3,     // resets when the speed is forced (Advanced)
    cmd: 500,            // small commands
    progPage: 1500,      // page write (LGT erases 1 KB on the first page of a block)
    readPage: 1000,
    userWait: 250        // a pause longer than this lets the bootloader time out: sync again
  };

  // ---------------------------------------------------------------- board facts
  const LGT_HEAD_ADDR = 0x7400;
  const LGT_HEAD = [0x11, 0x24, 0x8F, 0xEF, 0x98, 0xE0, 0x9E, 0xBF, 0x8D, 0xBF, 0x94, 0xB7, 0x14, 0xBE, 0x89, 0x2F];
  const LGT_VER_ADDR = 0x77FE;
  const LGT_VER = [0x00, 0x05];
  const TOP_ADDR = 0x7FFE;                // Optiboot keeps its version word here (ATmega, log only)

  // Image must END below these addresses (= room for the application).
  const LIMIT = {
    lgt: 0x7400,         // LGT bootloader 0x7400-0x77FF, emulated EEPROM above
    atmegaboot: 0x7800,  // ATmegaBOOT 0x7800-0x7FFF
    // Optiboot itself sits at 0x7E00, but Nanos are fused for a 2 KB boot section
    // (hfuse 0xDA, lock 0x0F, Arduino boards.txt maximum_size 30720) for both bootloaders:
    // pages 0x7800-0x7DFF are write-protected or would hijack the reset vector.
    optiboot: 0x7800,
    unknown: 0x7400      // forced board with an unknown bootloader: smallest known room
  };

  // Signature (as read with READ_SIGN) -> chip. Optiboot and the LGT bootloaders return
  // compile-time constants (1E 95 0F); ATmegaBOOT returns its compile-time constants too.
  const CHIPS = {
    '1E950F': { name: 'ATmega328P' },
    '1E9514': { name: 'ATmega328' },
    '1E9516': { name: 'ATmega328PB', note: 'should work, not tested' }
  };
  const SMALL_CHIPS = {        // known chips with too little flash
    '1E9406': 'ATmega168', '1E940B': 'ATmega168P', '1E9415': 'ATmega168PB',
    '1E930A': 'ATmega88', '1E930F': 'ATmega88P', '1E9307': 'ATmega8'
  };

  // ---------------------------------------------------------------- helpers
  const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const h2 = (b) => (b < 16 ? '0' : '') + b.toString(16).toUpperCase();
  const hx = (n, w) => '0x' + n.toString(16).toUpperCase().padStart(w || 4, '0');
  function bytesHex(bytes, max) {
    max = max || 24;
    const a = Array.prototype.slice.call(bytes, 0, max).map(h2).join(' ');
    return bytes.length > max ? a + ' ... (' + bytes.length + ' bytes)' : a;
  }
  const fmtInt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sameBytes = (a, b) => a.length === b.length && Array.prototype.every.call(a, (v, i) => v === b[i]);
  const countSame = (a, b) => Array.prototype.reduce.call(a, (n, v, i) => n + (v === b[i] ? 1 : 0), 0);

  // ---------------------------------------------------------------- errors
  class FlashError extends Error {
    constructor(code, info) {
      info = info || {};
      super(code + (info.detail ? ': ' + info.detail : ''));
      this.name = 'FlashError';
      this.code = code;
      this.info = info;
    }
  }

  // ---------------------------------------------------------------- transcript
  class Log {
    constructor() { this.t0 = now(); this.headLines = []; this.lines = []; this.onLine = null; }
    head(line) { this.headLines.push(line); }
    add(msg) {
      const line = '[' + String(Math.round(now() - this.t0)).padStart(6) + ' ms] ' + msg;
      this.lines.push(line);
      if (this.onLine) { try { this.onLine(line); } catch (_) { /* UI only */ } }
    }
    text() { return this.headLines.concat(['---'], this.lines).join('\n'); }
  }

  // ---------------------------------------------------------------- receive buffer
  // Collects incoming chunks; read(n, ms) resolves with n bytes or with what arrived by the timeout.
  class ByteQueue {
    constructor() { this.chunks = []; this.length = 0; this.error = null; this.wake = null; this.total = 0; this.softErrors = 0; }
    push(chunk) {
      if (!chunk || !chunk.length) return;
      this.chunks.push(chunk instanceof Uint8Array ? chunk : Uint8Array.from(chunk));
      this.length += chunk.length;
      this.total += chunk.length;
      this._notify();
    }
    fail(err) { if (!this.error) { this.error = err; this._notify(); } }
    _notify() { const w = this.wake; this.wake = null; if (w) w(); }
    take(n) {
      n = Math.min(n, this.length);
      const out = new Uint8Array(n);
      let o = 0;
      while (o < n) {
        const c = this.chunks[0];
        const k = Math.min(c.length, n - o);
        out.set(c.subarray(0, k), o);
        o += k;
        if (k === c.length) this.chunks.shift(); else this.chunks[0] = c.subarray(k);
      }
      this.length -= n;
      return out;
    }
    clear() { const n = this.length; this.chunks = []; this.length = 0; return n; }
    async read(n, timeoutMs) {
      const deadline = now() + timeoutMs;
      for (;;) {
        if (this.length >= n) return this.take(n);
        if (this.error) throw this.error;
        const left = deadline - now();
        if (left <= 0) return this.take(this.length);
        await new Promise((resolve) => {
          const timer = setTimeout(() => { if (this.wake === done) this.wake = null; resolve(); }, left);
          const done = () => { clearTimeout(timer); resolve(); };
          this.wake = done;
        });
      }
    }
  }

  // ---------------------------------------------------------------- Intel HEX
  function parseIntelHex(text) {
    const mem = new Uint8Array(0x10000).fill(0xFF);
    let base = 0, lineNo = 0, count = 0, min = Infinity, max = -1, eof = false;
    const bad = (why) => new FlashError('HEX_INVALID', { line: lineNo, detail: 'line ' + lineNo + ': ' + why });
    const lines = String(text).split(/\r?\n/);
    for (const raw of lines) {
      lineNo++;
      const s = raw.trim();
      if (!s) continue;
      if (eof) break;
      if (s[0] !== ':' || (s.length - 1) % 2 || !/^:[0-9A-Fa-f]+$/.test(s)) throw bad('not an Intel HEX record');
      const b = [];
      for (let i = 1; i < s.length; i += 2) b.push(parseInt(s.substr(i, 2), 16));
      const len = b[0];
      if (b.length !== len + 5) throw bad('wrong record length');
      if ((b.reduce((a, v) => a + v, 0) & 0xFF) !== 0) throw bad('checksum error');
      const addr = (b[1] << 8) | b[2], type = b[3], data = b.slice(4, 4 + len);
      if (type === 0x00) {
        const abs = base + addr;
        if (abs + len > mem.length) throw bad('address ' + hx(abs + len, 5) + ' is beyond 64 KB');
        for (let i = 0; i < len; i++) mem[abs + i] = data[i];
        count += len;
        if (len) { min = Math.min(min, abs); max = Math.max(max, abs + len - 1); }
      } else if (type === 0x01) {
        eof = true;
      } else if (type === 0x02) {
        base = ((data[0] << 8) | data[1]) << 4;
      } else if (type === 0x04) {
        base = ((data[0] << 8) | data[1]) << 16;
      } else if (type === 0x03 || type === 0x05) {
        // start address: not needed
      } else {
        throw bad('unknown record type ' + h2(type));
      }
    }
    if (!eof) { lineNo = lines.length; throw bad('end record missing (file cut off?)'); }
    if (!count) throw bad('no data');
    return { data: mem.slice(0, max + 1), bytes: count, start: min, end: max + 1 };
  }

  // ---------------------------------------------------------------- STK500v1 link
  class Stk500 {
    constructor(transport, log) { this.t = transport; this.log = log || new Log(); }

    async drain(quietMs) {
      let n = 0;
      const until = now() + 300;
      for (;;) {
        const b = await this.t.read(4096, quietMs || 15);
        if (!b.length) return n;
        n += b.length;
        if (now() > until) return n;
      }
    }

    async resetPulse() {
      await this.t.setSignals({ dtr: false, rts: false });
      await sleep(T.resetLow);
      await this.t.setSignals({ dtr: true, rts: true });
      await sleep(T.resetWait);
    }

    // Send bytes, expect INSYNC <payloadLen bytes> OK. Throws FlashError TIMEOUT / BAD_REPLY.
    async command(name, bytes, payloadLen, timeoutMs, logIt) {
      const t0 = now();
      const out = Uint8Array.from(bytes);
      await this.t.write(out);
      const first = await this.t.read(1, timeoutMs);
      if (!first.length) {
        this.log.add(name + ': sent ' + bytesHex(out, 8) + ', no answer in ' + timeoutMs + ' ms');
        throw new FlashError('TIMEOUT', { cmd: name, detail: name + ': no answer in ' + timeoutMs + ' ms' });
      }
      if (first[0] !== STK.INSYNC) {
        const more = await this.t.read(64, 60);
        const got = bytesHex(Uint8Array.from([first[0]].concat(Array.from(more))));
        this.log.add(name + ': sent ' + bytesHex(out, 8) + ', got ' + got + ' (expected 14 ...)');
        throw new FlashError('BAD_REPLY', { cmd: name, got, detail: name + ': got ' + got + (first[0] === STK.NOSYNC ? ' (NOSYNC)' : '') });
      }
      const rest = await this.t.read(payloadLen + 1, timeoutMs);
      const ms = Math.round(now() - t0);
      if (rest.length < payloadLen + 1) {
        this.log.add(name + ': sent ' + bytesHex(out, 8) + ', got 14 ' + bytesHex(rest) + ' then nothing (' + ms + ' ms)');
        throw new FlashError('TIMEOUT', { cmd: name, detail: name + ': answer cut off after ' + (rest.length + 1) + ' bytes' });
      }
      if (rest[payloadLen] !== STK.OK) {
        const got = '14 ' + bytesHex(rest);
        this.log.add(name + ': sent ' + bytesHex(out, 8) + ', got ' + got + ' (expected ... 10)');
        throw new FlashError('BAD_REPLY', { cmd: name, got, detail: name + ': got ' + got });
      }
      const payload = rest.subarray(0, payloadLen);
      if (logIt !== false) this.log.add(name + ': sent ' + bytesHex(out, 8) + ', got 14 ' + (payloadLen ? bytesHex(payload) + ' ' : '') + '10 (' + ms + ' ms)');
      return payload;
    }

    // Reset + GET_SYNC until the bootloader answers 14 10, then confirm once on a clean line.
    async sync(rounds) {
      for (let r = 1; r <= rounds; r++) {
        await this.resetPulse();
        const junk = await this.drain(15);
        this.log.add('reset ' + r + ': DTR/RTS off ' + T.resetLow + ' ms, on, wait ' + T.resetWait + ' ms' + (junk ? '; discarded ' + junk + ' old bytes' : ''));
        for (let i = 1; i <= T.syncTries; i++) {
          const t0 = now();
          await this.t.write(Uint8Array.of(STK.GET_SYNC, STK.CRC_EOP));
          const got = [];
          let ok = false;
          const deadline = t0 + T.syncTry;
          while (!ok) {
            const left = deadline - now();
            if (left <= 0) break;
            const b = await this.t.read(1, left);
            if (!b.length) break;
            got.push(b[0]);
            ok = got.length >= 2 && got[got.length - 2] === STK.INSYNC && got[got.length - 1] === STK.OK;
          }
          this.log.add('  sync ' + r + '.' + i + ': sent 30 20, got ' + (got.length ? bytesHex(got, 16) : 'nothing') + ' (' + Math.round(now() - t0) + ' ms)');
          if (ok) {
            await sleep(40);
            const late = await this.drain(15);
            try {
              await this.command('  confirm sync', [STK.GET_SYNC, STK.CRC_EOP], 0, T.syncTry);
              if (late) this.log.add('  (discarded ' + late + ' late bytes before confirming)');
              return true;
            } catch (e) {
              if (e.code === 'PORT_LOST') throw e;
              await this.drain(15);
            }
          }
        }
      }
      return false;
    }

    getParam(p) { return this.command('GET_PARAMETER ' + h2(p), [STK.GET_PARAMETER, p, STK.CRC_EOP], 1, T.cmd).then((r) => r[0]); }
    readSign() { return this.command('READ_SIGN', [STK.READ_SIGN, STK.CRC_EOP], 3, T.cmd); }
    enterProgMode() { return this.command('ENTER_PROGMODE', [STK.ENTER_PROGMODE, STK.CRC_EOP], 0, T.cmd); }
    leaveProgMode(timeoutMs) { return this.command('LEAVE_PROGMODE', [STK.LEAVE_PROGMODE, STK.CRC_EOP], 0, timeoutMs || T.cmd); }
    loadAddress(byteAddr, logIt) {
      const w = byteAddr >> 1;  // flash addresses are word addresses
      return this.command('LOAD_ADDRESS ' + hx(byteAddr), [STK.LOAD_ADDRESS, w & 0xFF, (w >> 8) & 0xFF, STK.CRC_EOP], 0, T.cmd, logIt);
    }
    progPage(data, logIt) {
      const n = data.length;
      return this.command('PROG_PAGE', [STK.PROG_PAGE, n >> 8, n & 0xFF, 0x46].concat(Array.from(data), [STK.CRC_EOP]), 0, T.progPage, logIt);
    }
    readPage(n, logIt) { return this.command('READ_PAGE ' + n, [STK.READ_PAGE, n >> 8, n & 0xFF, 0x46, STK.CRC_EOP], n, T.readPage, logIt); }
    async readFlash(byteAddr, n) { await this.loadAddress(byteAddr); return this.readPage(n); }
  }

  // ---------------------------------------------------------------- identification
  async function identify(stk) {
    const id = {};
    id.hw = await stk.getParam(PARAM_HW);
    id.major = await stk.getParam(PARAM_SW_MAJOR);
    id.minor = await stk.getParam(PARAM_SW_MINOR);
    id.sig = Array.from(await stk.readSign());
    id.lgtHead = Array.from(await stk.readFlash(LGT_HEAD_ADDR, 16));
    id.lgtVer = Array.from(await stk.readFlash(LGT_VER_ADDR, 2));
    id.top = Array.from(await stk.readFlash(TOP_ADDR, 2));
    return id;
  }

  // Detection table. Returns info, or throws FlashError for boards we must not flash.
  // board: 'auto' | 'atmega' | 'lgt' (Advanced override; skips "unknown" refusals, never the size refusal)
  function classify(id, baud, board, log) {
    board = board || 'auto';
    const sigKey = id.sig.map(h2).join('');
    const sigText = id.sig.map(h2).join(' ');
    const sw = id.major + '.' + id.minor;
    const headSame = countSame(id.lgtHead, LGT_HEAD);
    const isLgtHead = headSame === LGT_HEAD.length;
    const isLgtVer = sameBytes(id.lgtVer, LGT_VER);
    const warnings = [];
    const base = { baud, hw: id.hw, sw, sig: sigText, lgtHead: bytesHex(id.lgtHead), lgtVer: bytesHex(id.lgtVer), top: bytesHex(id.top), forced: board !== 'auto', warnings };
    const say = (m) => { warnings.push(m); if (log) log.add('note: ' + m); };

    // A chip that is too small is refused even with an override: the image cannot fit.
    if (SMALL_CHIPS[sigKey] || (id.sig[0] === 0x1E && (id.sig[1] === 0x94 || id.sig[1] === 0x93))) {
      const kb = id.sig[1] === 0x94 ? 16 : 8;
      throw new FlashError('CHIP_TOO_SMALL', Object.assign(base, {
        chip: SMALL_CHIPS[sigKey] || 'unknown ' + kb + ' KB chip', kb,
        chipText: SMALL_CHIPS[sigKey] ? 'an ' + SMALL_CHIPS[sigKey] + ' chip with only ' + kb + ' KB of memory' : 'a chip with only ' + kb + ' KB of memory',
        detail: 'signature ' + sigText
      }));
    }

    const lgtLabel = (b) => 'LGT8F328P Nano, LGT bootloader' + (b === 115200 ? ' (Nulllab type)' : '') + ', ' + b + ' baud';
    const asLgt = (extra) => Object.assign(base, {
      kind: 'lgt', chip: 'LGT8F328P', bootloader: 'LGT8F328P bootloader ' + sw + (baud === 115200 ? ' (Nulllab type)' : ' (lgt8fx type)'),
      limit: LIMIT.lgt, label: lgtLabel(baud)
    }, extra || {});

    if (board === 'lgt') {
      if (!isLgtHead || !isLgtVer) say('board forced to LGT8F328P, but the LGT bootloader was not recognised (' + headSame + '/16 bytes match)');
      return asLgt();
    }
    if (isLgtHead && isLgtVer && board !== 'atmega') {
      if (sigKey !== '1E950F') say('LGT bootloader with an unusual signature ' + sigText);
      if (sw !== '5.0') say('LGT bootloader reports version ' + sw + ' (expected 5.0)');
      return asLgt();
    }
    if (board === 'auto' && (isLgtHead || headSame >= 12)) {
      throw new FlashError('UNKNOWN_BOOTLOADER', Object.assign(base, {
        what: 'an LGT8F328P bootloader we do not know',
        detail: 'LGT bootloader head ' + headSame + '/16 bytes, version bytes ' + bytesHex(id.lgtVer)
      }));
    }
    // Wherever LGT bootloader code sits at 0x7400, nothing may be written there, whatever the override says.
    const lgtCodeAt7400 = isLgtHead || headSame >= 12;
    if (board === 'atmega' && lgtCodeAt7400) say('board forced to Arduino Nano (ATmega), but LGT8F328P bootloader code was found at 0x7400: room limited to ' + fmtInt(LIMIT.lgt) + ' bytes');

    // ATmega
    const chip = CHIPS[sigKey];
    if (!chip) {
      if (board === 'auto') throw new FlashError('UNKNOWN_SIGNATURE', Object.assign(base, { detail: 'signature ' + sigText }));
      say('unknown signature ' + sigText + ', continuing because the board was chosen under Advanced');
    }
    const chipName = chip ? chip.name : 'unknown chip ' + sigText;
    if (chip && chip.note) say(chip.name + ': ' + chip.note);
    let boot, limit, kindText;
    if (id.major === 1 && id.minor === 16) {
      boot = 'ATmegaBOOT ' + sw; limit = LIMIT.atmegaboot; kindText = 'old bootloader';
    } else if (id.major >= 4 && id.major <= 8) {
      boot = 'Optiboot ' + sw; limit = LIMIT.optiboot; kindText = 'new bootloader (Optiboot ' + sw + ')';
    } else if (board === 'auto') {
      throw new FlashError('UNKNOWN_BOOTLOADER', Object.assign(base, { what: 'a bootloader we do not know', detail: 'version ' + sw + ', HW ' + id.hw }));
    } else {
      boot = 'unknown bootloader ' + sw; limit = LIMIT.unknown; kindText = 'unknown bootloader ' + sw;
      say('unknown bootloader version ' + sw + ': using the smallest known room, ' + fmtInt(limit) + ' bytes');
    }
    if (lgtCodeAt7400) limit = Math.min(limit, LIMIT.lgt);
    return Object.assign(base, {
      kind: 'atmega', chip: chipName, bootloader: boot, limit,
      label: 'Arduino Nano (' + chipName + (chip && chip.note ? ', ' + chip.note : '') + '), ' + kindText + ', ' + baud + ' baud'
    });
  }

  // ---------------------------------------------------------------- connect
  async function connect(transport, stk, opts, log, progress) {
    const speeds = opts.speeds && opts.speeds.length ? opts.speeds : [115200, 57600];
    const rounds = opts.speedForced ? T.roundsForced : T.roundsAuto;
    for (const baud of speeds) {
      progress({ phase: 'connect', percent: 0, text: 'Connecting at ' + baud + ' baud...' });
      log.add('open port at ' + baud + ' baud');
      await transport.open(baud);
      let ok = false;
      try {
        ok = await stk.sync(rounds);
      } catch (e) {
        await transport.close();
        throw e;
      }
      if (ok) { log.add('bootloader answers at ' + baud + ' baud'); return baud; }
      log.add('no answer at ' + baud + ' baud; close port');
      await transport.close();
    }
    throw new FlashError(opts.speedForced ? 'NO_ANSWER_FORCED' : 'NO_ANSWER', { speeds, detail: 'no sync at ' + speeds.join(' / ') + ' baud' });
  }

  function describeId(id, log) {
    log.add('bootloader: HW ' + id.hw + ', SW ' + id.major + '.' + id.minor + '; signature ' + bytesHex(id.sig) +
      '; 0x7400: ' + bytesHex(id.lgtHead) + '; 0x77FE: ' + bytesHex(id.lgtVer) + '; 0x7FFE: ' + bytesHex(id.top));
  }

  // Detection only (no writes). Returns info; throws FlashError like flash().
  async function detect(transport, opts) {
    opts = opts || {};
    const log = opts.log || new Log();
    const progress = opts.onProgress || function () {};
    const stk = new Stk500(transport, log);
    let open = false;
    try {
      const baud = await connect(transport, stk, opts, log, progress);
      open = true;
      const id = await identify(stk);
      describeId(id, log);
      const info = classify(id, baud, opts.board, log);
      log.add('found: ' + info.label);
      try { await stk.leaveProgMode(); } catch (_) { /* detection is done anyway */ }
      return info;
    } catch (e) {
      const err = normalizeError(e, 'identify', false);
      log.add('ERROR ' + err.code + (err.info.detail ? ': ' + err.info.detail : ''));
      throw err;
    } finally {
      if (open) await transport.close();
    }
  }

  function normalizeError(e, phase, writing) {
    let err = e instanceof FlashError ? e : new FlashError('INTERNAL', { detail: (e && (e.name + ': ' + e.message)) || String(e) });
    if (err.code === 'TIMEOUT' || err.code === 'BAD_REPLY') {
      const map = { identify: 'IDENTIFY_FAILED', write: 'WRITE_FAILED', verify: 'VERIFY_FAILED', leave: 'LEAVE_FAILED' };
      err = new FlashError(map[phase] || 'IDENTIFY_FAILED', Object.assign({}, err.info, { cause: err.code }));
    }
    err.info.phase = err.info.phase || phase;
    err.info.writing = writing;
    return err;
  }

  // ---------------------------------------------------------------- flash
  // opts: speeds [baud...], speedForced, board ('auto'|'atmega'|'lgt'), verify (default true),
  //       chooseImage(info) -> Promise<{ image (parseIntelHex result), name }>,
  //       onProgress({phase, percent, text, info}), log (Log)
  async function flash(transport, opts) {
    opts = opts || {};
    const log = opts.log || new Log();
    const progress = opts.onProgress || function () {};
    const verify = opts.verify !== false;
    const stk = new Stk500(transport, log);
    const t0 = now();
    let phase = 'connect', writing = false, open = false, info = null, baud = null;
    let addr = 0;
    try {
      baud = await connect(transport, stk, opts, log, progress);
      open = true;

      phase = 'identify';
      const id = await identify(stk);
      describeId(id, log);
      info = classify(id, baud, opts.board, log);
      log.add('found: ' + info.label + ' (room for ' + fmtInt(info.limit) + ' bytes)');
      progress({ phase: 'found', percent: 0, info, text: 'Found: ' + info.label });

      const tPick = now();
      const pick = await opts.chooseImage(info);
      const image = pick.image;
      log.add('image: ' + (pick.name || '?') + ', ' + fmtInt(image.bytes) + ' bytes, ' + hx(image.start) + '-' + hx(image.end - 1));
      if (image.end > info.limit) {
        throw new FlashError('IMAGE_TOO_BIG', { need: image.end, room: info.limit, detail: 'image ends at ' + hx(image.end) + ', limit ' + hx(info.limit) });
      }
      if (now() - tPick > T.userWait) {
        log.add('waited ' + Math.round(now() - tPick) + ' ms for the image: sync again');
        if (!(await stk.sync(T.roundsForced))) throw new FlashError('IDENTIFY_FAILED', { detail: 'no sync at ' + baud + ' baud after waiting' });
      }

      phase = 'write';
      await stk.enterProgMode();
      const pages = Math.ceil(image.end / PAGE);
      const steps = verify ? pages * 2 : pages;
      let step = 0;
      const tW = now();
      progress({ phase: 'write', percent: 0, info, text: 'Writing firmware...' });
      for (let p = 0; p < pages; p++) {
        addr = p * PAGE;
        const chunk = new Uint8Array(PAGE).fill(0xFF);
        chunk.set(image.data.subarray(addr, Math.min(addr + PAGE, image.data.length)));
        writing = true;
        const ta = now();
        await stk.loadAddress(addr, false);
        await stk.progPage(chunk, false);
        if (p < 2 || p === pages - 1 || p % 32 === 0) log.add('write ' + hx(addr) + ' 128 bytes: ok (' + Math.round(now() - ta) + ' ms)');
        step++;
        progress({ phase: 'write', percent: (step / steps) * 100, info, addr, text: 'Writing firmware...' });
      }
      log.add('wrote ' + pages + ' pages (' + fmtInt(pages * PAGE) + ' bytes) in ' + Math.round(now() - tW) + ' ms');

      if (verify) {
        phase = 'verify';
        const tV = now();
        for (let p = 0; p < pages; p++) {
          addr = p * PAGE;
          const ta = now();
          await stk.loadAddress(addr, false);
          const got = await stk.readPage(PAGE, false);
          const want = new Uint8Array(PAGE).fill(0xFF);
          want.set(image.data.subarray(addr, Math.min(addr + PAGE, image.data.length)));
          for (let i = 0; i < PAGE; i++) {
            if (got[i] !== want[i]) {
              let diffs = 0;
              for (let k = 0; k < PAGE; k++) if (got[k] !== want[k]) diffs++;
              log.add('verify ' + hx(addr) + ': wrote ' + bytesHex(want.subarray(i, i + 8)) + ', read ' + bytesHex(got.subarray(i, i + 8)) + ' at ' + hx(addr + i) + ' (' + diffs + ' bytes differ in this page)');
              throw new FlashError('VERIFY_MISMATCH', { addr: addr + i, wrote: want[i], read: got[i], detail: 'at ' + hx(addr + i) + ': wrote ' + h2(want[i]) + ', read ' + h2(got[i]) });
            }
          }
          if (p < 2 || p === pages - 1 || p % 32 === 0) log.add('verify ' + hx(addr) + ': ok (' + Math.round(now() - ta) + ' ms)');
          step++;
          progress({ phase: 'verify', percent: (step / steps) * 100, info, addr, text: 'Checking...' });
        }
        log.add('verified ' + pages + ' pages in ' + Math.round(now() - tV) + ' ms');
      } else {
        log.add('verify skipped');
      }

      phase = 'leave';
      progress({ phase: 'leave', percent: 100, info, text: 'Starting the firmware...' });
      try {
        await stk.leaveProgMode();
      } catch (e) {
        if (e.code === 'PORT_LOST') throw e;
        log.add('LEAVE_PROGMODE not answered (the firmware is written; it starts after a reset)');
      }
      const ms = Math.round(now() - t0);
      log.add('done in ' + ms + ' ms');
      return { info, bytes: image.bytes, end: image.end, pages, verified: verify, ms, name: pick.name };
    } catch (e) {
      const err = normalizeError(e, phase, writing);
      if (phase === 'write' || phase === 'verify') err.info.addr = err.info.addr !== undefined ? err.info.addr : addr;
      if (info) err.info.board = info;
      log.add('ERROR ' + err.code + (err.info.detail ? ': ' + err.info.detail : ''));
      if (open && err.code !== 'PORT_LOST' && (phase === 'write' || phase === 'verify')) {
        try { await stk.drain(15); await stk.leaveProgMode(200); } catch (_) { /* best effort */ }
      }
      throw err;
    } finally {
      if (open) await transport.close();
    }
  }

  // ---------------------------------------------------------------- plain-language texts
  const PARTLY_ERASED = 'The old firmware is now partly overwritten, so the module will not run until an upload works. ' +
    'Nothing is broken: the bootloader is still there, so you can simply try again.';
  const TIP_REPLUG = 'Unplug the USB cable, wait 5 seconds, plug it in again and try once more. ' +
    '(On Windows the USB chip, a CH340, can hang after the rack power was switched.)';

  // Returns { title, note, tips[] } for an error (FlashError or anything else).
  function explain(err) {
    const e = err instanceof FlashError ? err : new FlashError('INTERNAL', { detail: String(err && err.message || err) });
    const i = e.info || {};
    const at = i.addr !== undefined ? ' (at address ' + hx(i.addr) + ')' : '';
    const note = i.writing ? PARTLY_ERASED : '';
    switch (e.code) {
      case 'NO_WEBSERIAL':
        return { title: 'This browser cannot flash firmware.', tips: [
          'Open this page in Chrome or Edge on a computer (Windows, Mac or Linux).',
          'Firefox, Safari, phones and tablets cannot connect to USB serial devices.'] };
      case 'NO_PORT':
        return { title: 'No port was chosen.', tips: [
          'Click the button again and pick the module\'s port in the list (often called "USB-SERIAL CH340" or "USB Serial").',
          'Is the list empty? Use a USB cable that carries data (many charging cables do not), and install the CH340 driver on Windows or macOS.'] };
      case 'PORT_BUSY':
        return { title: 'The port is in use by another program.', tips: [
          'Close the Arduino IDE (and its Serial Monitor), other serial programs, and other browser tabs with a Modulove flash or test page.',
          TIP_REPLUG] };
      case 'OPEN_FAILED':
        return { title: 'The port could not be opened.', tips: [TIP_REPLUG, 'Reload this page and pick the port again.'] };
      case 'NO_ANSWER':
        return { title: 'The module did not answer (tried ' + (i.speeds || [115200, 57600]).join(' and ') + ' baud).', note: 'Nothing was written; the module still has its old firmware.', tips: [
          TIP_REPLUG,
          'Use a USB cable that carries data (many charging cables do not), and check that the Nano\'s power LED is on.',
          'Still no answer? Press the reset button on the Nano just as you click the button. If Windows shows the port as an unknown device, install the CH340 driver.'] };
      case 'NO_ANSWER_FORCED':
        return { title: 'The module did not answer at ' + (i.speeds || []).join(' / ') + ' baud (the speed chosen under Advanced).', note: 'Nothing was written; the module still has its old firmware.', tips: [
          'Open "Advanced", set Speed back to "Automatic" and try again.',
          TIP_REPLUG] };
      case 'IDENTIFY_FAILED':
        return { title: 'The module answered, then stopped answering properly.', note: 'Nothing was written; the module still has its old firmware.', tips: [
          'Try again.', TIP_REPLUG, 'If it keeps failing, copy the log below and send it to us.'] };
      case 'CHIP_TOO_SMALL':
        return { title: 'This board has ' + (i.chipText || 'a chip with too little memory') + ', too small for this firmware.', note: 'Nothing was written.', tips: [
          'Use a Nano with an ATmega328P chip (32 KB). The chip name is printed on the big chip.'] };
      case 'UNKNOWN_SIGNATURE':
        return { title: 'This chip is not supported (signature ' + (i.sig || '?') + ').', note: 'Nothing was written; the module still has its old firmware.', tips: [
          'Copy the log below and send it to us, so we can help.',
          'If you are sure your board is an Arduino Nano or an LGT8F328P Nano, choose it under "Advanced" and try again.'] };
      case 'UNKNOWN_BOOTLOADER':
        return { title: 'The module answered, but it has ' + (i.what || 'a bootloader we do not know') + ' (version ' + (i.sw || '?') + ', ' + (i.baud || '?') + ' baud).', note: 'Nothing was written; the module still has its old firmware.', tips: [
          'Copy the log below and send it to us.',
          'If you know your board, choose it under "Advanced" and try again.'] };
      case 'IMAGE_TOO_BIG':
        return { title: 'This firmware is too big for your board: it needs ' + fmtInt(i.need) + ' bytes, the board has room for ' + fmtInt(i.room) + '.', note: 'Nothing was written; the module still has its old firmware.', tips: [
          'Copy the log below and send it to us.'] };
      case 'HEX_DOWNLOAD':
        return { title: 'The firmware file could not be loaded.', note: 'Nothing was written.', tips: [
          'Check your internet connection, reload the page and try again.',
          'If it keeps failing, tell us which firmware you tried.'] };
      case 'HEX_INVALID':
        return { title: 'The firmware file is damaged (' + (i.detail || '?') + ').', note: 'Nothing was written.', tips: [
          'Reload the page and try again.', 'If it keeps failing, tell us which firmware you tried.'] };
      case 'WRITE_FAILED':
        return { title: 'The module stopped answering while the firmware was written' + at + '.', note, tips: [
          TIP_REPLUG,
          'Plug the module straight into the computer (no USB hub) and switch the rack power off while flashing.'] };
      case 'VERIFY_MISMATCH':
        return { title: 'The check after writing found a wrong byte' + (i.addr !== undefined ? ' at address ' + hx(i.addr) : '') + '.', note: 'The firmware on the module is not correct, so it may not run.', tips: [
          'Try again.',
          'Use another USB cable or USB port, without a hub.',
          'If it keeps failing at the same address, copy the log below and send it to us.'] };
      case 'VERIFY_FAILED':
        return { title: 'The module stopped answering while the firmware was checked' + at + '.', note: 'The firmware was written, but not checked.', tips: [
          'Try again.', TIP_REPLUG] };
      case 'PORT_LOST':
        return { title: 'The connection to the module was lost' + (i.writing ? ' while the firmware was written' : '') + '.', note: note || (i.phase === 'verify' ? 'The firmware was written, but not checked.' : ''), tips: [
          'Check that the USB cable is plugged in firmly, then try again.',
          TIP_REPLUG] };
      case 'CANCELLED':
        return { title: 'Cancelled. Nothing was written.', tips: [] };
      default:
        return { title: 'Something went wrong in the flasher.', note: i.writing ? PARTLY_ERASED : '', tips: [
          'Reload the page and try again.', 'If it keeps failing, copy the log below and send it to us.'] };
    }
  }

  // ---------------------------------------------------------------- Web Serial transport
  const SOFT_READ_ERRORS = /^(BreakError|FramingError|ParityError|BufferOverrunError)$/;
  function lost(e) { return new FlashError('PORT_LOST', { detail: e ? (e.name || 'Error') + ': ' + e.message : 'port closed' }); }

  class WebSerialTransport {
    constructor(port) {
      this.port = port;
      this.q = new ByteQueue();
      this.isOpen = false;
      this.reader = null;
      this.writer = null;
      this.pump = null;
      this._onDisconnect = (ev) => {
        if (ev && (ev.target === this.port || ev.port === this.port)) this.q.fail(lost({ name: 'Disconnected', message: 'the USB device was unplugged' }));
      };
    }
    info() {
      try {
        const i = this.port.getInfo ? this.port.getInfo() : {};
        if (!i.usbVendorId) return 'not a USB device (or unknown)';
        const v = i.usbVendorId.toString(16).toUpperCase().padStart(4, '0');
        const p = (i.usbProductId || 0).toString(16).toUpperCase().padStart(4, '0');
        const names = { '1A86:7523': 'CH340', '1A86:5523': 'CH341', '1A86:55D4': 'CH9102', '0403:6001': 'FTDI FT232R', '10C4:EA60': 'CP210x' };
        return 'USB ' + v + ':' + p + (names[v + ':' + p] ? ' (' + names[v + ':' + p] + ')' : '');
      } catch (_) { return 'unknown'; }
    }
    async open(baud) {
      this.q = new ByteQueue();
      try {
        await this.port.open({ baudRate: baud, bufferSize: 8192 });
      } catch (e) {
        const msg = (e && (e.name + ': ' + e.message)) || String(e);
        if (e && (e.name === 'NetworkError' || e.name === 'InvalidStateError')) throw new FlashError('PORT_BUSY', { detail: msg });
        throw new FlashError('OPEN_FAILED', { detail: msg });
      }
      this.isOpen = true;
      this.writer = this.port.writable.getWriter();
      if (typeof navigator !== 'undefined' && navigator.serial) navigator.serial.addEventListener('disconnect', this._onDisconnect);
      this.pump = this._pump();
    }
    async _pump() {
      while (this.isOpen && this.port.readable) {
        const reader = this.port.readable.getReader();
        this.reader = reader;
        try {
          for (;;) {
            const r = await reader.read();
            if (r.done) return;
            if (r.value && r.value.length) this.q.push(r.value);
          }
        } catch (e) {
          if (!this.isOpen) return;
          if (e && SOFT_READ_ERRORS.test(e.name)) { this.q.softErrors++; continue; }  // a new readable follows
          this.q.fail(lost(e));
          return;
        } finally {
          try { reader.releaseLock(); } catch (_) { /* already released */ }
          this.reader = null;
        }
      }
      if (this.isOpen) this.q.fail(lost());
    }
    async close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      if (typeof navigator !== 'undefined' && navigator.serial) navigator.serial.removeEventListener('disconnect', this._onDisconnect);
      try { if (this.reader) await this.reader.cancel(); } catch (_) { /* ignore */ }
      try { await this.pump; } catch (_) { /* ignore */ }
      try { this.writer.releaseLock(); } catch (_) { /* ignore */ }
      try { await this.port.close(); } catch (_) { /* ignore */ }
    }
    async write(bytes) {
      if (this.q.error) throw this.q.error;
      try { await this.writer.write(bytes); } catch (e) { const l = lost(e); this.q.fail(l); throw l; }
    }
    read(n, timeoutMs) { return this.q.read(n, timeoutMs); }
    async setSignals(s) {
      if (this.q.error) throw this.q.error;
      try { await this.port.setSignals({ dataTerminalReady: !!s.dtr, requestToSend: !!s.rts }); } catch (e) { const l = lost(e); this.q.fail(l); throw l; }
    }
  }

  return {
    VERSION, STK, PAGE, LIMIT, LGT_HEAD, LGT_HEAD_ADDR, LGT_VER, LGT_VER_ADDR, TIMING: T,
    FlashError, Log, ByteQueue, Stk500, WebSerialTransport,
    parseIntelHex, identify, classify, detect, flash, explain,
    util: { bytesHex, hx, fmtInt }
  };
});
