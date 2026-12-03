---
title: "A-RYTH-MATIK Firmware"
layout: "single"
---

<img src="https://dl.modulove.de/module/arythmatik/img/A-Ryth-Matik_Logo_Gradient.png" alt="A-RYTH-MATIK Logo" class="module-header-logo">

# A-RYTH-MATIK Firmware Collection

The A-RYTH-MATIK is a versatile **6-channel gate/trigger generator** based on the Hagiwo design. Choose from multiple firmware options below, each offering a unique approach to rhythm generation. The animations show the real display of each firmware.

**Hardware:** Arduino Nano or LGT8F328P Nano board · OLED Display (SSD1306) · Rotary Encoder · 6 Output Channels

> **Module not working as expected?** Flash the [DEBUG firmware](#hardware-test-debug) and check display, inputs and outputs in your browser on the [hardware test page](/arythmatik/test/).

> **Want to try what comes next?** The [beta page](/arythmatik/beta/) has firmware that is not released yet: new concepts and upcoming changes, open for testing.

---

<div class="firmware-section">

## Euclidean Rhythms

<div class="firmware-header">
  <div class="firmware-image">🔢</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>6 channels, each plays a Euclidean rhythm over 16 steps</li>
      <li>Per channel: hits, offset, length, mute and probability</li>
      <li>External clock at CLK or internal clock (40-240 BPM)</li>
      <li>20 presets (Techno, Samba, Clave, Aksak ...) and 20 memory slots</li>
      <li>Re-roll all channels at once, or automatically every 4-16 bars</li>
      <li>Exact 10 ms triggers straight from the clock, even while the display redraws</li>
    </ul>
  </div>
</div>

**Perfect for:** Mathematical polyrhythms, world rhythms, generative music

**Controls:**
- **Turn**: Step through the menu (channels 1-6, random, save, load, preset, clock, reset, mute)
- **Click**: Open the item; on a channel step through hits, offset, length, mute, reset, random, probability
- **Long Press**: Mute a channel · save, load or pick a preset on its page · switch internal/external clock
- **Press + Turn**: Change a channel's hits directly
- **CLK Input**: Next step on all channels
- **RST Input**: All channels start again from step 1

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Euclid)

