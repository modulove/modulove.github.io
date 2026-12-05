---
title: "A-RYTH-MATIK Beta Firmware"
layout: "single"
url: "/arythmatik/beta/"
noindex: true
sitemap:
  disable: true
description: "Beta firmware for A-RYTH-MATIK testers: new concepts and upcoming changes, before they are released."
---

<img src="https://dl.modulove.de/module/arythmatik/img/A-Ryth-Matik_Logo_Gradient.png" alt="A-RYTH-MATIK Logo" class="module-header-logo">

# A-RYTH-MATIK Beta Firmware

New firmware to try before it is released. Everything here is new and may still change; each one shows "beta" and its version on the start screen.

**How to flash:** exactly as on the [firmware page](/arythmatik/): connect the module by USB (Eurorack power off) and press the button. The flasher finds the board (Arduino Nano or LGT8F328P) and its bootloader by itself; the same files run on both. Every beta sets the encoder direction in the module setup, so there is no "reversed encoder" option.

**Module setup (all betas):** hold the encoder button while switching the module on. ENCODER: turn the knob clockwise, the module finds out which encoder it has. PANEL: normal or upside down (display turned, CLK and RST swapped, OUT1-3 swapped with OUT4-6). SAVE: click. The setup belongs to the module and stays when you flash other firmware. Your module is mounted upside down? Set PANEL to UPSIDE DOWN once, and every beta follows it.

**Going back:** flash any firmware from the [firmware page](/arythmatik/) at any time.

