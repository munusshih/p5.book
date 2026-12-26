// title: open assembly
// description: a 3D letter system unfolded across 100 pages with a front and back cover

let book;
let bookFont;
let backdrop;
let letterGroups = [];
let easingFunction;

// Includes both covers. Try 10 for a quick preview.
const TOTAL_PAGES = 100;
// The original has 98 interior pages. With fewer frames, use fewer turns
// so the letters don't jump as far between pages.
const MOTION_SCALE = Math.min(1, (TOTAL_PAGES - 2) / 98);
const PAGE_THICKNESS_MM = 0.12;

// Use \n for a line break on the cover. The animation ignores whitespace.
const BOOK_TITLE = "OPEN\nASSEMBLY";
const config = {
  syncTitle: true, // Set to false to use the custom letter groups below.
  backgroundFile: "", // Upload a photo and enter its filename, e.g. "photo.jpg".
  myColor: "#9C4BFF", // Cover and main letters
  animationCurve: "easeInOutCubic",
  lineLength: 1,
  childDistance: 100,
  parentFontSize: 160, // Size of the main letters
  childFontSize: 80, // Size of the orbiting letters
  scaling: 1.5,
  textBackground: "withBackground",
  keepTrails: true, // Try false to see just one frame on each page.
};

function interiorLetters() {
  if (!config.syncTitle) {
    // Each row contains one main letter and up to two orbiting letters.
    return [
      ["O", "A", "S"],
      ["P", "S", "E"],
      ["E", "M", "B"],
      ["N", "L", "Y"],
    ];
  }

  const letters = Array.from(BOOK_TITLE.replace(/\s/g, ""));
  // Start with four main letters. Add groups for titles longer than 12 letters.
  const count = Math.min(letters.length, Math.max(4, Math.ceil(letters.length / 3)));
  return letters.slice(0, count).map((letter, i) => {
    const start = count + 2 * i;
    return [letter, ...letters.slice(start, start + 2)];
  });
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}

function linear(t) {
  return t;
}

function easeInQuart(t) {
  return t ** 4;
}

function easeOutBounce(t) {
  const n = 7.5625;
  const d = 2.75;

  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) {
    t -= 1.5 / d;
    return n * t * t + 0.75;
  }
  if (t < 2.5 / d) {
    t -= 2.25 / d;
    return n * t * t + 0.9375;
  }

  t -= 2.625 / d;
  return n * t * t + 0.984375;
}

function easeInOutSine(t) {
  return -(cos(PI * t) - 1) / 2;
}

const easingFunctions = {
  linear,
  easeInOutCubic,
  easeInQuart,
  easeOutBounce,
  easeInOutSine,
};

function getEasingFunction(name) {
  return easingFunctions[name] || easeInOutCubic;
}

class LetterGroup {
  constructor(letters, position, rotationMatrix) {
    this.letters = letters;
    this.startPos = createVector(...position);
    this.currentPos = this.startPos.copy();
    this.baseRotation = [
      -QUARTER_PI / 2,
      QUARTER_PI / 2,
      QUARTER_PI / 2,
    ];
    this.currentRotation = [...this.baseRotation];
    this.rotationMatrix = rotationMatrix;
    this.child1Rotation = 0;
    this.child2Rotation = 0;
    this.noiseOffsets = [random(1000), random(1000)];
  }

  update(progress, motion) {
    const eased = easingFunction(progress);

    this.currentPos = p5.Vector.lerp(
      this.startPos,
      createVector(0, 0, 0),
      eased,
    );

    for (let i = 0; i < 3; i++) {
      this.currentRotation[i] =
        this.baseRotation[i] +
        motion * TWO_PI * 1.5 * this.rotationMatrix[i];
    }

    this.child1Rotation = motion * TWO_PI * 2;
    this.child2Rotation = motion * TWO_PI * 2;
  }

  display(motion) {
    push();
    rotateX(this.currentRotation[0]);
    rotateY(this.currentRotation[1]);
    rotateZ(this.currentRotation[2]);
    scale(config.scaling);
    translate(this.currentPos.x, this.currentPos.y, this.currentPos.z);
    this.generateText(
      this.letters[0],
      this.letters[1],
      this.letters[2],
      motion,
    );
    pop();
  }

