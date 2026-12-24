# Hamster Wrapped City

A small 3D browser game. Roll a hamster wheel through an endless toy city, curl whole buildings around the rim, and fill each ring to grow.

Works on phones and computers. No install needed.

Famous landmarks (the Eiffel Tower, Big Ben, the Taj Mahal and more, in `landmarks.js`) each fill a whole block. They only roll up once your wheel has enough rings.

A full day lasts three minutes: day, sunset, a neon-lit night, then dawn (`night.js`). Add `#night` to the URL to start at night.

Each run starts in a random season, and every five minutes the next one arrives: spring blossom, summer, autumn leaves, winter snow (`season.js`). Add `#spring`, `#summer`, `#autumn` or `#winter` to pick one, for example `#winter-night`.

The results page (`results.js` holds the titles, the rest is in `index.html`) shows your hamster and wheel, a title for the run, the landmarks you rolled up and your numbers. Its background follows the season. The share button there draws a 3:4 picture of the run with a QR code to the game (`poster` in `results.js`).

## Controls

| Device | How to play |
| --- | --- |
| Phone | Tilt to roll, or drag a finger. Keep tilting to build up speed |
| Computer | Arrow keys or WASD, or drag with the mouse. `M` mutes |

The start screen switches between two modes. In exercise mode there are no rivals: hold the phone and walk or run. The faster you step, the faster the wheel rolls, it follows the way you face, and it stops when you stop. Turn on 自动寻路 (autopilot) at the bottom right during a run and the hamster finds its own way to the next building; you only run. It keeps its own best score (`pilot.js`).

Rivals show how they compare with you: a red ring and ▲ mean bigger, yellow is even, green and ▼ mean smaller.

If a bigger hamster squashes you, tap quickly or shake the phone to break free.

## Languages

Chinese (鼠你最卷) and Japanese (ハム巻き). Open the settings at the top left of the start screen and tap the language row. The first visit follows the browser language; `?lang=ja` or `?lang=zh` picks one. All text is in `lang.js`.

## Skins

Pick one of eight hamsters and one of eight wheels in the settings. The choice is saved in the browser. All of them are in `skins.js`, their names are in `lang.js`.

## Run locally

Browsers block the audio files when `index.html` is opened directly, so start a local server in this folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Credits

See [credits.txt](credits.txt). The audio files may not be extracted, reused or redistributed.
