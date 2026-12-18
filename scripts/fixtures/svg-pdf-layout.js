// Deliberate stress fixture for the SVG experiment, using a real local TTF.
let book, font;
let overflow = Array.from({ length: 70 }, (_, i) => `Paragraph ${i + 1}. A book keeps words, shapes, and their order together. These lines flow between columns and across pages.`).join('\n');
async function setup() {
  book = createBook(5, 7, 6);
  book.setDPI(96);
  font = await loadFont('/test/open-assembly/SpaceGrotesk-SemiBold.ttf');
  textFont(font);
  book.columnNum(2, 24);
}
function draw() {
  background(245);
  noStroke();
  fill('#1143b5');
  rect(24, 24, width - 48, 70, 12);
  fill(255);
  textAlign(LEFT, BASELINE);
  textSize(30);
  text('Layout study ' + book.pageNumber, 40, 70);
  fill(20);
  textSize(16);
  textLeading(23);
  overflow = book.textBox(overflow, 32, 120, width - 64, height - 245);
  // Draw after the text: a text-only overlay appended to SVG would get this wrong.
  fill(230, 50, 20, 190);
  rect(32, 180, width - 64, 24);
  push();
  translate(width / 2, height - 65);
  rotate(-0.12 + book.progress * 0.24);
  textAlign(CENTER, BASELINE);
  fill('#1143b5');
  textSize(24);
  book.letterSpacing(book.page % 2 === 0 ? -0.5 : 1.5);
  text('Rotated custom TTF', 0, 0);
  book.letterSpacing(0);
  pop();
  noFill();
  stroke('#1143b5');
  strokeWeight(2);
  bezier(30, height - 25, 150, height - 100, 350, height + 40, width - 30, height - 25);
  book.addPage();
}
