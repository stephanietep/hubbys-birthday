# Bubu & Dudu Birthday Story

A mobile-first interactive birthday story made with plain HTML, CSS and JavaScript. It is designed for GitHub Pages and does not need a backend, database, build step or Netlify.

## Files

- `index.html` – story chapters and interactive elements
- `styles.css` – responsive design and animations
- `app.js` – chapter navigation, mini interactions, letter modal, confetti and wedding countdown
- `assets/bubu-dudu.svg` – original, reusable bear-couple illustration used throughout the story
- `assets/photos/` – place your selected couple photos here (`memory-01.jpg`, `memory-02.jpg`, `memory-03.jpg`)

## Publish on GitHub Pages

1. Create a new **public** repository named `bubu-dudu-birthday` in your GitHub account.
2. Upload the contents of this folder to the repository root. `index.html` must be at the root, not inside an extra nested folder.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/(root)`, then Save.
6. Wait for GitHub Pages to publish. The site URL will be `https://YOUR-USERNAME.github.io/bubu-dudu-birthday/`.

## Add your own photos

The story currently uses a consistent illustrated couple so it is usable without private photos. The “Little Things, Big Memories” chapter has three ready-made photo slots. Add selected pictures in `assets/photos/` using these exact names: `memory-01.jpg`, `memory-02.jpg`, and `memory-03.jpg`. Each slot will automatically show its picture when the matching file exists. Avoid uploading private photos if you are not comfortable with the repository being public.

## Music: “When God Made You” by NewSong feat. Natalie Grant

The music panel contains an official Spotify embed for “When God Made You” by NewSong feat. Natalie Grant. This avoids bundling a copyrighted MP3. The visitor must press Play in the Spotify player; browser autoplay is not forced.

## Personal details to verify before sharing

- Wedding countdown is set to **30 January 2027**, based on the latest date shared in the conversation.
- The site uses the story dates **6 December 2025**, **7 December 2025**, **1 May 2026**, and the move into the new chapter in **September 2026**.
- The birthday day itself is not specified, so no birthday-day countdown is shown.

## Notes

- This project uses an original bear-couple illustration as a consistent visual stand-in. It is not an official Bubu Dudu asset pack.
- The website is static and public when deployed with a public GitHub Pages repository. Do not publish sensitive personal information or images without considering that visibility.
