/*
 * UI for the Nano flasher (markup: layouts/partials/nano-flasher.html, core: nano-flasher.js).
 * One button per firmware: pick the port, then the core detects board, bootloader and speed,
 * writes and verifies. Errors show one plain sentence plus things to try, and a copyable log.
 */
(function () {
  'use strict';
  const NF = window.NanoFlasher;
  if (!NF) return;

  const LAST_BAUD_KEY = 'modulove.nanoFlasher.lastBaud';  // per-viewer convenience only
  let busy = false;

  function load(key) { try { return window.localStorage.getItem(key); } catch (_) { return null; } }
  function save(key, value) { try { window.localStorage.setItem(key, value); } catch (_) { /* private mode */ } }

  // 115200 then 57600, unless the last successful flash in this browser used 57600.
  function autoSpeeds() {
    return load(LAST_BAUD_KEY) === '57600' ? [57600, 115200] : [115200, 57600];
  }

  async function fetchHex(urls) {
    let lastErr = null;
    for (const url of urls) {
      let res;
      try {
        res = await fetch(url, { cache: 'no-cache' });
      } catch (e) {
        lastErr = new NF.FlashError('HEX_DOWNLOAD', { detail: url + ': ' + (e && e.message) });
        continue;
      }
      if (!res.ok) { lastErr = new NF.FlashError('HEX_DOWNLOAD', { detail: url + ': HTTP ' + res.status }); continue; }
      const image = NF.parseIntelHex(await res.text());   // throws HEX_INVALID
      return { image, name: url };
    }
    throw lastErr;
  }

  function setAllButtons(disabled) {
    document.querySelectorAll('.nano-flasher .nf-start').forEach(function (b) { b.disabled = disabled; });
  }

  function setup(section) {
    const q = (s) => section.querySelector(s);
    const btn = q('.nf-start');
    const prog = q('.upload-progress-container');
    const fill = q('.progress-bar-fill');
    const pct = q('.progress-percent');
    const status = q('.progress-status');
    const found = q('.nf-found');
    const msg = q('.nf-message');
    const title = q('.nf-title');
    const note = q('.nf-note');
    const tips = q('.nf-tips');
    const logBox = q('.nf-log');
    const logText = q('.nf-log-text');
    const copyBtn = q('.nf-copy');
    const boardSel = q('.nf-board');
    const speedSel = q('.nf-speed');
    const skipVerify = q('.nf-skip-verify');
    const reversedBox = q('.nf-reversed');
    const revLabel = q('.nf-rev-label');
    const d = section.dataset;
    let percent = 0;

    if (reversedBox && revLabel) {
      reversedBox.addEventListener('change', function () { revLabel.hidden = !reversedBox.checked; });
    }

    function setProgress(p, text, state) {
      percent = Math.max(0, Math.min(100, p));
      prog.hidden = false;
      fill.style.width = percent + '%';
      pct.textContent = Math.round(percent) + '%';
      status.textContent = text;
      fill.className = 'progress-bar-fill' + (state ? ' ' + state : '');
      status.className = 'progress-status' + (state ? ' ' + state : '');
    }

    function showMessage(kind, x) {
      msg.className = 'nf-message nf-' + kind;
      title.textContent = x.title;
      note.textContent = x.note || '';
      note.hidden = !x.note;
      tips.textContent = '';
      (x.tips || []).forEach(function (t) {
        const li = document.createElement('li');
        li.textContent = t;
        tips.appendChild(li);
      });
      tips.hidden = !(x.tips && x.tips.length);
      msg.hidden = false;
    }

    copyBtn.addEventListener('click', function () {
      const text = logText.textContent;
      const done = function () { copyBtn.textContent = 'Copied!'; setTimeout(function () { copyBtn.textContent = 'Copy log'; }, 2000); };
      const fallback = function () {
        const r = document.createRange();
        r.selectNodeContents(logText);
        const s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
        try { document.execCommand('copy'); done(); } catch (_) { copyBtn.textContent = 'Select the text and copy it'; }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    });

    btn.addEventListener('click', async function () {
      if (busy) return;
      msg.hidden = true;
      logBox.hidden = true;
      logBox.open = false;
      found.hidden = true;
      prog.hidden = true;

      const log = new NF.Log();
      const reversed = !!(reversedBox && reversedBox.checked);
      const board = boardSel ? boardSel.value : 'auto';
      const speed = speedSel ? speedSel.value : 'auto';
      const verify = !(skipVerify && skipVerify.checked);
      log.head('Modulove Nano flasher ' + NF.VERSION);
      log.head('Time: ' + new Date().toISOString());
      log.head('Page: ' + location.href);
      log.head('Browser: ' + navigator.userAgent);
      log.head('Firmware: ' + d.hex + (reversed ? ' (reversed encoder)' : '') + ' from /' + d.dir + '/; LGT8F328P build: ' +
        (d.lgt === 'true' ? 'yes' : 'no') + '; Nano file runs on LGT too: ' + (d.universal === 'true' ? 'yes' : 'no'));
      log.head('Options: board=' + board + ', speed=' + speed + ', verify=' + (verify ? 'on' : 'skipped'));

      const finish = function (kind, x) {
        showMessage(kind, x);
        logText.textContent = log.text();
        logBox.hidden = false;
      };
      const fail = function (e) {
        if (!(e instanceof NF.FlashError)) log.add('ERROR (unexpected) ' + (e && e.stack ? e.stack : String(e)));
        else if (!log.lines.some(function (l) { return l.indexOf('ERROR ') >= 0; })) log.add('ERROR ' + e.code + (e.info && e.info.detail ? ': ' + e.info.detail : ''));
        const x = NF.explain(e);
        const cancelled = e instanceof NF.FlashError && e.code === 'CANCELLED';
        if (!prog.hidden) setProgress(percent, cancelled ? 'Cancelled' : 'Stopped', cancelled ? '' : 'error');
        finish(cancelled ? 'info' : 'error', x);
      };

      if (!navigator.serial || typeof navigator.serial.requestPort !== 'function') { fail(new NF.FlashError('NO_WEBSERIAL')); return; }

      // requestPort() needs the click's user activation: call it before anything else is awaited.
      let port;
      try {
        port = await navigator.serial.requestPort();
      } catch (e) {
        const detail = e ? e.name + ': ' + e.message : '';
        fail(new NF.FlashError(e && e.name === 'SecurityError' ? 'NO_WEBSERIAL' : 'NO_PORT', { detail }));
        return;
      }

      busy = true;
      setAllButtons(true);
      btn.classList.add('uploading');
      try {
        const transport = new NF.WebSerialTransport(port);
        log.head('Port: ' + transport.info());
        setProgress(0, 'Loading firmware...');
        const base = '/' + d.dir + '/' + d.hex;
        const suffix = reversed ? '.reversed' : '';
        const nanoP = fetchHex([base + '.nano' + suffix + '.hex', base + '.nanoOldBootloader' + suffix + '.hex']);
        const lgtP = d.lgt === 'true' ? fetchHex([base + '.lgt8f328p' + suffix + '.hex']).catch(function (e) { return { error: e }; }) : null;
        const nano = await nanoP;
        const lgt = lgtP ? await lgtP : null;   // its error only matters if the board is an LGT8F328P
        log.head('Nano file: ' + nano.name + ' (' + NF.util.fmtInt(nano.image.bytes) + ' bytes)');
        if (lgt) log.head('LGT file: ' + (lgt.error ? 'not loaded (' + lgt.error.message + ')' : lgt.name + ' (' + NF.util.fmtInt(lgt.image.bytes) + ' bytes)'));

        const result = await NF.flash(transport, {
          log,
          speeds: speed === 'auto' ? autoSpeeds() : [Number(speed)],
          speedForced: speed !== 'auto',
          board,
          verify,
          chooseImage: async function (info) {
            if (info.kind !== 'lgt') return nano;
            if (lgt && !lgt.error) return lgt;
            if (lgt && lgt.error) throw lgt.error;
            if (d.universal === 'true') return nano;
            if (nano.image.end > info.limit) return nano;   // the core refuses it (too big): no question needed
            const ok = window.confirm('Your board is an LGT8F328P Nano, but this firmware has no LGT8F328P version. ' +
              'It was made for the Arduino Nano (ATmega328P) and may not run correctly on your board.\n\nFlash it anyway?');
            log.add(ok ? 'no LGT8F328P build: user chose to flash the Nano file' : 'no LGT8F328P build: user cancelled');
            if (!ok) throw new NF.FlashError('CANCELLED');
            return nano;
          },
          onProgress: function (p) {
            if (p.phase === 'connect') setProgress(0, p.text);
            else if (p.phase === 'found') {
              found.textContent = 'Found: ' + p.info.label;
              found.hidden = false;
              setProgress(0, 'Board found');
            } else if (p.phase === 'write') setProgress(p.percent, 'Writing firmware... ' + Math.round(p.percent) + '%');
            else if (p.phase === 'verify') setProgress(p.percent, 'Checking... ' + Math.round(p.percent) + '%');
            else if (p.phase === 'leave') setProgress(100, 'Starting the firmware...');
          }
        });
        save(LAST_BAUD_KEY, String(result.info.baud));
        setProgress(100, result.verified ? 'Upload complete!' : 'Upload complete (not checked)', 'complete');
        finish('ok', {
          title: result.verified ? 'Done! The firmware is written and checked.' : 'Done! The firmware is written. It was not checked, because "Skip verify" is on.',
          note: 'Board: ' + result.info.label + '. ' + NF.util.fmtInt(result.bytes) + ' bytes in ' + (result.ms / 1000).toFixed(1) + ' s.',
          tips: []
        });
      } catch (e) {
        fail(e);
      } finally {
        busy = false;
        setAllButtons(false);
        btn.classList.remove('uploading');
      }
    });
  }

  function init() { document.querySelectorAll('.nano-flasher').forEach(setup); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