**Feedback:** tell us what you patched, what you heard and anything that felt odd, and which beta you used (the version on the start screen). Open an issue on [GitHub](https://github.com/modulove/A-RYTH-MATIK/issues) and put "beta" and the firmware name in the title.

**Source:** every beta has its own folder in the [A-RYTH-MATIK repository](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware), for example [ARYTHMATIK_Euclid-beta](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Euclid-beta). Cartograph, Red Dots and aColony contain GPL-3.0 code or data and are licensed under the GPL-3.0; see the LICENSE file in their folders.

---

<div class="firmware-section">

## BeatSeq (beta b1)

<div class="firmware-header">
  <div class="firmware-image">🎛️</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>A drum sequencer with accents: three voices (BD, SD, HH) on OUT1-3, their accents on OUT4-6. An accented step fires the voice and its accent together</li>
      <li>8 patterns of 16 steps; every step is off, a hit or an accent. Length 1-16 per pattern; a new pattern starts when the playing one ends</li>
      <li>A chain of up to 16 patterns, internal clock (30-300 BPM) or CLK, swing 50-75 %</li>
      <li>Six example patterns to start with (4/4, breakbeat, half-time, four-on-the-floor, fill, tresillo)</li>
      <li>Inspired by Beat of SignalFunctionSet for VCV Rack</li>
    </ul>
  </div>
</div>

**Controls:**
- **Turn**: move the cursor along the steps · **Click**: off, hit, accent · **Press + turn**: next or previous voice row
- **Hold**: menu (pattern, length, chain, tempo, clock, swing, run, copy, clear, save) · in the menu turn = select, click = edit, hold = back

**Please test:** editing, the chain and pattern switching, an external clock at CLK (also fast), RST, swing, and that patterns are kept after switching off.

{{< encoder_firmware_button hex="ARYTHMATIK_BeatSeq" reversed="false" buttonText="Flash BeatSeq beta" oledImage="/images/arythmatik/beta/BeatSeq_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Zeitmaschine (beta b1)

<div class="firmware-header">
  <div class="firmware-image">⏱️</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>A master clock: internal tempo 20-300 BPM, or a clock at CLK with 1, 2, 4, 8 or 24 PPQN (the measured tempo is shown)</li>
      <li>Six outputs, each with its own rate (x8 to /32), an 8-step mask, a gate length (trigger or 10-90 %) and a mode: clock, reset or run</li>
      <li>Swing 50-75 %; start and stop on the module or at RST (reset or run/stop)</li>
      <li>Inspired by Count of SignalFunctionSet for VCV Rack</li>
    </ul>
  </div>
</div>

**Controls:**
- **Turn**: select (tempo, swing, clock source, PPQN, RST mode, then rate, steps, gate and mode of each output) · **Click**: edit / done · **Press + turn**: coarse steps
- **Hold 1 s**: start / stop · **Double click**: all outputs start again on the next beat

**Please test:** rates and step masks against a reference, swing, start/stop, RST in both modes, an external clock at different PPQN, and that settings are kept after switching off.

{{< encoder_firmware_button hex="ARYTHMATIK_Zeitmaschine" reversed="false" buttonText="Flash Zeitmaschine beta" oledImage="/images/arythmatik/beta/Zeitmaschine_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Euclid (beta b3)

<div class="firmware-header">
  <div class="firmware-image">🔢</div>
  <div class="firmware-description">
    <h4>What is new</h4>
    <ul>
      <li>New in b3: the module setup (hold the button while switching on) replaces the settings screen of b2. Upside down now also swaps CLK/RST and the outputs. If you saved "180°" in b2 on a normal panel, set PANEL back to NORMAL</li>
      <li>Real Euclidean rhythms: the hits are spread evenly over the length you set with LIMIT, not over 16 steps (E(3,8), E(5,12), E(7,12) ... now play as they should)</li>
      <li>OFFSET turns the pattern within its length; HITS goes up to the length</li>
      <li>Each circle shows exactly as many steps as the length</li>
      <li>The presets play the rhythms they were made for</li>
      <li>Everything else works as in the released Euclid; saved slots carry over both ways</li>
    </ul>
  </div>
</div>

**Please test:** the module setup (encoder, panel, power off and on again), different LIMIT values with several HITS and OFFSET settings, the presets, random and random advance, save/load, and a fast external clock.

{{< encoder_firmware_button hex="ARYTHMATIK_Euclid-beta" reversed="false" buttonText="Flash Euclid beta" oledImage="/images/arythmatik/beta/Euclid-beta_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Euclid XOX (beta b1)

<div class="firmware-header">
  <div class="firmware-image">✏️</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>Euclid with a step editor: every channel plays its Euclidean rhythm or a pattern you draw step by step, XOX style</li>
      <li>The editor starts from the Euclidean pattern that was playing; OFFSET still rotates a drawn pattern, changing HITS makes the channel Euclidean again</li>
      <li>Mute mode: pick channels one by one and mute or unmute them</li>
      <li>Autosave: 10 s after the last change the working state is saved and comes back at power-up, drawn patterns included</li>
      <li>Based on EUCLID + XOX by Joaquín Contreras Soto, a community fork (<a href="https://github.com/jkocontreras/A-RYTH-MATIK/tree/eucli-xox">jkocontreras/A-RYTH-MATIK</a>), on the Euclid beta b3 engine</li>
    </ul>
  </div>
</div>

**Controls (in addition to Euclid):**
- **Channel menu**: after PROB comes the XOX editor: turn = cursor, click = step on/off, hold = back
- **M**: click = mute mode (turn = channel, click = mute/unmute, hold = leave) · hold = mute all, click = unmute all
- **Hold on a channel** in the top menu: mute / unmute it

Your Euclid slots are taken over at the first start. Euclid XOX keeps drawn patterns in its slots, so after going back to Euclid the slots start fresh with the presets.

{{< encoder_firmware_button hex="ARYTHMATIK_Euclid-XOX" reversed="false" buttonText="Flash Euclid XOX beta" oledImage="/images/arythmatik/beta/EuclidXOX_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Trigger Looper (beta b1)

<div class="firmware-header">
  <div class="firmware-image">🔁</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>A six-track trigger looper: record hits live with the encoder or at RST, or place them step by step, one output per track</li>
      <li>One-loop takes and continuous overdubs; the last overdub can be undone</li>
      <li>Ratchets per step: 1-16 hits, spread over 25-100 % of the step, even or accelerating</li>
      <li>Two patterns A/B of 1-32 steps each, pattern switch at the loop start, fills from RST, live mutes</li>
      <li>Internal clock 40-240 BPM or CLK; patterns are kept after switching off</li>
      <li>By Mathias (s0ca), a community firmware (<a href="https://github.com/s0ca/A-RYTH-MATIK_CFW">s0ca/A-RYTH-MATIK_CFW</a>)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Turn**: select a track · **Click**: arm a one-loop take (REC from the next step 1) · **Hold 1 s**: continuous overdub (DUB), the same again ends it
- **Hold + turn clockwise**: menu (patterns A/B, clock source, tempo, start/stop, edit track, undo, clear) · **Hold + turn counterclockwise**: mute screen
- **Edit track**: turn = cursor, click = step on/off, hold + turn = the step's ratchet, hold = leave and save
- **Hold 2 s** during playback: clear the selected track · **RST**: records hits during a take, starts a fill during playback

The full manual is in the [firmware's README](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_TriggerLooper).

**Please test:** takes and overdubs with the encoder and at RST, ratchets at different tempos and with an external clock, A/B switching and fills, mutes, and that patterns are kept after switching off.

{{< encoder_firmware_button hex="ARYTHMATIK_TriggerLooper" reversed="false" buttonText="Flash Trigger Looper beta" oledImage="/images/arythmatik/beta/TriggerLooper_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Trigger Router (beta b1)

<div class="firmware-header">
  <div class="firmware-image">🔀</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>Distributes the hits at CLK across the six outputs; RST restarts or steers the routing</li>
      <li>Groups: each output plays 0-16 hits in a row before the next one takes over</li>
      <li>Steps: a loop of 1-16 steps, each an output or a rest</li>
      <li>Interval: the time since the previous hit picks the output (adjustable bounds, 5-1000 ms)</li>
      <li>Switch: all hits to one output, RST moves on to the next · Random: weighted draw, optionally never the same output twice</li>
      <li>By Mathias (s0ca), a community firmware (<a href="https://github.com/s0ca/A-RYTH-MATIK_CFW">s0ca/A-RYTH-MATIK_CFW</a>)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Home**: turn = mode · click = settings of the mode
- **Settings**: turn = select a row · click = edit / done · hold 0.6 s = back home

The full manual is in the [firmware's README](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_TriggerRouter).

**Please test:** every mode with a drum pattern or a fast clock at CLK, RST in each mode, changing settings while hits keep coming, and very close hits on one output.

{{< encoder_firmware_button hex="ARYTHMATIK_TriggerRouter" reversed="false" buttonText="Flash Trigger Router beta" oledImage="/images/arythmatik/beta/TriggerRouter_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Collision (beta b1)

<div class="firmware-header">
  <div class="firmware-image">💥</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>Two clocks or trigger patterns, at CLK and at RST, become rhythmic events</li>
      <li>Two hits within the window (2-50 ms) meet: OUT1, plus OUT4 when CLK came first or OUT5 when RST came first</li>
      <li>A hit that meets nothing is isolated: OUT2 for CLK, OUT3 for RST; OUT6 fires once for every event</li>
      <li>Two clocks at slightly different tempos drift from isolated hits into meetings and back again</li>
      <li>By Mathias (s0ca), a community firmware (<a href="https://github.com/s0ca/A-RYTH-MATIK_CFW">s0ca/A-RYTH-MATIK_CFW</a>)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Turn**: window 2-50 ms (20 ms at power-on) · **Click**: diagnostics (overflows, skipped triggers, queue use) and back

The full manual is in the [firmware's README](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Collision).

**Please test:** two clocks at slightly different tempos, two drum patterns against each other, different windows, and dense bursts on both inputs.

{{< encoder_firmware_button hex="ARYTHMATIK_Collision" reversed="false" buttonText="Flash Collision beta" oledImage="/images/arythmatik/beta/Collision_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Patch Responder (beta b1)

<div class="firmware-header">
  <div class="firmware-image">📨</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>A pulse at CLK starts a phrase of four steps; each step sends a trigger to another module and waits for its answer at RST</li>
      <li>The answer can be an envelope's end-of-cycle (EOC) pulse, a burst, any trigger: the patch sets the timing</li>
      <li>OUT1 fires at every step, OUT2-5 mark steps 1-4, OUT6 fires when the fourth answer arrives</li>
      <li>No answer within 2 s, or RST stuck high: the display shows the fault; click to rearm</li>
      <li>By Mathias (s0ca), a community firmware (<a href="https://github.com/s0ca/A-RYTH-MATIK_CFW">s0ca/A-RYTH-MATIK_CFW</a>)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Click**: rearm after a fault · everything else comes from the patch

The full manual is in the [firmware's README](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_PatchResponder).

**Please test:** OUT1 into an AD envelope with its EOC at RST at different decay times, other modules as the answer, and the two faults (answer cable unplugged, RST held high).

{{< encoder_firmware_button hex="ARYTHMATIK_PatchResponder" reversed="false" buttonText="Flash Patch Responder beta" oledImage="/images/arythmatik/beta/PatchResponder_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Diptych (beta b3, formerly DualGrids)

<div class="firmware-header">
  <div class="firmware-image">🗺️</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>Two drum maps on the full screen: every cell of a 16 x 8 grid blends four EDM patterns (House, Techno, D&B, Trap)</li>
      <li>Each grid plays kick, snare and hi-hat: grid 1 on outputs 1-3, grid 2 on outputs 4-6</li>
      <li>Move the cursors through the maps; fill and probability per voice</li>
      <li>Clock mode LINKED (both grids from CLK, RST = reset) or DUAL (grid 1 from CLK, grid 2 from RST, independent tempos)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Turn / press + turn**: move the active cursor up/down / left/right (a strip shows the cell's pattern)
- **Click**: switch the active grid · **Double click**: anchor both cursors · **Triple click**: probability per voice
- **Hold**: menu (clock mode, dividers, fill, length, RST mode, output mode ...); in the menu turn = select, click = edit

{{< encoder_firmware_button hex="ARYTHMATIK_Diptych" reversed="false" buttonText="Flash Diptych beta" oledImage="/images/arythmatik/beta/Diptych_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Quantum Sequencer (beta b2)

<div class="firmware-header">
  <div class="firmware-image">⚛️</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>6 channels x 32 steps with physics-flavoured chaos on top of a stable divider layer</li>
      <li>Quantum tunneling (steps jump backwards), mutation on reset, time dilation (the clock slows down and recovers)</li>
      <li>Per channel: trigger, gate or flip-flop; locked channels stay stable as a clock anchor</li>
      <li>Needs a clock at CLK; RST collapses (reset + mutation) or dilates (slows the clock down)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Click**: open the menu, then edit the highlighted value · **Turn**: move through the parameters / change the value
- **Press + turn**: next or previous page (Global, CH1-CH6) · **Double click**: the RST action now
- **Hold**: undo / redo the last pattern change

{{< encoder_firmware_button hex="ARYTHMATIK_QuantumSequencer" reversed="false" buttonText="Flash Quantum Sequencer beta" oledImage="/images/arythmatik/beta/QuantumSequencer_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Red Dots (beta b2)

<div class="firmware-header">
  <div class="firmware-image">🔴</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>A cosmological trigger engine with a starfield display that moves through four epochs</li>
      <li>Two clock dividers run at the same time; outputs 1-3 play drum-map patterns chosen by the epoch, outputs 4-6 evolve at random</li>
      <li>Trigger, gate or flip-flop per output; mutation amount; runs from CLK or its own clock</li>
      <li>The drum-map patterns are from Mutable Instruments Grids by Émilie Gillet (GPL-3.0)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Turn**: tempo (own clock) · **Press + turn**: MU (density / mutation) · **Click**: clock card
- **Double click**: BIG BANG (new universe, click again to confirm) · **Hold**: menu (dividers, output modes, engine ...)

{{< encoder_firmware_button hex="ARYTHMATIK_RedDots" reversed="false" buttonText="Flash Red Dots beta" oledImage="/images/arythmatik/beta/RedDots_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## xRoads (beta b2)

<div class="firmware-header">
  <div class="firmware-image">🎲</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>Two event patterns; on every clock fate may swap their routing (free will, depth, density)</li>
      <li>OUT1/OUT2 = events after fate, OUT3/OUT4 = the raw patterns, OUT5 = every clock, OUT6 = "fate altered"</li>
      <li>Inspired by the Fate module of Geodesics for VCV Rack</li>
    </ul>
  </div>
</div>

**Controls:** turn = select, click = edit, press + turn = steps of 10 · **Double click**: clear the statistics (click to undo) · **Hold**: force fate while held

{{< encoder_firmware_button hex="ARYTHMATIK_xRoads" reversed="false" buttonText="Flash xRoads beta" oledImage="/images/arythmatik/beta/xRoads_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Rendezvous (beta b2, formerly Twin Paradox)

<div class="firmware-header">
  <div class="firmware-image">👯</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>Two clocks share a beat but complete their cycles in different numbers of beats; they meet at the least common multiple</li>
      <li>Chances per beat that the traveler takes a new cycle length or the twins swap</li>
      <li>OUT1/OUT2 = twin cycle starts, OUT3 = MEET, OUT4 = every beat, OUT5 = travel, OUT6 = swap; own clock 40-240 BPM or CLK</li>
      <li>Inspired by the Twin Paradox module of Geodesics for VCV Rack</li>
    </ul>
  </div>
</div>

**Controls:** turn = select, click = edit, press + turn = coarse steps · **Double click**: twins home · **Hold**: next chaos level (click to undo)

{{< encoder_firmware_button hex="ARYTHMATIK_Rendezvous" reversed="false" buttonText="Flash Rendezvous beta" oledImage="/images/arythmatik/beta/Rendezvous_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Cartograph (beta b2)

<div class="firmware-header">
  <div class="firmware-image">🥁</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>The drum mode of Mutable Instruments Grids: a map of drum patterns you move through with X and Y</li>
      <li>Kick, snare and hi-hat on outputs 1-3, their accents on outputs 4-6</li>
      <li>Fill per voice and chaos; runs from CLK or its own clock</li>
      <li>Based on Mutable Instruments Grids by Émilie Gillet (GPL-3.0)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Turn / press + turn**: move through the map (X / Y) · **Click**: next parameter (fills, chaos) with a value box
- **Double click**: back to step 1 · **Triple click**: dice (random jump on the map, double click to undo)
- **Hold**: menu (tempo, clock resolution 4/8/24 PPQN, swing, trigger length, save, init)

{{< encoder_firmware_button hex="ARYTHMATIK_Cartograph" reversed="false" buttonText="Flash Cartograph beta" oledImage="/images/arythmatik/beta/Cartograph_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## aColony (beta b2)

<div class="firmware-header">
  <div class="firmware-image">🧬</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>A Game of Life board on the whole screen; marked cells fire the outputs when they come alive</li>
      <li>Edit the seed and the trigger cells with the encoder; RST and the sequence length bring the seed back, so rhythms repeat</li>
      <li>Selectable birth/survival rules, random fill, end-of-cycle output</li>
      <li>Port of Automata from OuroborosModules for VCV Rack by Chronos "phantombeta" Ouroboros (GPL-3.0)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Board view:** turn = LENGTH, press + turn = density, click = edit view, double click = new random seed (undo in the menu), triple click = reset, hold = menu
- **Edit view:** turn / press + turn = move the cursor, click = toggle the cell, double click = next layer (seed, outputs 1-6), triple click = clear the layer (asks first)
- **Outputs:** OUT1-5 = trigger sets 1-5, OUT6 = set 6 or end of cycle

{{< encoder_firmware_button hex="ARYTHMATIK_aColony" reversed="false" buttonText="Flash aColony beta" oledImage="/images/arythmatik/beta/aColony_OLED.gif" >}}

</div>

[← Back to the A-RYTH-MATIK firmware](/arythmatik/)
