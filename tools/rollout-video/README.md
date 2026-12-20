# Rollout video (2.1.13: Magic Scraper in your AI chat)

A 29.5-second, 1920x1080 motion-graphics video made with Remotion.

    npm i
    npx remotion studio          # preview and edit
    npx remotion render Rollout out/magic-scraper-rollout.mp4 --codec=h264 --crf=18

Six scenes, one file each in `src/`: the hook, the chat asking while the browser reads, drill-down,
connecting, the safety points and the end card. `src/RolloutVideo.tsx` puts them in order.

- Colours and typefaces are the extension's own (`src/theme.tsx`, fonts in `public/`).
- The product rows are from magicscraper.app/demo/catalogue. The businesses in the drill-down scene
  are made up, and the scene says "Sample data".
- `public/music.mp3` is the track from `assets/promo.mp4`.
- Remotion is free for teams of up to three people; a larger company needs a licence.
