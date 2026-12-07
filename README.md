# Scraplines

An edition of **Scrapline**, the walker-and-squads tactics game for phones, with the darker jobs taken out, as an offline app.

## Play on iPhone

1. Open **https://mirel65.github.io/SCRAPLINES/** in Safari and let the game load once.
2. Tap Share → **Add to Home Screen** → Add.
3. Open it from the Scraplines icon. From then on it runs full screen with no internet.

Saves stay on the phone, separate from the original Scrapline app. To bring a game across, copy the save code from Settings in the original and paste it into Settings here; anything this edition leaves out is dropped from the save when it loads.

## What is different from Scrapline 2.0

- The claimed sites are worked by hired local crews who are paid and can walk off or strike, not by pressed labour; the camps are crew villages.
- Old Hollowtusk, a rare sacred bull, is no longer shot for a collector: the job is to wear it down so wardens can sedate it and move it.
- The Research Division jobs that treated the Oskai as samples or specimens are gone, and so is the shrine robbery.
- A few lines of dialogue are reworded.

Every finding is in `docs/AUDIT.md`; every changed or removed line, before and after, is in `docs/TEXT_CHANGES.md`.

## Files

- `index.html` is the whole game, fonts included. `sw.js` keeps it on the phone for offline play; `manifest.webmanifest` and the PNGs make it installable.
- `source/` is the build. `source/v32pg/assemble32pg.py` builds `scraplines.html` from the 2.0 part files in `source/v31/` plus this edition's `edits32pg.py` and `p32pg_a_edition.js`. `source/pwatools/build_pwa.py` turns that page into the app: `python3 build_pwa.py scraplines.html <inline fonts css> <out dir> <version> Scraplines scraplines-pg13-`. Bump the version on every release so installed apps update.
