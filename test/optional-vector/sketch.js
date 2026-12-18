// title: Optional vector export
// description: Six pages that explain automatic vector selection and per-page overrides.
// The proposed API is implemented only by this example's experimental addon.
let book, editableFont, displayFont;

async function setup() {
  book = createBook(5, 7, 6, "in", { exportMode: "auto" });
  book.setDPI(300);
  book.setViewerMode("grid");
  editableFont = await loadFont("/test/open-assembly/SpaceGrotesk-SemiBold.ttf");
  displayFont = await loadFont("/test/a-to-z/ApfelGrotezk-Brukt.otf");
}

function heading(number, title, description) {
  background("#f3efe6");
  textFont(editableFont);
  noStroke();
  fill("#194635");
  textAlign(LEFT, BASELINE);
  textSize(14);
  text("P5.BOOK / EXPORT STUDY / 0" + number, 32, 40);
  textSize(38);
  textLeading(42);
  text(title, 32, 105, width - 64);
  textSize(17);
  textLeading(24);
  fill("#535950");
  text(description, 32, 220, width - 64);
}

function draw() {
  const n = book.pageNumber;
  if (n === 1) {
    heading(n, "Words stay\nwords.", "An embedded TTF font keeps this text selectable. Shapes and text can stay vector.");
    fill("#194635");
    textSize(120);
    text("Aa", 32, 480);
    book.addPage(); // inherits auto
  } else if (n === 2) {
    heading(n, "Keep the\nletterform.", "This heading stays editable. Only the decorative letter below needs an image to keep its original shape.");
    textFont(displayFont);
    textSize(260);
    fill("#bc492d");
    text("B", 36, 570);
    book.addPage();
  } else if (n === 3) {
    heading(n, "Keep the\nshadow.", "This text stays editable. A transparent image preserves the shadow below, on the same PDF page.");
    push();
    drawingContext.shadowColor = "rgba(25,70,53,0.45)";
    drawingContext.shadowBlur = 35;
    drawingContext.shadowOffsetY = 22;
    fill("#e9ac48");
    rect(75, 365, 350, 200, 24);
    pop();
    fill("#194635");
    textFont(editableFont);
    textSize(23);
    text("This stays editable.", 110, 470);
    book.addPage();
  } else if (n === 4) {
    heading(n, "Your page.\nYour call.", "This page supports vectors. The author explicitly chose an image export. Try changing it to Automatic in the inspector.");
    noFill();
    stroke("#bc492d");
    strokeWeight(2);
    for (let i = 0; i < 12; i++) circle(250, 470, 30 + i * 22);
    book.addPage({ exportMode: "raster" });
  } else if (n === 5) {
    heading(n, "Require\neditable text.", "This page explicitly requires vector output. Unsupported content would stop the export instead of silently changing it.");
    textFont(editableFont);
    textSize(19);
    textLeading(28);
    fill("#194635");
    book.columnNum(2, 24);
    book.textBox("A page is a sequence of choices. Words, positions, colors, and shapes should survive the trip from a sketch to a PDF.\nThis page keeps its text as text.", 32, 365, width - 64, 240);
    book.addPage({ exportMode: "vector" });
  } else {
    heading(n, "Curves stay\ncurves.", "Ordinary 2D geometry stays vector. Automatic selection makes a separate decision for every page in the same PDF.");
    noFill();
    stroke("#194635");
    strokeWeight(1.5);
    for (let i = 0; i < 20; i++) {
      bezier(30, 390 + i * 8, 160, 260 + i * 5, 310, 660 - i * 5, 470, 400 + i * 8);
    }
    book.addPage();
  }
}
