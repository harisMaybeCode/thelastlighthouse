# The Last Lighthouse

Play it: https://the-last-lighthouse.netlify.app
It works in the browser on computers and phones, best with sound on.

A slow browser game about paying attention. You keep the light on a small island for thirty nights,
one night per real day. Each night: climb the stairs, do two chores one at a time, then hold the beam
on a ship in the fog while you breathe. Rushing scatters the light. Switching to another tab or app
puts it out. Each ship leaves something on the shore with a letter, and the night ends with one line
about your own day.

## Run it

It is plain HTML, CSS and JavaScript with no build step and no server code. Open `index.html`, or:

    python3 -m http.server 8461

It is hosted on Netlify, which publishes every push to `main` (settings in `netlify.toml`), and any static host works. Everything runs on the player's machine.

## The introduction

It opens by itself on a first visit, and again from "How to play". Its lines are `LH.INTRO` in `js/story.js`.
To see the first visit again without losing your progress, open the game with `?first`.

## Preview any night

Add these to the address. Preview nights are never saved.

- `?night=12` plays night 12
- `&phase=chores`, `watch`, `letter` or `log` skips ahead
- `&chores=lens,oil,kettle` picks the chores (three)
- `&run=2` plays it as a second time through
- `&quick` shortens everything

## Where things are

- `js/story.js` all the writing: nights, letters, questions, passing thoughts
- `js/roll.js` what is random each time (weather, ship, route, chores, sights) and what is not
- `js/watch.js` guiding the ship, `js/chores.js` the six chores
- `js/sky.js` sky, sea, fog and beam (WebGL), `js/scene.js` island, ships and weather, `js/paint.js` the soft glow over the finished picture
- `js/audio.js` live sea, wind, horn and tool sounds; `music/` one track per season plus morning
- `js/voice.js` plays recorded lines; `tools/record-voices.py` records any line that has no recording yet
- `js/game.js` nights, saving (in the browser's local storage), input and pages

The music was generated with Google Lyria 3.5 and the voices with Google Gemini TTS.

## Checking it still makes sense

With the game served on port 8461 and Google Chrome installed:

- `node tools/playtest.mjs --nights 1-30 --sheets --out /some/folder` has a robot play every night fast, check each picture
  (keeper visible, ship on the water and clear of the rocks, texts apart, chores fit and can be finished, leaving puts the
  lamp out), and save a contact sheet per night. Add `--size 390x844` for a phone, `--run 2 --seed 9` for another playthrough
- `node tools/realtime.mjs 4` plays one night in real time with real mouse and key events
- `node tools/iphone-sound.mjs` recreates the iPhone's sound rules and checks that every voice and the music are heard
- `node tools/saving.mjs` tries to lose the player's progress with old tabs, two copies at once and a tab kept overnight
- `node tools/check-rolls.mjs` rolls 2,000 playthroughs and checks that weather, ships and story never contradict each other
