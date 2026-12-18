let book;
function setup() {
  book = createBook(4, 6, 4);
  book.setDPI(96);
  if (window.EXPORT_SPEC.setupOnly) {
    for (let i = 0; i < 4; i++) { drawOne(); book.addPage(); }
    noLoop();
  }
}
function drawOne() {
  background(book.page % 2 ? '#173f37' : '#f3efe6');
  fill(book.page % 2 ? '#f3efe6' : '#173f37');
  noStroke(); textFont('sans-serif'); textSize(44);
  text('Page ' + book.pageNumber, 35, 100);
  circle(width / 2, height / 2, 50 + book.page * 30);
}
function draw() {
  if (window.EXPORT_SPEC.setupOnly) return;
  if (window.EXPORT_SPEC.resize || window.EXPORT_SPEC.recreate) {
    const w = 330 + book.page * 17, h = 510 + book.page * 13;
    if (window.EXPORT_SPEC.recreate) createCanvas(w, h);
    else resizeCanvas(w, h);
    drawOne(); book.addPage(); return;
  }
  for (let i = 0; i < 2 && book.page < book.totalPages; i++) { drawOne(); book.addPage(); }
}