{{< encoder_firmware_button hex="ARYTHMATIK_Euclid" buttonText="Flash Euclidean Firmware" oledImage="/images/arythmatik/Euclid_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Buds

<div class="firmware-header">
  <div class="firmware-image">🌱</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>Two independent clock processors: side A runs from RST, side B from CLK, each at its own tempo</li>
      <li>Five modes per side: Buds (coin flip with adjustable probability), Toggle, Swing, Factor (divider 1-8), Bounce (a dropped ball: ever faster impacts until it comes to rest, plus a gate that shrinks with the ball's energy; the display shows the ball bouncing)</li>
      <li>Main, inverted and clock output per side</li>
      <li>Swing worked out from the measured clock period</li>
      <li>12 ms triggers from a hardware timer, independent of the display</li>
      <li>Settings are saved automatically</li>
    </ul>
  </div>
</div>

**Perfect for:** Bernoulli gates, swinging hi-hats, bouncing-ball ratchets, two clock processors in one module

**Controls:**
- **Click**: Select side A or side B
- **Press + Turn**: Next mode for the selected side
- **Turn**: Probability, swing amount, divider or Bounce value of the selected side
- **Long Press**: Flip the toggle state (Toggle mode); next Bounce value: Start, Min, Rest (Bounce mode)
- **RST Input**: Clock for side A (outputs 1-3: inverted, main, clock)
- **CLK Input**: Clock for side B (outputs 4-6: inverted, main, clock)

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Buds)

{{< encoder_firmware_button hex="ARYTHMATIK_Buds" buttonText="Flash Buds Firmware" oledImage="/images/arythmatik/Buds_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Stitch Sequencer

<div class="firmware-header">
  <div class="firmware-image">▶️</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>6 tracks × 16 steps with a fast text display</li>
      <li>MAN mode: edit the steps on a 6×16 grid</li>
      <li>AUTO mode: preset banks (Tech, Dub, House, Half-time) or generative patterns, with automatic switching and fills</li>
      <li>Output modes: triggers, gates or flip-flop</li>
      <li>RST jack assignable: reset, fill, generate or mutate</li>
      <li>Internal clock (60-240 BPM) or external clock, settings saved automatically</li>
    </ul>
  </div>
</div>

**Perfect for:** Live drum grooves, performance, generative variations

**Controls:**
- **Turn**: Move the cursor through the grid, then the bottom menu
- **Click**: Toggle a step or run the menu item
- **Press + Turn on BPM**: Change the tempo
- **Hold 5 s** (or 3 s while powering on): Secret menu (display rotation, encoder direction, defaults)
- **CLK Input**: Next step (with CLK:E)
- **RST Input**: The action set with IN: reset, fill, generate or mutate

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Stitch)

Edit the pattern and settings from your computer in the [Stitch pattern editor](/arythmatik/stitch/) (Chrome or Edge, over USB).

{{< encoder_firmware_button hex="ARYTHMATIK_Stitch" buttonText="Flash Stitch Firmware" oledImage="/images/arythmatik/Stitch_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Gate Sequencer

<div class="firmware-header">
  <div class="firmware-image">▶️</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>6 channels × 16 steps, after HAGIWO's 6CH gate sequencer</li>
      <li>Gates as long as the clock pulse</li>
      <li>MANUAL mode: switch steps on and off, mute channels, save the pattern</li>
      <li>AUTO mode: built-in drum patterns (Techno, Dub Techno, House, Half-step) with fill-ins, a new pattern at random after a set number of bars</li>
      <li>Needs an external clock at CLK</li>
    </ul>
  </div>
</div>

**Perfect for:** Traditional sequencing, drum patterns, hands-on control

**Controls:**
- **Turn**: Move the cursor (steps, then MNAL / RESET / SAVE, then the channel names)
- **Click**: Toggle the step, run the item, or mute/unmute the channel
- **CLK Input**: Next step; outputs stay high while CLK is high
- **RST Input**: Back to the start, the next clock plays step 1

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Gate-seq)

{{< encoder_firmware_button hex="ARYTHMATIK_Gate-seq" buttonText="Flash Gate Sequencer Firmware" oledImage="/images/arythmatik/Gate-seq_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Ping

_Formerly called Pong._

<div class="firmware-header">
  <div class="firmware-image">🏓</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>Three physics modes (parameter MODE): PONG, the playable game; PENDULUM, a double pendulum; ORBIT, 1-3 bodies circling a gravity well</li>
      <li>PONG: you play the right paddle, the computer the left one; 1-3 balls with different speeds, gravity and bounce make arcs and balls that die down and get served again</li>
      <li>PENDULUM: two arms swing in two rhythms that drift against each other; from ENERGY 7 up it gets chaotic</li>
      <li>ORBIT: fast close to the well, slow far out; each round takes a set number of clock pulses, so the pattern repeats with the clock</li>
      <li>Every event fires a trigger on its own output, OUT6 on every event; follows a clock at CLK, optional quantize</li>
      <li>Settings are saved automatically</li>
    </ul>
  </div>
</div>

**Perfect for:** Experimental rhythms, chaotic patterns, visual performance

**Outputs:**
- **PONG:** OUT1 left wall · OUT2 right wall · OUT3 top or bottom wall · OUT4 computer's paddle · OUT5 your paddle
- **PENDULUM:** OUT1/OUT2 upper/lower bob crosses the centre line · OUT3/OUT4 upper/lower arm turns back · OUT5 an arm swings over the top
- **ORBIT:** OUT1-4 a body passes gate 1-4 (12, 3, 6, 9 o'clock) · OUT5 a body passes closest to the well

**Controls:**
- **Turn**: PONG: move your paddle · PENDULUM: push the upper arm · ORBIT: turn the orbits
- **Click**: Show the parameter (MODE first, then the parameters of the running mode); click again for the next one
- **Press + Turn**: Change the shown parameter
- **Long Press**: New start with a new random pattern
- **CLK Input**: Runs in sync with the clock
- **RST Input**: Start again (the same pattern again)

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Ping)

{{< encoder_firmware_button hex="ARYTHMATIK_Ping" buttonText="Flash Ping Firmware" oledImage="/images/arythmatik/Ping_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Labor (Show Piece)

<div class="firmware-header">
  <div class="firmware-image">🔨</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>Two blacksmiths hammer away on the display, one animation frame per clock</li>
      <li>Four outputs play the hammer blows, two more a fixed beat pattern</li>
      <li>Runs from CLK, or from its own clock (30-600 BPM) when nothing is patched</li>
      <li>Clock divider /1, /2, /4, /8 for an external clock</li>
      <li>Four looks: classic, mirror, night, night mirror</li>
    </ul>
  </div>
</div>

**Perfect for:** A light-hearted break, demos and shows (made for Labour Day)

**Controls:**
- **Turn**: Tempo (own clock) or clock divider (external clock)
- **Click**: Info box with clock source, tempo, divider and look
- **Hold 0.7 s**: Next look
- **CLK Input**: Next animation frame
- **RST Input**: Back to the first frame

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Labor)

{{< encoder_firmware_button hex="ARYTHMATIK_Labor" buttonText="Flash Labor Firmware" oledImage="/images/arythmatik/Labor_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Cat (Show Piece)

<div class="firmware-header">
  <div class="firmware-image">🐈</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>A cat gallops across the display, one of 24 animation frames per clock (after Muybridge, 1887)</li>
      <li>Four outputs follow the paws, two more mark each stride</li>
      <li>Runs from CLK, or from its own clock (30-600 BPM) when nothing is patched</li>
      <li>Clock divider /1, /2, /4, /8 for an external clock</li>
      <li>Four looks: classic, mirror, night, night mirror</li>
    </ul>
  </div>
</div>

**Perfect for:** Galloping rhythms, demos and shows

**Controls:**
- **Turn**: Tempo (own clock) or clock divider (external clock)
- **Click**: Info box with clock source, tempo, divider and look
- **Hold 0.7 s**: Next look
- **CLK Input**: Next animation frame
- **RST Input**: Back to the first frame

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Cat)

{{< encoder_firmware_button hex="ARYTHMATIK_Cat" buttonText="Flash Cat Firmware" oledImage="/images/arythmatik/Cat_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Kiss (Show Piece)

<div class="firmware-header">
  <div class="firmware-image">💋</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>Two figures meet for a kiss on the display, one of 13 animation frames per clock</li>
      <li>The outputs follow the kiss, plus a square wave at half the loop speed</li>
      <li>Runs from CLK, or from its own clock (30-600 BPM) when nothing is patched</li>
      <li>Clock divider /1, /2, /4, /8 for an external clock</li>
      <li>Four looks: classic, mirror, night, night mirror</li>
    </ul>
  </div>
</div>

**Perfect for:** Demos and shows, a little love in the rack

**Controls:**
- **Turn**: Tempo (own clock) or clock divider (external clock)
- **Click**: Info box with clock source, tempo, divider and look
- **Hold 0.7 s**: Next look
- **CLK Input**: Next animation frame
- **RST Input**: Back to the first frame

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Kiss)

{{< encoder_firmware_button hex="ARYTHMATIK_Kiss" buttonText="Flash Kiss Firmware" oledImage="/images/arythmatik/Kiss_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Walz (Show Piece)

<div class="firmware-header">
  <div class="firmware-image">💃</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>A couple dances a waltz on the display, one of 13 animation frames per clock</li>
      <li>The outputs count the 3/4 time: beat 1, 2 and 3 on their own outputs</li>
      <li>One output marks the 13-step dance loop, a polymeter against the waltz</li>
      <li>Runs from CLK, or from its own clock (30-600 BPM) when nothing is patched</li>
      <li>Clock divider /1, /2, /4, /8 for an external clock</li>
      <li>Four looks: classic, mirror, night, night mirror</li>
    </ul>
  </div>
</div>

**Perfect for:** 3/4 grooves, polymeters, demos and shows

**Controls:**
- **Turn**: Tempo (own clock) or clock divider (external clock)
- **Click**: Info box with clock source, tempo, divider and look
- **Hold 0.7 s**: Next look
- **CLK Input**: Next step (animation frame and beat)
- **RST Input**: Back to the first frame and beat 1

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Walz)

{{< encoder_firmware_button hex="ARYTHMATIK_Walz" buttonText="Flash Walz Firmware" oledImage="/images/arythmatik/Walz_OLED.gif" >}}

</div>

---

<div class="firmware-section">

## Fungi (Slime Mold)

<div class="firmware-header">
  <div class="firmware-image">🍄</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>A Game of Life colony grows, dies back and is fed under three dancing mushrooms, one generation per clock</li>
      <li>Six outputs fire 10 ms triggers on what happens in the colony: deaths, births, stability, growth, decline, crowding</li>
      <li>Three parameters keep it alive: attraction (feeding), repulsion (population cap), randomness</li>
      <li>RST replays the same colony; hold the button for a new one</li>
      <li>Runs from CLK, or from its own clock (30-600 BPM) when nothing is patched</li>
      <li>Settings and the colony's seed are saved automatically</li>
    </ul>
  </div>
</div>

**Perfect for:** Organic, ever-changing trigger patterns that still repeat on reset

*Dedicated to Omri Cohen: developed for him and inspired by working with him.*

**Controls:**
- **Turn**: Change the selected parameter
- **Click**: Show the selected parameter; click again for the next one (tempo or divider, attraction, repulsion, randomness)
- **Hold 0.7 s**: New colony
- **CLK Input**: Next generation
- **RST Input**: Back to the start of the colony

[Full manual](https://github.com/modulove/A-RYTH-MATIK/tree/main/Firmware/ARYTHMATIK_Fungi)

{{< encoder_firmware_button hex="ARYTHMATIK_Fungi" buttonText="Flash Fungi Firmware" oledImage="/images/arythmatik/Fungi_OLED.gif" >}}

</div>

---
<div class="firmware-section">

## Hardware Test (DEBUG)

<div class="firmware-header">
  <div class="firmware-image">🩺</div>
  <div class="firmware-description">
    <h4>Features</h4>
    <ul>
      <li>Checks chip, supply voltage, free RAM and EEPROM</li>
      <li>Measures the display supply and bus, display speed test</li>
      <li>CLK/RST pulses and BPM, encoder and button test</li>
      <li>Output and LED test modes, loopback test for every output</li>
      <li>Live results in the browser on the <a href="/arythmatik/test/">hardware test page</a></li>
      <li>Runs on Arduino Nano and LGT8F328P boards from the same file</li>
    </ul>
  </div>
</div>

**Perfect for:** checking a freshly built module, finding display, input or output faults, support requests

**Controls:**
- **Encoder Turn**: Next/previous test screen (on INPUTS: encoder test, hold the button 1 s for the next screen)
- **Encoder Click**: Screen action (EEPROM test, display speed test, clear counters, next output mode)
- **CLK / RST Input**: Measured on the INPUTS and LOOP screens

{{< encoder_firmware_button hex="ARYTHMATIK_DEBUG" buttonText="Flash DEBUG Firmware" oledImage="/images/arythmatik/DEBUG_OLED.gif" >}}

<a class="tool-button" href="/arythmatik/test/">🩺 Open the hardware test page</a>

Flash the DEBUG firmware with the button above, then open the test page and press **Connect**. The [hardware test guide](/arythmatik/debug/) explains every value, the loopback test and what to do when something looks wrong.

</div>

---

## Hardware Requirements

- **Arduino Nano** (new or old bootloader) or an **LGT8F328P Nano board** – the same firmware files run on both
- **OLED Display**: SSD1306, 128x64 pixels, I2C
- **Rotary Encoder** with push button
- **6 output channels** with LED indicators
- **Clock (CLK)** and **Reset (RST)** inputs

---

## Installation Instructions

### 1. Connect Your Module
- Connect your Arduino Nano to your computer via USB
- Ensure the module is powered

### 2. Select Firmware
- Choose the firmware that matches your needs above
- Nothing to set: the flasher finds the board type and its bootloader by itself

### 3. Flash Firmware
- Your browser will prompt you to select the serial port
- Select the port corresponding to your Arduino
- Wait for the upload to complete (typically 10-30 seconds)

### 4. Verify
- The module should boot up with the new firmware
- Check the OLED display for confirmation

---

## Encoder Direction

Some modules have reversed encoder direction. If rotating the encoder moves parameters in the opposite direction than expected, use the **"Reversed"** firmware variants.

---

## Troubleshooting

**Upload fails:**
- Ensure you're using Chrome, Edge, or Opera (Web Serial API required)
- Try unplugging and reconnecting the USB cable
- Check that no other software (Arduino IDE, serial monitor) is using the port

**Module doesn't respond:**
- Check power connections
- Flash again and read the message under the button: it shows which board was found and what to try next

**Wrong encoder direction:**
- Use the reversed encoder firmware variant

**Display, inputs or outputs misbehave:**
- Flash the [DEBUG firmware](#hardware-test-debug) and run the [hardware test](/arythmatik/test/) – the [guide](/arythmatik/debug/) explains the results

---

## Resources

- [GitHub Repository](https://github.com/modulove/A-RYTH-MATIK) - Source code
- [Build Guide & Schematic](https://github.com/modulove/A-RYTH-MATIK/blob/main/README.md) - Assembly instructions
- [Quick Start PDF](https://github.com/modulove/A-RYTH-MATIK/blob/main/A-Ryth-Matik_QuickStart.pdf) - Hardware guide
- [Hardware Test](/arythmatik/test/) - Check your module in the browser (with the DEBUG firmware) · [Guide](/arythmatik/debug/)
- [Report Issues](https://github.com/modulove/A-RYTH-MATIK/issues) - Bug reports and feature requests

---

*Based on the Hagiwo design · Enhanced by the Modulove community*
