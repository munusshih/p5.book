# A Society of Puppets print experiment

Run from the p5-book checkout with the supplied proof folder as OUT. The original Flora project must be available alongside this repo as ../p5-book-flora. The proof folder holds the frozen print-source.js painter, the source.js snapshot used as a cache key, and the pose cache. Use a new copy of the folder to retain prior results. Clear the cache if the puppet assets or pose code change.

Install this repository’s Node dependencies, Playwright Chromium, sharp, Python packages fonttools, brotli and pymupdf, and Poppler. Start a local asset server in a separate terminal.

```sh
python3 -m http.server 18497 --bind 127.0.0.1 --directory ../p5-book-flora
```

Then run the following commands in order.

```sh
python3 scripts/puppet-fonts.py "$OUT"
node scripts/puppet-print.mjs "$OUT"
node scripts/puppet-pdf.mjs "$OUT" 1116
python3 scripts/puppet-verify.py "$OUT" 1116
python3 scripts/puppet-edit.py "$OUT"
```

Pass --layout-only to puppet-print.mjs to time reader startup and layout without exporting. The reader appears during composition. Final cover generation follows chapter layout. The print path calls the sketch’s own page painter independently of its normal p5 draw loop. The audit’s renderedPages counter tracks only that original loop. The PDF and verification files count the separate print pass.

This is specific to the frozen 130 × 180 mm edition. The background and foreground art are raster layers. Text is placed by draw call, often one word at a time. The extraction check compares each page against those calls after NFC normalization and whitespace removal. The edit test changes a PDF text operator on page 20 in an isolated proof, then removes text from every text-bearing page in memory and checks for a visible pixel change. Neither test assesses automatic paragraph reflow or font availability in a third-party editor.
