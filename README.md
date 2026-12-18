# happy-birthday-me

A birthday website for Mom (born 18/12/1969, Kỷ Dậu, the Earth Rooster), live at
https://geortue.github.io/happy-birthday-me/

It is a static site with no build step: plain HTML, CSS and JavaScript modules.
The 3D library [Three.js](https://threejs.org) is included in `js/vendor/`.

## Run it locally

ES modules don't load from `file://`, so serve the folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Project layout

```
index.html            Page markup. The letter to Mom is marked "EDIT THIS LETTER".
css/
  base.css            Colours, reset, shared section styles, music button
  hero.css            Opening screen, speech bubble, layout for wide screens
  counter.css         Live days / seconds / heartbeats strip
  zodiac.css          Kỷ Dậu flip cards and trait chips
  wishes.css          Couplet cards, envelope, letter
  cake.css            Cake section and its buttons
js/
  main.js             Entry point: connects the modules below
  config.js           Birth date, age, reduced-motion and WebGL checks
  ui/
    reveal.js         Fade sections in on scroll
    confetti.js       Full-screen 2D confetti
    counters.js       Age labels and live counters
    cards.js          Flip cards and tilt-toward-pointer effect
    envelope.js       Opening the envelope to show the letter
    bubble.js         Rooster speech bubble
    cakePanel.js      Mic / relight buttons and the message under the cake
  audio/
    context.js        Shared Web Audio context
    synth.js          Bell sound and the rooster's crow chime
    music.js          Happy Birthday player (floating music button)
    mic.js            Detects blowing into the microphone
  scene/              3D (loaded only when the browser supports WebGL)
    runtime.js        Renderer, resizing, render loop, drag-to-spin input
    palette.js        3D colours and the default material
    textures.js       Glow, cake text band, candle stripes
    rooster.js        The low-poly rooster model
    lantern.js        Paper lantern model
    stage.js          Gold pedestal under the hero rooster
    sparkles.js       Drifting gold sparkles
    candle.js         One candle with flame, light and tap target
    cakeModel.js      The cake, its decorations and candle ring
    smoke.js          Smoke puffs from blown-out candles
    fireworks.js      Particle fireworks
    hero.js           Opening-screen scene
    cake.js           Cake scene and candle logic
  vendor/             Three.js r187 (MIT licence)
```

## Common edits

- **The letter:** edit the `<div class="letter">` block in `index.html`.
- **What the rooster says:** `LINES` in `js/ui/bubble.js`.
- **Text around the cake:** `buildCake` in `js/scene/cakeModel.js`.
- **Number of candles:** `CANDLE_COUNT` in `js/scene/cakeModel.js`.
- **Song or tempo:** `SONG` and `BEAT` in `js/audio/music.js`.
- **Microphone sensitivity:** `BLOW_RMS` and `BLOW_MS` in `js/audio/mic.js`.
