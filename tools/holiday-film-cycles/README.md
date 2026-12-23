# The holiday film, rendered (December 2026)

37 seconds. The set (`world.py`) and the seven shots (`shots.py`) are drawn once each by Blender's Cycles, with every
light kept apart; `cut.js` then plays the lights, writes the list, and adds snow, lens and titles, on the clock of the
score (`../holiday-film/score.mjs`, 14 frames a beat). No models, textures or footage.

    uv venv -p 3.11 v && uv pip install -p v/bin/python bpy==5.0.1 fonttools brotli numpy OpenEXR skia-pathops
    # fonts/parisienne-clean.ttf: @fontsource/parisienne (OFL), made a TTF, overlaps removed with fontTools
    v/bin/python shots.py 2112 1188 36 full/s 1,2,3,4,5,6,7          # about 15 minutes a shot on 4 cores
    for i in 1 2 3 4 5 6 7; do v/bin/python unpack.py full/s$i.exr sh/$i; done
    CREDIT="…" bash finish.sh                                        # about 8 minutes
