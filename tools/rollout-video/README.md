# Rollout video and setup guide (2.1.13: Magic Scraper in your AI chat)

Two 1920x1080 videos made with Remotion: `Rollout` (32 seconds) and `SetupGuide` (44 seconds, six
steps to connect Claude, on real screens of the extension in `public/guide`).

    npm i
    npx remotion studio          # preview and edit
    npx remotion render Rollout out/magic-scraper-rollout.mp4 --codec=h264 --crf=18
    npx remotion render SetupGuide out/magic-scraper-setup-guide.mp4 --codec=h264 --crf=18
    npx remotion render RolloutWithSetup out/magic-scraper-rollout-with-setup.mp4 --codec=h264 --crf=18
    npx remotion render RolloutWithSetupVertical out/magic-scraper-rollout-with-setup-vertical.mp4 --codec=h264 --crf=18

`RolloutWithSetup` (56 seconds) is the one to post: the demo, the setup in five steps, and the code for when the page asks for one.

Six scenes, one file each in `src/`: the hook, the chat asking while the browser reads, drill-down,
connecting, the safety points and the end card. `src/RolloutVideo.tsx` puts them in order.

- Colours and typefaces are the extension's own (`src/theme.tsx`, fonts in `public/`).
- The product rows are from magicscraper.app/demo/catalogue. The businesses in the drill-down scene
  are made up, and the scene says "Sample data".
- `public/music.mp3` is the track from `assets/promo.mp4`.
- Remotion is free for teams of up to three people; a larger company needs a licence.

`RolloutWithSetupVertical` is the same video at 1080x1920 for TikTok, Reels and Shorts. Every scene
asks `useV()` (src/theme.tsx) whether the frame is tall and lays itself out for it.

## Coming in January (watercolour)

`node tools/render-film.mjs <frames folder> out/january.mp4` (not `remotion render`: its screenshots lost pieces of the picture)

- `src/watercolor.ts` is the paint: flat shapes in, washes, dark rims and paper grain out (WebGL).
- `src/JanuaryScenery.ts` is the valley; `src/january.ts` the six scenes, each starting on a bar of the music.
- `tools/january-music.mjs` writes the piano waltz.
- The screens are not kept here (10 MB). `node tools/capture-january.mjs public/january` photographs them from a 2.1.14
  checkout; `schedule.png`, `p-look.png` and `p-none.png` need its early `process.exit(0)` removed.

## Merry Christmas (watercolour, tall)

`FILM=christmas SIZE=1080x1920 FRAMES=648 node tools/render-film.mjs <frames folder> out/christmas.mp4`

`src/christmas.ts` is the card, `tools/christmas-music.mjs` the carol. A beat is 12 frames, and what is painted lands on it.
