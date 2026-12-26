# Optional vector export prototype

Open `/test/optional-vector/` on the project's development server. This example loads p5 2.4.0 and svg2pdf.js 2.9.0 from the CDN, and lazily loads PDF.js 5.4.624 to verify output. The prototype addon is loaded only here; the published library and other examples are unchanged.

The sketch uses the proposed API:

```js
book = createBook(5, 7, 6, "in", { exportMode: "auto" });
book.setDPI(300); // raster regions and image fallbacks; vectors have no fixed DPI

book.addPage();                          // automatic selection
book.addPage({ exportMode: "raster" });  // author override
book.addPage({ exportMode: "vector" });  // require vector support

book.exportReport();
```

Default decisions:

| Page | PDF output | Reason |
| --- | --- | --- |
| 1 | Vector | Embedded TTF and supported shapes |
| 2 | Mixed | Editable heading with the decorative OTF letter isolated as an image |
| 3 | Mixed | Editable text over a transparent image of the rectangle and its shadow |
| 4 | Image | Explicit author choice |
| 5 | Vector | Explicit vector requirement with supported content |
| 6 | Vector | Supported curves and embedded TTF |

The viewer uses original canvas images as previews. Badges describe PDF output; click a badge to focus its inspector control. Changing an override rebuilds the PDF from the captured pages without rerunning the sketch. Choosing Require vector for page 2 or 3 reports an error and preserves the previous choice and PDF.

`PDF` downloads one document containing vector, mixed, and image pages. `PDF (all images)` uses the original book PDF. Vector and mixed pages can have selectable text. Advanced page choices are collapsed by default; ordinary readers can just download the PDF.

Unsupported operations that can be isolated safely are replayed once at the Canvas drawing-operation level to identify their bounds and inserted into the SVG recording in their original order. Text rasterization can differ on transparent pixels, so fallback text uses the browser's actual result when its backdrop is opaque. Shadows retain transparent image regions. Sketch code and randomness are not rerun. Supported text and geometry around those regions remain vectors. Background-dependent blending, clipping, WebGL, or unsafe capture still require a whole-page fallback.

The bitmap inside each region is transparently padded to the page's pixel grid. A tightly cropped image can resample differently in PDF viewers at fractional scales. Padding keeps the original sampling alignment; it does not turn the page into a screenshot. Tests check that the example's image regions actually contain transparent pixels outside their small painted areas.

Automatic selection has three checks:

1. Check capture capabilities, available fonts, and glyph support. Preserve unsupported local paint/text as image regions rather than substituting fonts.
2. Convert to a scratch PDF and extract its text with PDF.js. The expected editable text must survive conversion.
3. Render that actual PDF and compare it with the original canvas fitted to the same physical page. Exact bitmap extents, fractional density, SVG page fitting, and integer render dimensions must agree. A lightly blurred RGB comparison checks overall error, 32-pixel tiles, and the fraction of substantially changed pixels. Stroked geometry gets a second check rendered at 4x and downsampled, avoiding false alarms from preview-scale hairline snapping. Text-only pages can also be checked at the original source density (up to 4x), matching the antialiasing scale before downsampling a 300-DPI reference. All render paths use the same numerical thresholds; semantic text extraction must always pass. Deliberately shifted text fails both rendering scales. A failure preserves the original image. Reader spreads are composed and checked separately; crop marks reuse the library's existing helper after verification.

Very dense paths (over 4096 vertices) with subpixel-width strokes use a localized image fallback. These operations can differ across rasterizers and produce large PDFs. Higher-resolution strokes and simpler geometry remain eligible for vectors. This provisional complexity budget is an export policy, not a claim that such paths cannot be represented as vectors.

The comparison caught real text-spacing drift in the first implementation. The text adapter now positions grapheme runs using the browser's measured advances instead of relying on PDF font metrics. Successful checks are cached for subsequent override changes.

The example additionally exposes `await book.setPageExportMode(pageNumber, mode)` and `await book.buildExperimentalPDF()` for inspector controls and test automation.

Run the browser and PDF checks:

```sh
node scripts/test-optional-vector.js /tmp/p5-book-optional-vector
node scripts/test-automatic-export.js /tmp/p5-book-automatic-export
node scripts/test-automatic-export.js /tmp/p5-book-expanded-export --extended
```

Append `--serve` to leave a local server running; its URL is printed after the checks finish. Requires Playwright Chromium and Poppler tools, like the earlier SVG experiment.

The first runner checks actual mixed PDF content, text over transparent artwork, bounded image coverage, physical page fitting, overrides, downloads, navigation, and mobile width. It deliberately removes and shifts recorded curves to confirm visual rejection at both rendering scales, and presents an image-only PDF as supposedly editable text to confirm semantic rejection.

The second runner tests the existing alphabet, pattern, typography, bleed, flipbook, and WebGL books plus the TTF layout fixture. It now defaults to **300 DPI**, applies that target even to sketches without `setDPI()`, and overrides lower source requests. An explicit `--dpi=VALUE` selects another test density. The demo also uses 300 DPI.

