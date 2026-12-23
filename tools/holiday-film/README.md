# The holiday film (December 2026)

37 seconds, drawn and played entirely in code: `film.js` is the picture (three.js, every frame a function of
the beat), `score.mjs` the music ("Deck the Halls", traditional). A beat is 14 frames at 30 fps in both.

    npm i three@0.171.0
    cp ../rollout-video/public/*-var.woff2 .
    CREDIT="…" bash make.sh        # 1920x1080 and 1080x1920; about half an hour on 4 cores, no graphics card needed
    node motion.mjs                # camera, spark and words, frame by frame: nothing may jump
