# A Birthday Surprise for Dudu

A short, mobile-first interactive birthday experience made by Bubu for Dudu. The site uses plain HTML, CSS, and JavaScript and is ready for GitHub Pages.

## Experience flow

1. Welcome surprise
2. Make a birthday wish by tapping to blow out the illustrated candles
3. Reveal four short reasons through interactive balloons
4. Open a personal birthday letter
5. See the countdown to 30 January 2027
6. Birthday finale with confetti and the local MP3 soundtrack “When God Made You”

## Publish on GitHub Pages

Upload the contents of this folder to the repository root, then set **Settings → Pages → Deploy from a branch → main → /(root)**.

No build step, backend, database, or environment variables are required.

## Personalize

- Edit the English copy in `index.html` and the reason messages in `app.js`.
- Each screen uses a distinct scene illustration in `assets/`: `scene-welcome.webp` (gift), `scene-wish.webp` (birthday cake), `scene-letter.webp` (letter), `scene-wedding.webp` (wedding), and `scene-finale.webp` (birthday celebration). The “Four Reasons” screen uses four interactive balloons as its main visual.
- The wedding countdown is configured for 30 January 2027 at 09:00 WIB in `app.js`.
- The supplied MP3 is stored locally at `assets/when-god-made-you.mp3`.


## Background music

The supplied `assets/when-god-made-you.mp3` file plays continuously on repeat after the visitor taps **Open your surprise**. The music continues while navigating between the six screens. The **Our song** drawer provides play/pause and mute controls.

Browsers do not permit audible autoplay before a visitor gesture, so the first tap is used to start playback.
