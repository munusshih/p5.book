# SVG to PDF experiment

This tests a possible vector export pipeline without changing `Book` or its default export.

Run from the repository root:

```sh
node scripts/test-svg-pdf-examples.js /tmp/p5-book-svg-examples
```

To run specific cases, append their slugs:

```sh
node scripts/test-svg-pdf-examples.js /tmp/p5-book-svg-examples a-to-z ttf-layout
```

The runner requires the project's Playwright installation, Chromium (`npx playwright install chromium`), Poppler tools (`pdfinfo`, `pdfimages`, `pdffonts`, `pdftotext`, `pdftoppm`), and network access for pinned p5 2.4.0 and svg2pdf.js 2.9.0 browser builds. It serves the current built `p5.book.js`; rebuild it first if testing library source changes.

It writes an HTML comparison gallery, JSON reports, PDFs, per-page SVGs, extracted text, and representative PNG renders to the output directory. Every case produces three PDFs:

| PDF | Pipeline |
| --- | --- |
| `raster.pdf` | Existing `book.addPage()` capture and PDF export |
| `vector.pdf` | Native p5 SVG recording, experimental text adapter, then svg2pdf.js and jsPDF |
| `browser.pdf` | The same SVG pages printed to PDF by Chromium |

Cases cover 175 output pages:

| Case | Pages | Coverage |
| --- | --- | --- |
| `a-to-z` | 26 | Existing custom OTF alphabet book |
| `pattern-layers` | 14 | Existing deterministic pattern growth, transparency, and text |
| `type-rhythm` | 13 | Existing Georgia typography, alignment, and spacing |
| `bleed` | 8 | Existing transparent main canvas and separate bleed graphics |
| `parametric-flipbook` | 8 sampled from 300 | Covers, equations, dense curves, progress, and Chinese text |
| `open-assembly` | 100 | Existing WebGL typography with persistent trails |
| `ttf-layout` | 6 | Added fixture using the existing Space Grotesk TTF, columns, overflow between pages, rotated text, and interleaved geometry |

The original page count and drawing coordinates are preserved. Raster DPI requests are capped at 96 for test memory use. The flipbook samples source pages 1, 2, 3, 150, 151, 298, 299, and 300. Other books run every page. The added fixture uses its own simple test text and an existing font file.

## What the adapter tests

The native recorder does not capture Canvas text. The experiment intercepts actual `fillText` and `strokeText` calls and inserts text nodes into the native recording in drawing order. Canvas font metrics normalize top/middle/bottom alignment to an alphabetic baseline. The recorder's automatic push/pop is canceled so capture preserves drawing state carried between pages. Private SVG capture helpers are borrowed for `p5.Graphics` bleed buffers.

jsPDF registers the loaded TTF font bytes and substitutes unsupported fonts explicitly. CFF-based OTF files are reported as unsupported by this embedding path. Chromium's print path uses the browser's loaded fonts, allowing an independent comparison with OTF embedding and Unicode fallback.

## Limits and interpretation

- Page counts and per-page text extraction are checked; representative first, second, middle, and last pages are rendered for visual review. Text extraction alone does not establish visual fidelity or editor behavior.
- WebGL text and accumulated framebuffer content are not captured by this 2D adapter. WebGL output is marked incomplete even when a PDF is produced. This path needs raster fallback or a separate exporter.
- The Type Rhythm title already extends beyond the canvas. Chromium clips it like the raster reference, so its first-page text extraction differs from the recorded string.
- The sketches request letter spacing, but the intercepted Canvas text calls in this p5 2.4.0 run report `0px`. Nonzero tracking fidelity is therefore not established by these results.
- The jsPDF flipbook's Chinese text requires an embedded font with matching glyphs; substituting a standard Latin font corrupts the text.
- Chromium printing demonstrates a second conversion route, but browser JavaScript cannot silently download this PDF the way Playwright can. A website would use the print dialog or a server for this route.
- jsPDF reuses the existing crop-mark helper. The Chromium comparison omits crop marks. Spread composition, spine artwork, cover wrapping, and saddle stitch imposition are not tested.
- Native recording and the text adapter do not provide complete support for direct Canvas drawing, clipping, shadows, blend modes, gradient text, `maxWidth` text compression, or arbitrary typography. These are explicit follow-up cases before changing export defaults.
- No production dependencies or default library behavior are changed. Private recorder APIs are used only in this experiment.