Earlier results used a 96-DPI cap and counted every mixed page as a vector success. That overstated useful preservation: a vector background with rasterized lettering and curves could qualify. In particular, the earlier complete flipbook had zero selectable text. Appearance passing and useful vector retention must be assessed separately.

Each new run writes `content-audit.json` with text paint character counts, retained SVG text characters, retained geometry excluding background paint, raster region counts, and effective canvas DPI in both axes. These character counts measure paint operations, not unique visible words; invisible or overpainted text can contribute. Geometry counts measure elements, not perceptual importance or percentage of artwork preserved. `pdf-images.txt` independently lists actual embedded PDF image dimensions and placement DPI using Poppler. Original low-resolution images cannot gain detail from a higher export density.

## Expanded adversarial corpus

`--extended` adds all remaining repository examples, a complete 300-page flipbook run, and stress fixtures. Optional trailing case slugs select a subset. The text-flow example receives a deterministic, authored replacement for its encyclopedia API response; its rendering and flow code are unchanged.

The historical **96-DPI** expanded corpus generated 875 source pages across 31 cases and produced 686 PDF pages after reader-spread composition. The latest audited runs contain 212 vector, 400 mixed, and 263 image source pages. Of the image pages, 200 are WebGL. All 686 delivered PDF pages passed the independent final-file audit. The complete flipbook retained 292 pages as mixed and used whole-page fallback on 8.

Coverage includes nested transforms, mirrored/skewed text, transparency, gradient and pattern paint, shadows, Canvas filters, blend modes, erasing, p5/Canvas clipping, real photos and screenshots, cropping and tinting, graphics buffers, pixel uploads, raw Canvas paths, dashes/caps/joins, tracking, mixed Unicode, RTL text, tiny/oversized/invisible/clipped text, empty pages, off-page geometry, and many overlapping shapes. Format variants include portrait, landscape, tiny pages, fractional densities, centimeters with RTL spreads and bleed, A5, and points. Lifecycle cases include setup-only capture, multi-frame accumulation, multiple pages per frame, resizing, and renderer replacement.

The tests found and fixed landscape scratch-PDF orientation; unknown-length/setup/multi-frame/multiple-page capture; missing Canvas stroke properties; crop/tint fidelity around separately editable text; restoration of hooks on replaced renderers; and a cross-page PDF graphics-state leak. The state leak passed isolated candidate checks but failed the final-file audit. Explicit resets before every SVG import fixed the affected page.

The test-only `final-pdf-inspection.js` builds an independent lossless image reference from the captured canvases, including native crop marks and reader-spread composition. It checks every page of the exact delivered PDF, including raster fallbacks, with reusable PDF.js documents. Recreated-renderer fixtures also check expected marker colors so capture instrumentation cannot quietly change the drawing itself. Page resources are cleaned up between audit steps to keep long books bounded in memory.

Fidelity and vector coverage are separate results. A verified image fallback preserves the source but does not preserve editable text. Even mixed pages may contain unsupported letterforms as images. Reports count actual PDF pages containing selectable text separately. Cover-wrap and saddle-stitch outputs are not audited by this runner.

This remains a prototype, not proof of universal correctness. Its comparison thresholds and complexity budget are provisional, sampled images cannot establish exact print fidelity, and conservative checks can unnecessarily rasterize a page. It does not implement saddle-stitch imposition, cover/spine composition, WebGL vector projection, or every p5 drawing operation. The historical 96-DPI corpus does not establish production-DPI performance. Current 300-DPI runs still compare previews at a maximum width of 640 pixels; their appearance checks are not a full-resolution print proof.

## 300-DPI follow-up

Five cases were rerun at a nominal 300 DPI: 104 source pages and 89 physical PDF pages. Poppler reports every embedded image placement at 300 PPI. All 89 delivered PDF pages passed the appearance audit, but preservation remains uneven:

| Case | Text paint characters retained | Source pages with non-background vector artwork |
| --- | --- | --- |
| Alphabet OTF book | 0 / 26 | 0 / 26 |
| Sampled parametric flipbook | 0 / 724 | 1 / 8 |
| TTF layout | 4703 / 4703 | 6 / 6 |
| Portrait stress | 640 / 1008 | 10 / 32 |
| Tiny stress | 695 / 1008 | 10 / 32 |

The complete 300-page flipbook was not rerun at this density. These are operation-based counts, not a measure of visible content area. Font embedding and dense-curve fidelity remain unresolved. The inspector now labels mixed pages with no retained text or non-background artwork as “Image content”. The six-page demo also passed its integration suite at 300 DPI; native-density text comparison resolves an antialiasing false fallback without changing tolerances. Deliberately displaced text still fails both scales.

## Font-capable hybrid backend experiment

