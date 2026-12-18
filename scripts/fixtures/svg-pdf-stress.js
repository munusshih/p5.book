// No generated imagery: uses existing repository screenshots and photographs.
let book, font, photo, screenshot, buffer;
const trials = [
  ['nested transforms', () => {
    push(); translate(width / 2, height / 2); rotate(0.47); scale(-0.8, 1.3);
    fill('#d75532'); rect(-100, -80, 200, 160, 15); fill(20); text('Mirrored text', -110, 0); pop();
  }],
  ['rotated skewed matrix', () => {
    push(); applyMatrix(1, 0.2, 0.4, 1, 20, 90); fill('#2765a6'); ellipse(180, 230, 190, 100);
    fill(20); text('Skewed baseline', 35, 330); pop();
  }],
  ['transparent overlaps', () => {
    noStroke(); fill(220, 35, 35, 110); circle(190, 270, 210);
    fill(25, 75, 220, 110); circle(280, 300, 210); fill(0); text('Alpha stays ordered', 35, 430);
  }],
  ['Canvas linear gradient', () => {
    const c = drawingContext, gradient = c.createLinearGradient(30, 180, 400, 440);
    gradient.addColorStop(0, '#f2b43f'); gradient.addColorStop(1, '#214ba8');
    c.fillStyle = gradient; rect(30, 180, width - 60, 260, 20);
  }],
  ['radial gradient and shadow', () => {
    const c = drawingContext, gradient = c.createRadialGradient(200, 300, 10, 200, 300, 150);
    gradient.addColorStop(0, '#fff'); gradient.addColorStop(1, '#183e34');
    c.fillStyle = gradient; c.shadowColor = '#9c3d58'; c.shadowBlur = 18;
    circle(width / 2, 320, 260);
  }],
  ['Canvas filter', () => {
    drawingContext.filter = 'blur(3px)'; fill('#d75532'); rect(40, 200, 300, 180);
    drawingContext.filter = 'none'; fill(20); text('Sharp text over blur', 50, 300);
  }],
  ['multiply blend', () => {
    fill('#e99f29'); circle(190, 300, 220); blendMode(MULTIPLY);
    fill('#367bd2'); circle(280, 300, 220); blendMode(BLEND);
  }],
  ['erase and redraw', () => {
    fill('#194635'); rect(30, 190, 360, 240); erase(); circle(180, 290, 120); noErase();
    fill('#bc492d'); text('After erasing', 40, 480);
  }],
  ['p5 clipping', () => {
    push(); clip(() => circle(230, 310, 260)); image(photo, 0, 170, width, 330); pop();
    fill(20); text('Outside clip', 30, 520);
  }],
  ['Canvas even-odd clip', () => {
    const c = drawingContext; c.save(); const path = new Path2D();
    path.rect(35, 180, 350, 280); path.rect(110, 245, 190, 130); c.clip(path, 'evenodd');
    image(screenshot, 0, 170, width, 330); c.restore();
  }],
  ['real photograph and text', () => {
    image(photo, 25, 170, width - 50, 300); fill('#fff'); rect(40, 230, width - 80, 80);
    fill(20); text('Text over a photograph', 50, 280);
  }],
  ['image crop and tint', () => {
    tint(255, 130); image(photo, 30, 190, 330, 240, 0, 0, photo.width / 2, photo.height);
    noTint(); image(screenshot, 160, 340, 200, 120);
  }],
  ['offscreen graphics', () => {
    buffer.clear(); buffer.noStroke(); buffer.fill('#dd6931'); buffer.circle(110, 95, 150);
    buffer.fill(20); buffer.textSize(22); buffer.text('Buffer text', 12, 100);
    image(buffer, 80, 210, 300, 270); fill(20); text('Main canvas text', 30, 520);
  }],
  ['pixel upload', () => {
    const c = drawingContext, pixels = c.createImageData(80, 80);
    for (let i = 0; i < pixels.data.length; i += 4) { pixels.data[i] = (i / 4) % 255; pixels.data[i + 1] = 120; pixels.data[i + 3] = 255; }
    c.putImageData(pixels, 40, 180);
  }],
  ['raw Canvas path', () => {
    const c = drawingContext; c.beginPath(); c.moveTo(30, 200); c.bezierCurveTo(400, 150, 20, 480, 400, 470);
    c.lineWidth = 12; c.strokeStyle = '#1b5c83'; c.stroke();
  }],
  ['dashed strokes', () => {
    drawingContext.setLineDash([12, 5, 2, 5]); noFill(); stroke('#173f37'); strokeWeight(4);
    circle(240, 330, 280); line(20, 470, width - 20, 470); drawingContext.setLineDash([]);
  }],
  ['stroke caps and joins', () => {
    noFill(); stroke('#c95131'); strokeWeight(18); strokeJoin(BEVEL); strokeCap(SQUARE);
    beginShape(); vertex(45, 430); vertex(140, 200); vertex(230, 430); vertex(340, 220); endShape();
  }],
  ['stroked text', () => { stroke('#bc492d'); strokeWeight(3); fill('#f3efe6'); textSize(64); text('OUTLINE', 25, 310); }],
  ['tracking', () => { textFont(font, 36, { letterSpacing: '4px' }); fill(20); text('WIDE TYPE', 25, 300); }],
  ['mixed Unicode', () => { fill(20); textSize(28); text('Café naïve e\u0301\n中文 日本語 한국어\n🙂 👨‍👩‍👧‍👦', 30, 240); }],
  ['Arabic and Hebrew', () => { drawingContext.direction = 'rtl'; fill(20); textAlign(RIGHT, BASELINE); text('مرحبا بالعالم\nשלום עולם', width - 30, 260); }],
  ['font size extremes', () => { fill(20); textSize(4); text('Microscopic words remain words', 30, 180); textSize(190); text('BIG', -40, 410); }],
  ['white text on dark', () => { background('#172a31'); fill(255); textSize(36); text('White on dark', 30, 300); }],
  ['transparent page', () => { clear(); fill(20, 100); circle(220, 290, 230); fill(30); text('Transparent background', 30, 470); }],
  ['invisible objects', () => { noFill(); noStroke(); rect(0, 0, width, height); fill(0, 0); text('Invisible words', 30, 260); fill(20); text('Visible words', 30, 360); }],
  ['huge off-page geometry', () => { noFill(); stroke(20); strokeWeight(0.1); circle(0, 0, 100000); fill('#dd6931'); rect(-500, 250, 1000, 50); }],
  ['empty page', () => { clear(); }],
  ['many small shapes', () => {
    randomSeed(123); noStroke();
    for (let i = 0; i < 600; i++) { fill(random(255), 80, 150, 100); circle(random(width), random(180, height - 40), random(1, 14)); }
  }],
  ['contour holes', () => {
    fill('#173f37'); noStroke(); beginShape(); vertex(30, 190); vertex(400, 190); vertex(400, 470); vertex(30, 470);
    beginContour(); vertex(110, 260); vertex(110, 400); vertex(310, 400); vertex(310, 260); endContour(); endShape(CLOSE);
  }],
  ['saved state after effects', () => {
    push(); drawingContext.shadowBlur = 20; drawingContext.shadowColor = '#113'; fill('#d95c32'); circle(130, 280, 150); pop();
    fill(20); text('No shadow on this text', 25, 430);
  }],
  ['clipped-out text', () => { fill(20); textSize(42); text('Half outside', -170, 250); text('Below the page', 20, height + 200); }],
  ['pattern paint', () => { drawingContext.fillStyle = drawingContext.createPattern(screenshot.canvas || screenshot.elt, 'repeat'); rect(25, 180, width - 50, 300); }],
];
async function setup() {
  const spec = window.EXPORT_SPEC;
  const pages = Math.min(trials.length, spec.limit || trials.length);
  book = typeof spec.format[0] === 'string'
    ? createBook(spec.format[0], pages)
    : createBook(spec.format[0], spec.format[1], pages, spec.format[2]);
  book.setDPI(spec.dpi);
  if (spec.rtl) { book.setDirection('rtl'); book.setSpread(true); }
  if (spec.bleed) book.setBleed(0.1);
  font = await loadFont('/test/open-assembly/SpaceGrotesk-SemiBold.ttf');
  photo = await loadImage('/assets/comp-book/chinnnnyu-generative-book.jpg');
  screenshot = await loadImage('/assets/contributing/vscode-terminal.png');
  buffer = createGraphics(240, 200); buffer.textFont(font);
}
function draw() {
  const [label, operation] = trials[book.page];
  background('#f3efe6');
  if (book._bleed) book.bleed.background('#dacfb8');
  push(); textFont(font); textAlign(LEFT, BASELINE); textSize(18); textLeading(42); noStroke(); fill('#173f37');
  text(`${book.pageNumber}: ${label}`, 25, 55);
  operation();
  pop();
  book.addPage();
}
