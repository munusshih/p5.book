// title: Hybrid PDF experiment
// description: Selectable OpenType text over photos, shadows and curves at 300 DPI.
// Real OTF text remains separate above images, shadows, and dense geometry.
let book, font, photograph;
async function setup() {
  book = createBook(4, 6, 4, 'in', { exportMode: 'auto' }); book.setDPI(300);
  font = await loadFont('/test/a-to-z/ApfelGrotezk-Mittel.otf');
  photograph = await loadImage('/assets/comp-book/chinnnnyu-generative-book.jpg');
  textFont(font); textAlign(LEFT, BASELINE);
}
function draw() {
  background('#f3efe6');
  const n = book.page;
  noStroke();
  if (n === 0) image(photograph, 30, 150, 440, 430);
  if (n === 1) {
    push(); drawingContext.shadowBlur = 24; drawingContext.shadowOffsetY = 15;
    drawingContext.shadowColor = '#19463588'; fill('#e9ac48'); rect(60, 180, 380, 350, 20); pop();
  }
  if (n === 2) image(photograph, 30, 150, 440, 430);
  if (n === 3) {
    noFill(); stroke('#bc492d'); strokeWeight(0.2); beginShape();
    for (let i = 0; i < 18000; i++) { const t = i / 400; vertex(250 + 185 * sin(t * 1.3), 390 + 180 * sin(t * 1.7)); }
    endShape(); noStroke();
  }
  fill('#194635'); textSize(36); text('Original OTF text', 30, 75);
  textSize(24); text('Selectable words above artwork.', 30, 120);
  if (n === 2) {
    textSize(70); fill('#fff'); text('OVERLAP', 40, 350);
    fill('#bc492d'); rect(160, 300, 80, 80); // Must cover earlier text.
    fill('#fff'); textSize(20); text('Front', 170, 343); // Must cover that rectangle.
  }
  book.addPage();
}