`/test/hybrid-text/` tests the same public `exportMode: "auto"` API with PDFKit 0.17.2 and SVG-to-PDFKit 0.1.8 as an isolated alternate converter. PDFKit's [font embedding path](https://pdfkit.org/docs/text.html) supports OpenType files, including the original CFF-based Apfel Grotezk files that the jsPDF experiment rasterized. The browser builds the PDF and downloads a Blob; no print dialog or server-side PDF rendering is involved. The production bundle is unchanged.

The four-page example combines original embedded OTF text with 300-PPI raster photographs, shadows, and dense curves. One page places text over a photograph, a foreground rectangle over that text, and later text over the rectangle. Scene order is retained rather than moving all text above all artwork. The converter consumes the ordered SVG scene, including its image regions.

```sh
node scripts/test-hybrid-text.js /tmp/p5-book-hybrid-text
node scripts/test-automatic-export.js /tmp/p5-book-pdfkit a-to-z hybrid-otf ttf-layout --pdfkit
```

The backend comparison retained 26/26 alphabet characters, 204/204 hybrid-example characters, and 4703/4703 TTF-layout characters. All 36 source pages passed final-PDF text extraction and preview appearance checks. Alphabet pages use embedded CFF OTF subsets and no images. Every hybrid-example page contains both an embedded original OTF and a 300-PPI image. The integration test checks the actual viewer download, both kinds of author override, and missing-font rejection. The same 640-pixel preview and source-density/4x verification limits apply; this is not a full-resolution print proof.

This route deliberately rejects unsupported-font rasterization: missing original font data is an unresolved text-preservation failure, not a successful hybrid page. The existing system-Georgia typography book therefore fails clearly because its font file was not loaded through p5. Other unsupported scene flags also fail instead of flattening the whole page. The demo viewer currently exports single pages only; reader spreads and imposition are not implemented for this alternate backend. Those limitations must be resolved before replacing the default export.

## Existing-book sweep and complete 300-page export

The desktop test runner uses the browser to draw the original sketches at 300 DPI, then PDFKit, Fontkit, and SVG-to-PDFKit to export their captured scenes. It asks Chromium which platform font rendered each style and non-ASCII grapheme, then supplies the exact font file. Loaded p5 fonts use their original bytes directly. No similar-font substitution is accepted. This host font bridge is a test capability, not browser permission to read arbitrary installed fonts.

```sh
node scripts/test-hybrid-books.js OUTPUT parametric-flipbook-full type-rhythm a-to-z
node scripts/test-hybrid-books.js OUTPUT parametric-flipbook-full --reuse
node scripts/test-hybrid-books.js OUTPUT parametric-flipbook-full --audit-only
node scripts/compose-hybrid-spreads.js OUTPUT/parametric-flipbook-full 3
```

The last argument to the spread runner supplies bleed in millimeters for older capture metadata. New captures record bleed directly. PDF-lib assembles reader spreads by embedding vector PDF pages and cropping the inner bleed. It does not rasterize them.

Full-resolution PNG references and ordered SVG scenes are saved per source page. The harness releases captured canvases after each page and disables the unused native raster-PDF accumulation. This keeps a full 300-page test bounded without reducing DPI or skipping source draw frames. Spine drawing code still executes; spine/cover-wrap PDF export is outside this sweep.

The sweep covers 17 existing 2D books, including the complete flipbook, plus the six-page TTF layout fixture: 507 source pages. Text retention is measured from the actual delivered PDF using exact whitespace-normalized strings, not the SVG character count alone. Four examples draw no text and are excluded from text-retention percentages. The encyclopedia text-flow example uses the authored deterministic fixture described above.

The full flipbook contains 19,326 non-whitespace characters, all retained in the PDF on all 300 source pages, including its Chinese credit. Its curves remain vectors and the PDF has no image XObjects. The original Helvetica Neue Bold and Chromium-selected PingFang TC Semibold are embedded subsets with Unicode mappings. The other text-bearing books retain all attempted characters except Workshop Remix, which has 88/90 because the last two title letters are already beyond its source page edge. Appearance and text checks remain separate.

Native-density comparison uses the exact source bitmap width **and height** before downsampling. Trim/bleed rounding can otherwise turn a text-only comparison into a false mismatch. Scenes with strokes also get this native-density comparison before the existing 4x hairline comparison. Numerical thresholds are unchanged. Semantic mismatch never passes overall verification; appearance metrics are now recorded even when text differs, so clipped source text can be reported honestly. Deliberately missing/displaced curves, displaced text, and flattened text remain rejection regressions.

These tests cover individual pages and the separately composed reader-spread PDF. WebGL text-to-mesh capture, saddle stitch, cover wraps, browser access to system font bytes, and arbitrary unsupported clip/blend scenes remain outside this result. Preview comparisons do not establish exact full-resolution print fidelity even though source capture is 300 DPI. The production bundle is unchanged; the new libraries are development dependencies for the isolated experiments.
