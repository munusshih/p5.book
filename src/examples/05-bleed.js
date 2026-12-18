// title: bleed & print marks
// description: Draw past the trim edge with setBleed() and ordinary p5 shapes.
// The origin stays at trim. width and height describe the finished page.
// book.bleedX and book.bleedY give the extra space in drawing coordinates.
// Try setBleed(3, "mm") or hide the marks with book.setCropMarks(false).

let book;

function setup() {
  book = createBook(4, 6, 8);
  book.setDPI(300);
  book.setBleed(0.125); // 1/8 inch — US standard
}

function draw() {
  let t = book.progress; // 0 → 1

  background(lerpColor(color(20, 80, 200), color(200, 40, 80), t));
  noFill();
  stroke(255, 100);
  strokeWeight(3);
  // The ring crosses the left trim line into the bleed.
  circle(0, height / 2, lerp(80, width * 2, t));

  noStroke();
  fill(255);
  textSize(12);
  textAlign(LEFT, TOP);
  text(book.pageNumber + " / " + book.totalPages, 24, 24);

  book.addPage();
}
