import PDFDocument from "pdfkit";
import sharp from "sharp";
import fs from "node:fs";
import { finished } from "node:stream/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
const out = resolve(process.argv[2]),
  total = Number(process.argv[3] || 1116);
const dir = out + "/pages" + total;
const pdf = new PDFDocument({
  autoFirstPage: false,
  compress: true,
  info: {
    Title: "Vanity Fair — A Society of Puppets",
    Author: "William Makepeace Thackeray",
    Subject: "Puppet edition designed by Flora Fang",
    Creator: "p5.book hybrid print experiment",
  },
});
const file = fs.createWriteStream(out + "/Vanity-Fair-" + total + ".pdf");
pdf.pipe(file);
const pt = 72 / 25.4,
  w = 136 * pt,
  h = 186 * pt,
  px = Math.ceil((136 * 300) / 25.4),
  py = Math.ceil((186 * 300) / 25.4);
const seen = new Map(),
  stats = [];
async function layer(data, overlay = false) {
  const hash = createHash("sha256").update(data).digest("hex");
  if (seen.has(hash)) {
    pdf.image(seen.get(hash), 0, 0, { width: px, height: py });
    return;
  }
  let img = sharp(Buffer.from(data, "base64"));
  if (overlay) {
    const { data: buf, info } = await img
      .trim({ threshold: 1 })
      .png()
      .toBuffer({ resolveWithObject: true });
    pdf.image(buf, -info.trimOffsetLeft, -info.trimOffsetTop, {
      width: info.width,
      height: info.height,
    });
  } else {
    const buf = await img.removeAlpha().png().toBuffer();
    const image = pdf.openImage(buf);
    if (buf.length < 60000) seen.set(hash, image);
    pdf.image(image, 0, 0, { width: px, height: py });
  }
}
for (let i = 1; i <= total; i++) {
  const path = dir + "/" + i + ".json";
  for (let j = 0; !fs.existsSync(path) && j < 600; j++)
    await new Promise((r) => setTimeout(r, 500));
  const { background, ops, section } = JSON.parse(fs.readFileSync(path));
  pdf.addPage({ size: [w, h], margin: 0 });
  pdf.page.dictionary.data.TrimBox = [3 * pt, 3 * pt, 133 * pt, 183 * pt];
  pdf.page.dictionary.data.BleedBox = [0, 0, w, h];
  pdf.scale(w / px, h / py);
  await layer(background);
  const text = [];
  for (const run of ops) {
    if (run.png) {
      await layer(run.png, true);
      continue;
    }
    const { font, x, y, color, m, width } = run;
    const family = font.includes("Charm Book")
      ? "Charm"
      : font.match(/Kyiv Puppet (\w+)/)?.[1];
    if (!family) throw Error(font);
    const size = Number(font.match(/([\d.]+)px/)[1]);
    pdf
      .save()
      .transform(...m)
      .translate(x, y)
      .font(out + "/fonts/" + family + ".ttf")
      .fontSize(size)
      .fillColor(color);
    const features = { liga: false, clig: false };
    const advance = pdf.widthOfString(run.text, { features });
    if (width && advance) pdf.scale(width / advance, 1);
    pdf.text(run.text, 0, 0, {
      lineBreak: false,
      baseline: "alphabetic",
      features,
    });
    pdf.restore();
    text.push(run.text);
  }
  stats.push({ page: i, section, runs: text.length, text: text.join(" ") });
  if (i % 50 === 0) console.log("PDF", i);
}
pdf.end();
await finished(file);
fs.writeFileSync(out + "/text-" + total + ".json", JSON.stringify(stats));
