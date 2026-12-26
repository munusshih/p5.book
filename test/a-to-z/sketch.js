// title: From A to Z
// description: An alphabet book with orange and black typographic spreads.

let book;
let font1;
let font2;

async function setup() {
  // Change the width and height in inches. Keep 26 pages for A through Z.
  book = createBook(5, 8, 26, "in");
  book.setSpread(true);
  book.setDPI(300);
  book.setPageThickness(3, "mm"); // Thickness per sheet. Try 0.1 for thinner paper.
  font1 = await loadFont("./ApfelGrotezk-Brukt.otf");
  font2 = await loadFont("./ApfelGrotezk-Mittel.otf");
  textAlign(CENTER, CENTER);

  book.spine.background("orange");
  book.spine.push();
  book.spine.translate(book.spine.width / 2, book.spine.height / 2);
  book.spine.textAlign(CENTER, CENTER);
  book.spine.textFont(font2);
  book.spine.fill("black");
  book.spine.rotate(HALF_PI);

  // Edit the title here. After rotation, the text runs along the spine's height.
  const spineText = "p5.book       From A to Z";
  const spine = book.spine;
  const size = 70 * (spine.height / 800);
  spine.textSize(size);
  // Leave 5% at each end and 8% on each side.
  const lengthScale = (spine.height * 0.9) / max(1, spine.textWidth(spineText));
  const widthScale = (spine.width * 0.84) / (spine.textAscent() + spine.textDescent());
  spine.textSize(size * min(1, lengthScale, widthScale));
  spine.text(spineText, 0, 0);
  book.spine.pop();
}

function draw() {
  if (book.isLeftPage()) {
    background("orange"); // Left page color
    fill("black"); // Letter color
    textFont(font2);
  } else {
    background("black");
    fill("orange");
    textFont(font1);
  }
  textSize(min(350, min(width, height) * 0.8));
  let letter = String.fromCharCode(65 + book.page);
  text(letter, width / 2, height / 2);

  book.addPage();
}