  generateText(parent, child1, child2, motion) {
    const unit = 120 + sin(motion * TWO_PI * 2) * 80;
    const t = motion * 4;
    const parentPos = createVector(0, 0, unit);
    const child1Pos = createVector(
      -config.childDistance / 2 +
        (noise(t + this.noiseOffsets[0]) - 0.5) * 300,
      unit + (noise(t + 10 + this.noiseOffsets[0]) - 0.5) * 300,
      0,
    );
    const child2Pos = createVector(
      unit -
        config.childDistance / 2 +
        (noise(t + 20 + this.noiseOffsets[1]) - 0.5) * 100,
      config.childDistance +
        (noise(t + 30 + this.noiseOffsets[1]) - 0.5) * 100,
      0,
    );

    push();
    translate(parentPos.x, parentPos.y, parentPos.z);
    textSize(config.parentFontSize);
    drawLetter(parent, config.myColor);
    pop();

    if (child1) {
      push();
      translate(child1Pos.x, child1Pos.y, child1Pos.z);
      rotateX(this.child1Rotation);
      textSize(config.childFontSize);
      drawLetter(child1, "white");
      pop();
    }

    if (child2) {
      push();
      translate(child2Pos.x, child2Pos.y, child2Pos.z);
      rotateY(this.child2Rotation);
      textSize(config.childFontSize);
      drawLetter(child2, "white");
      pop();
    }

    stroke("#aaa");
    strokeWeight(config.lineLength);
    if (child1) {
      line(
        parentPos.x,
        parentPos.y,
        parentPos.z,
        child1Pos.x,
        child1Pos.y,
        child1Pos.z,
      );
    }
    if (child2) {
      line(
        parentPos.x,
        parentPos.y,
        parentPos.z,
        child2Pos.x,
        child2Pos.y,
        child2Pos.z,
      );
    }
  }
}

function drawLetter(letter, color) {
  if (config.textBackground === "withBackground") {
    push();
    translate(0, 0, -1);
    scale(1.01);
    fill("black");
    noStroke();
    text(letter, 0, 0);
    pop();
  }

  fill(color);
  noStroke();
  text(letter, 0, 0);
}

async function setup() {
  createCanvas(600, 600, WEBGL);
  // The first two numbers set the width and height in inches.
  book = createBook(6, 6, TOTAL_PAGES, { autoCanvas: false });
  book.setDPI(120);
  book.setViewerMode("3d");
  book.setPageThickness(PAGE_THICKNESS_MM, "mm");

  bookFont = await loadFont("/fonts/ApfelGrotezk-Mittel.woff");
  if (config.backgroundFile) backdrop = await loadImage(config.backgroundFile);
  textFont(bookFont);
  textAlign(CENTER, CENTER);

  drawSpine();

  randomSeed(42);
  noiseSeed(42);
  easingFunction = getEasingFunction(config.animationCurve);

  const groups = interiorLetters();
  const rotations = [[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 1]];
  const columns = ceil(sqrt(groups.length));
  const rows = columns ? ceil(groups.length / columns) : 0;
  letterGroups = groups.map((letters, i) => {
    const x = ((i % columns + 0.5) / columns - 0.5) * 500;
    const y = ((floor(i / columns) + 0.5) / rows - 0.5) * 500 - 25;
    return new LetterGroup(letters, [x, y, 0], rotations[i % rotations.length]);
  });
}

function draw() {
  if (book.isFirstPage()) {
    drawCover();
  } else if (book.isLastPage()) {
    drawBackCover();
  } else {
    drawInterior();
  }

  book.addPage();
}

function drawSpine() {
  book.spine.draw((spine) => {
    spine.background(config.myColor);
    spine.fill("black");
    spine.noStroke();
    spine.textFont(bookFont);
    spine.textAlign(CENTER, CENTER);

    spine.push();
    spine.translate(spine.width / 2, spine.height / 2);
    spine.rotate(-HALF_PI);
    const title = BOOK_TITLE.replace(/\s+/g, " ");
    const size = spine.width * 0.52;
    spine.textSize(size);
    spine.textSize(size * min(1, spine.height * 0.9 / max(1, spine.textWidth(title))));
    spine.text(title, 0, 0);
    spine.pop();
  });
}

function drawCover() {
  background(config.myColor);
  fill("black");
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(86);
  const lines = BOOK_TITLE.split("\n");
  const widest = max(lines.map(line => textWidth(line)));
  const size = min(86, 86 * (width - 60) / max(1, widest), 380 / lines.length);
  textSize(size);
  textLeading(size * 0.91);
  text(BOOK_TITLE, 0, -35);
  textSize(18);
  textLeading(24);
  text(`A ${TOTAL_PAGES}-PAGE\nCOMPUTATIONAL BOOK`, 0, 220);
}

function drawBackCover() {
  background("black");
  fill(config.myColor);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(58);
  textLeading(56);
  text("SOURCE CODE\nBECOMES\nA BOOK", 0, -25);
  fill("white");
  textSize(16);
  text("MADE WITH P5.JS + P5.BOOK", 0, 240);
}

function drawInterior() {
  if (book.pageNumber === 2 || !config.keepTrails) {
    background(0);
    if (backdrop) {
      // Fill the page without stretching the photo. Paint it once when trails are on.
      const zoom = max(width / backdrop.width, height / backdrop.height);
      push();
      imageMode(CENTER);
      image(backdrop, 0, 0, backdrop.width * zoom, backdrop.height * zoom);
      pop();
      // Keep the photo's pixels, but let letters pass behind z = 0.
      clearDepth();
    }
  }

  // The letters still travel all the way to the center, even in a short book.
  const progress = (book.page - 1) / max(1, book.totalPages - 3);
  const motion = progress * MOTION_SCALE;

  for (const group of letterGroups) {
    group.update(progress, motion);
    group.display(motion);
  }
}
