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

**How to flash:** exactly as on the [firmware page](/arythmatik/): connect the module by USB (Eurorack power off) and press the button. The flasher finds the board (Arduino Nano or LGT8F328P) and its bootloader by itself; the same files run on both. Euclid, Diptych, Cartograph and aColony set the encoder direction in their own menu, so they have no "reversed encoder" option.

**Going back:** flash any firmware from the [firmware page](/arythmatik/) at any time.

**Feedback:** tell us what you patched, what you heard and anything that felt odd, and which beta you used (the version on the start screen). Open an issue on [GitHub](https://github.com/modulove/A-RYTH-MATIK/issues) and put "beta" and the firmware name in the title.

**Source:** every beta has its own folder in the [A-RYTH-MATIK repository](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware), for example [ARYTHMATIK_Euclid-beta](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Euclid-beta). Cartograph, Red Dots and aColony contain GPL-3.0 code or data and are licensed under the GPL-3.0; see the LICENSE file in their folders.

---

<div class="firmware-section">

## Euclid (beta b2)

<div class="firmware-header">
  <div class="firmware-image">🔢</div>
  <div class="firmware-description">
    <h4>What is new</h4>
    <ul>
      <li>New in b2: a hidden settings screen for the encoder direction and a display turned by 180°. Hold the button 5 s without turning, or hold it while powering on. Turn to switch, click for the next page, SAVE+EXIT saves. One file for every module: you don't need the "reversed" option any more</li>
      <li>Real Euclidean rhythms: the hits are spread evenly over the length you set with LIMIT, not over 16 steps (E(3,8), E(5,12), E(7,12) ... now play as they should)</li>
      <li>OFFSET turns the pattern within its length; HITS goes up to the length</li>
      <li>Each circle shows exactly as many steps as the length</li>
      <li>The presets play the rhythms they were made for</li>
      <li>Everything else works as in the released Euclid; saved slots carry over both ways</li>
    </ul>
  </div>
</div>

**Please test:** the settings screen (both ways in, both settings, power off and on again), different LIMIT values with several HITS and OFFSET settings, the presets, random and random advance, save/load, and a fast external clock.

{{< encoder_firmware_button hex="ARYTHMATIK_Euclid-beta" dir="beta" reversed="false" buttonText="Flash Euclid beta" oledImage="/images/arythmatik/beta/Euclid-beta_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Diptych (beta b1, formerly DualGrids)

<div class="firmware-header">
  <div class="firmware-image">🗺️</div>
  <div class="firmware-description">
    <h4>Concept</h4>
    <ul>
      <li>Two drum maps on the full screen: every cell of a 16 x 8 grid blends four EDM patterns (House, Techno, D&B, Trap)</li>
      <li>Each grid plays kick, snare and hi-hat: grid 1 on outputs 1-3, grid 2 on outputs 4-6</li>
      <li>Move the cursors through the maps; fill and probability per voice</li>
      <li>Clock mode LINKED (both grids from CLK, RST = reset) or DUAL (grid 1 from RST, grid 2 from CLK, independent tempos)</li>
    </ul>
  </div>
</div>

**Controls:**
- **Turn / press + turn**: move the active cursor up/down / left/right (a strip shows the cell's pattern)
- **Click**: switch the active grid · **Double click**: anchor both cursors · **Triple click**: probability per voice
- **Hold**: menu (clock mode, dividers, fill, length, RST mode, output mode ...); in the menu turn = select, click = edit

{{< encoder_firmware_button hex="ARYTHMATIK_Diptych" dir="beta" reversed="false" buttonText="Flash Diptych beta" oledImage="/images/arythmatik/beta/Diptych_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Quantum Sequencer (beta b1)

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

{{< encoder_firmware_button hex="ARYTHMATIK_QuantumSequencer" dir="beta" buttonText="Flash Quantum Sequencer beta" oledImage="/images/arythmatik/beta/QuantumSequencer_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Red Dots (beta b1)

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

{{< encoder_firmware_button hex="ARYTHMATIK_RedDots" dir="beta" buttonText="Flash Red Dots beta" oledImage="/images/arythmatik/beta/RedDots_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## xRoads (beta b1)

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

{{< encoder_firmware_button hex="ARYTHMATIK_xRoads" dir="beta" buttonText="Flash xRoads beta" oledImage="/images/arythmatik/beta/xRoads_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Rendezvous (beta b1, formerly Twin Paradox)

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

{{< encoder_firmware_button hex="ARYTHMATIK_Rendezvous" dir="beta" buttonText="Flash Rendezvous beta" oledImage="/images/arythmatik/beta/Rendezvous_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Cartograph (beta b1)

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

{{< encoder_firmware_button hex="ARYTHMATIK_Cartograph" dir="beta" reversed="false" buttonText="Flash Cartograph beta" oledImage="/images/arythmatik/beta/Cartograph_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## aColony (beta b1)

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

{{< encoder_firmware_button hex="ARYTHMATIK_aColony" dir="beta" reversed="false" buttonText="Flash aColony beta" oledImage="/images/arythmatik/beta/aColony_OLED.gif" >}}

</div>

[← Back to the A-RYTH-MATIK firmware](/arythmatik/)
