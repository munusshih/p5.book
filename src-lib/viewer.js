// Built-in viewer for p5.book
// Receives the Book instance as `book`.

import { MM_PER_UNIT } from "./constants.js";
import { printBook } from "./print.js";
import { createPageTurn } from "./page-turn.js";
import styles from "./viewer.css";
export function showViewer(book, rendering = false) {
  if (book._viewerShown) return;
  book._viewerShown = true;
  book._removeProgressUI();
  let showBleed = book._bleed > 0;
  let viewItems = rendering ? [] : book._buildViewItems(showBleed);
  const pageCount = rendering ? book.totalPages : book._rawCanvases.length;
  const spreads = book._viewSpread && pageCount >= 2 && pageCount % 2 === 0;
  const slots = spreads ? pageCount / 2 + 1 : pageCount;
  const isPair = i => spreads && i > 0 && i < slots - 1;
  let gridScroll = 0;
  let current = 0;
  let mode = book._viewerMode || "flipbook";

  if (!document.getElementById("p5book-styles")) {
    const s = document.createElement("style");
    s.id = "p5book-styles";
    s.textContent = styles;
    document.head.appendChild(s);
  }

  const viewer = document.createElement("div");
  viewer.className = "p5book-viewer";
  if (book._rtl) viewer.setAttribute("dir", "rtl");
  viewer.innerHTML = `
    <dialog id="p5book-shortcuts-dialog">
      <h3>Keyboard shortcuts</h3>
      <table>
        <tr><td><kbd>${book._rtl ? "→" : "←"}</kbd> / <kbd>${book._rtl ? "←" : "→"}</kbd></td><td>Previous / Next page</td></tr>
        <tr><td><kbd>[</kbd></td><td>First page</td></tr>
        <tr><td><kbd>]</kbd></td><td>Last page</td></tr>
        <tr><td><kbd>?</kbd></td><td>Toggle this dialog</td></tr>
      </table>
      <form method="dialog" style="margin-top:16px;text-align:right">
        <button>Close</button>
      </form>
    </dialog>
    <div class="p5book-toolbar">
      <b>p5.book</b>
      <select id="p5book-mode-sel">
        <option value="flipbook">flipbook</option>
        <option value="grid">grid</option>
        <option value="3d">3d viewer</option>
      </select>
      ${book._bleed > 0 ? '<label class="p5book-chk-label"><input type="checkbox" id="p5book-chk-bleed" checked> bleed</label>' : ""}
      ${spreads && slots > 2 ? '<label class="p5book-chk-label" title="Show a shaded fold between facing pages in preview only"><input type="checkbox" id="p5book-chk-gutter" checked> gutter</label>' : ""}
      ${slots > 1 ? '<label class="p5book-chk-label" title="Animate page turns. Click a page or drag from its edge."><input type="checkbox" id="p5book-chk-flip"> flip</label>' : ""}
      <span style="flex:1"></span>
      <select id="p5book-dl-sel">
        <option value="pdf-all">PDF (all pages)</option>
        <option value="pdf-no-cover">PDF (no cover)</option>
        <option value="cover-wrap">Only Cover PDF</option>
        ${book._saddleStitch ? '<option value="saddle">Saddle Stitch</option>' : ""}
        <option value="frames-png">Frames (PNG)</option>
        <option value="frames-jpg">Frames (JPG)</option>
      </select>
      <button id="p5book-btn-download">download</button>
      <button id="p5book-btn-print">print</button>
      <button id="p5book-btn-help" title="Keyboard shortcuts" style="padding:0 10px;">?</button>
    </div>
    <div class="p5book-stage" id="p5book-stage"></div>
  `;
  document.body.appendChild(viewer);

  const stage = viewer.querySelector("#p5book-stage");
  const gutter = viewer.querySelector("#p5book-chk-gutter");
  if (gutter) {
    const updateGutter = () => stage.classList.toggle("p5book-show-gutter", gutter.checked);
    gutter.addEventListener("change", updateGutter);
    updateGutter();
  }

  // Keep the fold on the displayed image, separate from the export canvases.
  function previewImage(image, index) {
    if (!isPair(index)) return image;
    const spread = document.createElement("span");
    spread.className = "p5book-spread";
    spread.append(image);
    return spread;
  }

  const prevArrow = book._rtl ? "&rarr;" : "&larr;";
  const nextArrow = book._rtl ? "&larr;" : "&rarr;";

  const renderFlipbook = (image = new Image()) => {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    const item = viewItems[current];
    if (!item) {
      stage.textContent = "Rendering the first page…";
      return;
    }
    stage.innerHTML = `
      <div class="p5book-flipbook">
        <div class="p5book-flipbook-nav">
          <button id="p5book-prev" ${current === 0 ? "disabled" : ""}>${prevArrow}</button>
          <select id="p5book-page-select">
            ${viewItems.map((v, i) => `<option value="${i}"${i === current ? " selected" : ""}>${v.label}</option>`).join("")}
          </select>
          <button id="p5book-next" ${current === viewItems.length - 1 ? "disabled" : ""}>${nextArrow}</button>
        </div>
      </div>
    `;
    if (!image.src) image.src = item.src;
    stage.firstElementChild.prepend(previewImage(image, current));
    stage.querySelector("#p5book-prev").addEventListener("click", () => step(-1));
    stage.querySelector("#p5book-next").addEventListener("click", () => step(1));
    stage
      .querySelector("#p5book-page-select")
      .addEventListener("change", (e) => {
        const index = Number(e.target.value);
        stopTurn();
        if (Math.abs(index - current) === 1) step(index - current);
        else {
          current = index;
          renderFlipbook();
        }
      });
  };

  const flipBox = viewer.querySelector("#p5book-chk-flip");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let renderer, turn, drag;

  function stopTurn(commit = false) {
    drag = null;
    if (!turn) return;
    const old = turn;
    turn = null;
    cancelAnimationFrame(old.frame);
    renderer.canvas.remove();
    stage.classList.remove("p5book-turning");
    if (commit) {
      current = old.index;
      renderFlipbook(old.image);
    } else {
      const select = stage.querySelector("#p5book-page-select");
      if (select) select.value = current;
    }
  }

  function updateFlip() {
    stopTurn();
    if (!flipBox.checked) renderer?.release();
    if (flipBox.checked && mode === "flipbook" && !renderer) {
      renderer = createPageTurn();
      if (!renderer) {
        flipBox.checked = false;
        flipBox.disabled = true;
        flipBox.parentElement.title = "Page turns require WebGL";
      } else {
        renderer.canvas.addEventListener("webglcontextlost", () => {
          stopTurn();
          renderer = null;
          flipBox.checked = false;
          updateFlip();
        });
      }
    }
    stage.classList.toggle("p5book-flip-enabled", flipBox.checked);
  }

  if (flipBox) {
    flipBox.checked = book._flipAnimation && !reduced.matches;
    flipBox.addEventListener("change", updateFlip);
    reduced.addEventListener("change", () => {
      if (reduced.matches) {
        flipBox.checked = false;
        updateFlip();
      }
    });
    gutter?.addEventListener("change", () => stopTurn());
    window.addEventListener("resize", () => stopTurn());
    stage.addEventListener("scroll", () => {
      if (!turn?.draw) return;
      renderer.canvas.style.transform =
        `translate(${turn.left - stage.scrollLeft}px, ${turn.top - stage.scrollTop}px)`;
    });
  }

  // Only the two adjacent previews are decoded. Never wait for an animation
  // when jumping through the book or when a second key press overtakes it.
  function step(delta, pointer = null) {
    if (turn) stopTurn(turn.goal === 1);
    const index = current + delta;
    if (!viewItems[index]) return;
    if (!flipBox?.checked) {
      current = index;
      renderFlipbook();
      return;
    }
    const source = stage.querySelector(".p5book-flipbook img");
    const image = new Image();
    image.src = viewItems[index].src;
    const active = turn = { index, image, progress: 0, goal: pointer ? null : 1 };
    const corner = pointer?.corner ?? .85;
    Promise.all([source.decode(), image.decode()]).then(() => {
      if (turn !== active) return;
      const rect = source.getBoundingClientRect();
      // Use the same CSS limits as the viewer, including for wide covers.
      image.style.cssText = "position:fixed; top:0; left:0; visibility:hidden";
      source.closest(".p5book-flipbook").append(image);
      const { width, height } = image.getBoundingClientRect();
      image.remove();
      image.removeAttribute("style");
      const from = { image: source, rect, pair: isPair(current) };
      const to = { image, rect: { width, height, left: rect.left, top: rect.top }, pair: isPair(index) };
      const single = !from.pair && !to.pair;
      const reverse = single && delta < 0;
      const direction = (book._rtl ? -1 : 1) * (single ? 1 : delta);
      const draw = renderer.prepare(reverse ? to : from, reverse ? from : to,
        direction, single, corner, !!gutter?.checked);
      active.draw = value => draw(reverse ? 1 - value : value);
      active.left = stage.scrollLeft;
      active.top = stage.scrollTop;
      renderer.canvas.style.transform = "";
      stage.append(renderer.canvas);
      stage.classList.add("p5book-turning");
      active.draw(active.progress);
      if (active.goal !== null) settle(active.goal);
    }).catch(error => {
      if (turn !== active) return;
      console.warn("[p5.book] Skipping page animation", error);
      stopTurn(active.goal === 1);
    });
  }

  function settle(goal) {
    const active = turn;
    active.goal = goal;
    if (!active.draw) return;
    cancelAnimationFrame(active.frame);
    const start = active.progress;
    const duration = book._flipDuration * Math.sqrt(Math.abs(goal - start));
    const began = performance.now();
    function animate(now) {
      if (turn !== active) return;
      const t = duration ? Math.max(0, (now - began) / duration) : 1;
      if (t >= 1) return stopTurn(goal === 1);
      const eased = t * t * (3 - 2 * t);
      active.progress = start + (goal - start) * eased;
      active.draw(active.progress);
      active.frame = requestAnimationFrame(animate);
    }
    active.frame = requestAnimationFrame(animate);
  }

  stage.addEventListener("pointerdown", event => {
    if (!flipBox?.checked || mode !== "flipbook" || turn || !event.isPrimary ||
        event.button !== 0 || !event.target.matches(".p5book-flipbook img")) return;
    const rect = event.target.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    drag = {
      id: event.pointerId, x: event.clientX, width: rect.width,
      corner: Math.max(-1, Math.min(1, 2 * (event.clientY - rect.top) / rect.height - 1)),
      delta: (x > .5 ? 1 : -1) * (book._rtl ? -1 : 1),
      time: event.timeStamp,
    };
    stage.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  stage.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const distance = (drag.x - event.clientX) * (book._rtl ? -1 : 1);
    if (!turn) {
      if (Math.abs(distance) < 5) return;
      drag.delta = Math.sign(distance);
      step(drag.delta, drag);
      if (!turn) {
        drag = null;
        return;
      }
    }
    turn.progress = Math.min(1, Math.max(0, distance * drag.delta / drag.width));
    if (turn.draw && !turn.frame) {
      const active = turn;
      active.frame = requestAnimationFrame(() => {
        active.frame = null;
        active.draw(active.progress);
      });
    }
  });
  stage.addEventListener("pointerup", event => {
    if (drag?.id !== event.pointerId) return;
    const { delta, time } = drag;
    drag = null;
    if (!turn) {
      step(isPair(current) ? delta : current === 0 ? 1 : current === slots - 1 ? -1 : delta);
    } else {
      const swipe = event.timeStamp - time < 270 && turn.progress > .065;
      settle(swipe || turn.progress > .32 ? 1 : 0);
    }
  });
  stage.addEventListener("lostpointercapture", event => {
    if (drag?.id === event.pointerId) stopTurn();
  });

  const renderGrid = () => {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    const grid = document.createElement("div");
    grid.className = "p5book-grid";
    for (let i = 0; i < (rendering ? slots : viewItems.length); i++) {
      const card = document.createElement("button");
      card.className = "p5book-grid-item";
      card.type = "button";
      card.dataset.i = i;
      card.innerHTML = "<span></span>";
      grid.appendChild(card);
      updateCard(card, i);
    }
    grid.addEventListener("click", event => {
      const card = event.target.closest(".p5book-grid-item");
      if (!card || card.disabled) return;
      gridScroll = stage.scrollTop;
      current = Number(card.dataset.i);
      setMode("flipbook");
    });
    stage.replaceChildren(grid);
    stage.scrollTop = gridScroll;
  };

  function updateCard(card, i) {
    const item = viewItems[i];
    const pair = isPair(i);
    const label = pair ? `pp. ${2*i}–${2*i+1}` : String(i === slots - 1 ? pageCount : i + 1);
    card.disabled = !item;
    card.lastElementChild.textContent = item?.label ?? label;
    const w = pair ? 2 * (book.bleedWidth - book._bleed) : book.bleedWidth;
    if (rendering) card.style.setProperty("--page-ratio", w / book.bleedHeight);
    if (!item) return;
    const image = new Image();
    image.loading = "lazy";
    image.decoding = "async";
    image.alt = "";
    if (rendering) image.style.aspectRatio = "var(--page-ratio)";
    image.src = item.thumbnail || item.src;
    card.prepend(previewImage(image, i));
  }

  let animFrameId = null;
  const render3D = () => {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }

    // ── dimensions ────────────────────────────────────────────────────
    const trimHmm = book._trimH * (MM_PER_UNIT[book._unit] || 25.4);
    const trimWmm = book._trimW * (MM_PER_UNIT[book._unit] || 25.4);
    // page thickness per leaf (two-sided sheet), plus ~2 mm for cover boards
    const spineMM =
      book._spineThicknessMM ??
      Math.max(
        3,
        Math.ceil((book.totalPages || 1) / 2) * book._pageThickMM + 2,
      );
    const coverH = Math.min(
      window.innerHeight - 100,
      Math.max(
        300,
        Math.round(((window.innerWidth - 300) * trimHmm) / trimWmm),
      ),
    );
    const coverW = Math.round((coverH * trimWmm) / trimHmm);
    const spineW = Math.max(8, Math.round((coverH * spineMM) / trimHmm));

    // ── image sources ─────────────────────────────────────────────────
    const frontSrc = viewItems[0].src;
    const backSrc = viewItems[viewItems.length - 1].src;

    let spineSrc;
    if (book._spineGfx) {
      spineSrc = book._spineGfx.canvas.toDataURL("image/png");
    } else {
      const sc = document.createElement("canvas");
      sc.width = Math.max(60, spineW * 4);
      sc.height = coverH;
      const sctx = sc.getContext("2d");
      // gradient background
      const grad = sctx.createLinearGradient(0, 0, sc.width, 0);
      grad.addColorStop(0, "#1a1a1a");
      grad.addColorStop(1, "#333");
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, sc.width, sc.height);
      // centred vertical title
      const title = book._filename.replace(/\.pdf$/i, "");
      const fs = Math.min(14, Math.max(8, spineW * 0.45));
      sctx.save();
      sctx.translate(sc.width / 2, sc.height / 2);
      sctx.rotate(Math.PI / 2); // text bottom→top (Western spine convention)
      sctx.fillStyle = "#999";
      sctx.font = `${fs * 4}px monospace`;
      sctx.textAlign = "center";
      sctx.textBaseline = "middle";
      sctx.fillText(title, 0, 0);
      sctx.restore();
      spineSrc = sc.toDataURL();
    }

    // ── build faces ────────────────────────────────────────────────────
    // All faces positioned at left:0 top:0 inside .p5book-3d-book (coverW × coverH)
    // Front  : translateZ(+spineW/2)
    // Back   : rotateY(180deg) translateZ(+spineW/2)  — image scaleX(-1) to un-mirror
    // Spine  : translateX(-spineW/2) rotateY(-90deg)  — image scaleX(-1) to un-mirror
    // Inner  : translateX(coverW-spineW/2) rotateY(90deg)
    // Top    : translateY(-spineW/2) rotateX(-90deg)
    // Bottom : translateY(coverH-spineW/2) rotateX(90deg)
    const hw = spineW / 2;
    const [ecR, ecT, ecB] = book._3dColors.edge;

    // Generate page-edge texture on a canvas to avoid moiré from CSS sub-pixel gradients
    // axis:"x" = vertical stripes |||  (fore-edge, inner edge)
    // axis:"y" = horizontal stripes === (top/bottom edges — pages fan left-right)
    const _edgeCache = new Map();
    const _makePageEdge = (w, h, bgColor, axis = "x") => {
      const key = `${w}x${h}:${bgColor}:${axis}`;
      if (_edgeCache.has(key)) return _edgeCache.get(key);
      const px = Math.round(window.devicePixelRatio || 1);
      const tc = document.createElement("canvas");
      tc.width = w * px;
      tc.height = h * px;
      const tx = tc.getContext("2d");
      tx.fillStyle = bgColor;
      tx.fillRect(0, 0, tc.width, tc.height);
      const lineW = Math.max(1, px);
      const gap = Math.max(3, Math.round(4 * px));
      tx.fillStyle = "rgba(220,220,220,0.6)";
      if (axis === "y") {
        for (let y = 0; y < tc.height; y += lineW + gap) {
          tx.fillRect(0, y, tc.width, lineW);
        }
      } else {
        for (let x = 0; x < tc.width; x += lineW + gap) {
          tx.fillRect(x, 0, lineW, tc.height);
        }
      }
      const result = tc.toDataURL();
      _edgeCache.set(key, result);
      return result;
    };
    const pageEdgeH_top = _makePageEdge(coverW, spineW, ecT, "y");
    const pageEdgeH_bot = _makePageEdge(coverW, spineW, ecB, "y");
    const pageEdgeW = _makePageEdge(spineW, coverH, ecR, "x");

    stage.innerHTML = `
      <div class="p5book-3d-wrap" id="p5book-3d-wrap">
        <div style="display:flex;flex-direction:column;align-items:center;pointer-events:none;">
          <div class="p5book-3d-scene" id="p5book-3d-scene" style="pointer-events:auto;">
            <div class="p5book-3d-book" id="p5book-3d-book"
              style="width:${coverW}px;height:${coverH}px;">
              <!-- front cover -->
              <div class="p5book-3d-face" style="width:${coverW}px;height:${coverH}px;
                transform:translateZ(${hw}px);">
                <img src="${frontSrc}" draggable="false">
              </div>
              <!-- back cover -->
              <div class="p5book-3d-face" style="width:${coverW}px;height:${coverH}px;
                transform:rotateY(180deg) translateZ(${hw}px);">
                <img src="${backSrc}" draggable="false">
              </div>
              <!-- spine -->
              <div class="p5book-3d-face" style="width:${spineW}px;height:${coverH}px;
                transform:translateX(-${hw}px) rotateY(-90deg);">
                <img src="${spineSrc}" draggable="false">
              </div>
              <!-- inner edge (right side) — page stack texture -->
              <div class="p5book-3d-face p5book-3d-edge" style="width:${spineW}px;height:${coverH}px;
                transform:translateX(${coverW - hw}px) rotateY(90deg);">
                <img src="${pageEdgeW}" draggable="false">
              </div>
              <!-- top edge — page stack texture -->
              <div class="p5book-3d-face p5book-3d-edge" style="width:${coverW}px;height:${spineW}px;
                transform:translateY(-${hw}px) rotateX(-90deg);">
                <img src="${pageEdgeH_top}" class="p5book-3d-pages p5book-3d-top" draggable="false">
              </div>
              <!-- bottom edge — page stack texture -->
              <div class="p5book-3d-face p5book-3d-edge" style="width:${coverW}px;height:${spineW}px;
                transform:translateY(${coverH - hw}px) rotateX(90deg);">
                <img src="${pageEdgeH_bot}" class="p5book-3d-pages p5book-3d-bot" draggable="false">
              </div>
            </div>
          </div>
          <div class="p5book-3d-shadow" id="p5book-3d-shadow"
            style="width:${Math.round(coverW * 0.7)}px;"></div>
        </div>
        <div class="p5book-3d-info">
          <dl>
            <dt>trim</dt><dd>${trimWmm.toFixed(1)} × ${trimHmm.toFixed(1)} mm</dd>
            <dt></dt><dd>${book._trimW} × ${book._trimH} ${book._unit}</dd>
            <dt>bleed</dt><dd>${book._bleed > 0 ? `${book._bleed} ${book._unit}` : "none"}</dd>
            ${book._dpi ? `<dt>dpi</dt><dd>${book._dpi}</dd>` : ""}
            <dt>direction</dt><dd>${book._rtl ? "right → left" : "left → right"}</dd>
            <dt>pages</dt><dd>${book.totalPages || "?"}</dd>
            <dt>spine</dt><dd>${spineMM.toFixed(1)} mm (${book._pageThickMM.toFixed(3)} mm/leaf)</dd>
          </dl>
        </div>
        <div class="p5book-3d-ctrl" id="p5book-3d-ctrl">
          <div class="p5book-3d-ctrl-group">
            <div class="p5book-3d-ctrl-group-title">view</div>
            <div class="p5book-3d-ctrl-row">
              <label>size</label>
              <input type="range" id="p5b-size" min="30" max="150" value="73">
              <span class="p5b-val" id="p5b-size-val">73%</span>
            </div>
          </div>
          <div class="p5book-3d-ctrl-group">
            <div class="p5book-3d-ctrl-group-title">spin</div>
            <div class="p5book-3d-ctrl-row">
              <label>speed</label>
              <input type="range" id="p5b-speed" min="0" max="200" value="40">
              <span class="p5b-val" id="p5b-speed-val">40</span>
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>tilt</label>
              <input type="range" id="p5b-tilt" min="-45" max="45" value="-8">
              <span class="p5b-val" id="p5b-tilt-val">−8°</span>
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>direction</label>
              <div class="p5book-3d-dir">
                <button id="p5b-dir-cw" class="active">↻ CW</button>
                <button id="p5b-dir-ccw">↺ CCW</button>
              </div>
            </div>
          </div>
          <div class="p5book-3d-ctrl-group" id="p5b-colors-group"${book._3dHideColors ? ' style="display:none"' : ""}>
            <div class="p5book-3d-ctrl-group-title">colors</div>
            <div class="p5book-3d-ctrl-row">
              <label>background</label>
              <input type="color" id="p5b-bg" value="${book._3dColors.bg || "#e8e8e8"}">
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>fore-edge</label>
              <input type="color" id="p5b-edge-r" value="${book._3dColors.edge[0]}">
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>top edge</label>
              <input type="color" id="p5b-edge-t" value="${book._3dColors.edge[1]}">
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>bottom edge</label>
              <input type="color" id="p5b-edge-b" value="${book._3dColors.edge[2]}">
            </div>
          </div>
          <button id="p5b-exit" style="display:none;">back</button>
        </div>
      </div>
    `;

    // ── animation loop ────────────────────────────────────────────────
    const bookEl = stage.querySelector("#p5book-3d-book");
    const sceneEl = stage.querySelector("#p5book-3d-scene");
    const wrapEl = stage.querySelector("#p5book-3d-wrap");
    const shadowEl = stage.querySelector("#p5book-3d-shadow");
    let rotY = -25,
      rotX = -8,
      spinSpeed = 40,
      sizeScale = 0.73,
      spinDir = 1;
    let autoSpin = true;

    const updateTransform = () => {
      bookEl.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      sceneEl.style.transform = `scale(${sizeScale})`;
      if (shadowEl) {
        const sinY = Math.sin((rotY * Math.PI) / 180);
        const cosX = Math.cos((rotX * Math.PI) / 180);
        const offsetX = Math.round(sinY * coverW * 0.08);
        shadowEl.style.transform = `translateX(${offsetX}px) scaleX(${Math.max(0.3, Math.abs(cosX)).toFixed(3)})`;
        shadowEl.style.opacity = (
          0.25 +
          Math.abs(Math.sin((rotX * Math.PI) / 180)) * 0.3
        ).toFixed(3);
      }
    };
    updateTransform();

    const tick = () => {
      if (autoSpin) {
        rotY += spinSpeed * 0.005 * spinDir;
        updateTransform();
      }
      animFrameId = requestAnimationFrame(tick);
    };
    animFrameId = requestAnimationFrame(tick);

    // ── drag ──────────────────────────────────────────────────────────
    let dragging = false,
      lastDX = 0,
      lastDY = 0,
      wasSpin = false;
    const sceneElDrag = sceneEl;
    sceneElDrag.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastDX = e.clientX;
      lastDY = e.clientY;
      wasSpin = autoSpin;
      autoSpin = false;
      sceneElDrag.setPointerCapture(e.pointerId);
    });
    sceneElDrag.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      rotY += (e.clientX - lastDX) * 0.5;
      rotX -= (e.clientY - lastDY) * 0.3;
      rotX = Math.max(-45, Math.min(45, rotX));
      lastDX = e.clientX;
      lastDY = e.clientY;
      updateTransform();
    });
    sceneElDrag.addEventListener("pointerup", () => {
      dragging = false;
      autoSpin = wasSpin;
    });

    // ── GUI ───────────────────────────────────────────────────────────
    const $size = stage.querySelector("#p5b-size");
    const $speed = stage.querySelector("#p5b-speed");
    const $tilt = stage.querySelector("#p5b-tilt");
    $size.addEventListener("input", (e) => {
      sizeScale = parseFloat(e.target.value) / 100;
      stage.querySelector("#p5b-size-val").textContent = e.target.value + "%";
      updateTransform();
    });
    $speed.addEventListener("input", (e) => {
      spinSpeed = parseFloat(e.target.value);
      autoSpin = spinSpeed > 0;
      stage.querySelector("#p5b-speed-val").textContent = e.target.value;
    });
    $tilt.addEventListener("input", (e) => {
      rotX = parseFloat(e.target.value);
      stage.querySelector("#p5b-tilt-val").textContent =
        (rotX >= 0 ? "+" : "") + rotX + "°";
      updateTransform();
    });
    const btnCW = stage.querySelector("#p5b-dir-cw");
    const btnCCW = stage.querySelector("#p5b-dir-ccw");
    btnCW.addEventListener("click", () => {
      spinDir = 1;
      btnCW.classList.add("active");
      btnCCW.classList.remove("active");
    });
    btnCCW.addEventListener("click", () => {
      spinDir = -1;
      btnCCW.classList.add("active");
      btnCW.classList.remove("active");
    });
    // Apply initial bg from book settings
    wrapEl.style.background = book._3dColors.bg || "transparent";

    stage.querySelector("#p5b-bg").addEventListener("input", (e) => {
      wrapEl.style.background = e.target.value;
    });
    const _regenEdges = () => {
      const cr = stage.querySelector("#p5b-edge-r")?.value || ecR;
      const ct = stage.querySelector("#p5b-edge-t")?.value || ecT;
      const cb = stage.querySelector("#p5b-edge-b")?.value || ecB;
      // clear cache entries for these dimensions so new colours generate fresh textures
      _edgeCache.delete(`${coverW}x${spineW}:${ct}:y`);
      _edgeCache.delete(`${coverW}x${spineW}:${cb}:y`);
      _edgeCache.delete(`${spineW}x${coverH}:${cr}:x`);
      const newTop = _makePageEdge(coverW, spineW, ct, "y");
      const newBot = _makePageEdge(coverW, spineW, cb, "y");
      const newSide = _makePageEdge(spineW, coverH, cr, "x");
      stage
        .querySelectorAll(".p5book-3d-top")
        .forEach((img) => (img.src = newTop));
      stage
        .querySelectorAll(".p5book-3d-bot")
        .forEach((img) => (img.src = newBot));
      const innerImg = stage.querySelector(
        ".p5book-3d-edge img:not(.p5book-3d-pages)",
      );
      if (innerImg) innerImg.src = newSide;
    };
    stage.querySelector("#p5b-edge-r")?.addEventListener("input", _regenEdges);
    stage.querySelector("#p5b-edge-t")?.addEventListener("input", _regenEdges);
    stage.querySelector("#p5b-edge-b")?.addEventListener("input", _regenEdges);

    // ── URL hash: encode/restore view state ───────────────────────────
    const _writeHash = () => {
      try {
        const d = {
          mode,
          current,
          rotY: Math.round(rotY * 10) / 10,
          rotX,
          sizeScale,
          spinSpeed,
        };
        history.replaceState(null, "", "#p5book=" + btoa(JSON.stringify(d)));
      } catch (_) {}
    };
    const _readHash = () => {
      try {
        const raw = location.hash.replace(/^#p5book=/, "");
        if (!raw) return;
        const d = JSON.parse(atob(raw));
        if (typeof d.rotY === "number") rotY = d.rotY;
        if (typeof d.rotX === "number") {
          rotX = d.rotX;
          $tilt.value = rotX;
          stage.querySelector("#p5b-tilt-val").textContent =
            (rotX >= 0 ? "+" : "") + rotX + "°";
        }
        if (typeof d.sizeScale === "number") {
          sizeScale = d.sizeScale;
          $size.value = Math.round(sizeScale * 100);
          stage.querySelector("#p5b-size-val").textContent = `${$size.value}%`;
        }
        if (typeof d.spinSpeed === "number") {
          spinSpeed = d.spinSpeed;
          autoSpin = spinSpeed > 0;
          $speed.value = spinSpeed;
          stage.querySelector("#p5b-speed-val").textContent = spinSpeed;
        }
        updateTransform();
      } catch (_) {}
    };
    _readHash();
    // write hash on control changes
    [$size, $speed, $tilt].forEach((el) =>
      el.addEventListener("change", _writeHash),
    );
    [btnCW, btnCCW].forEach((btn) => btn.addEventListener("click", _writeHash));
    // throttled hash update during animation
    [$size, $speed, $tilt].forEach((el) =>
      el.addEventListener("change", _writeHash),
    );
    [btnCW, btnCCW].forEach((btn) => btn.addEventListener("click", _writeHash));
    stage
      .querySelector("#p5b-exit")
      .addEventListener("click", () => setMode("flipbook"));
  };

  const toolbar = viewer.querySelector(".p5book-toolbar");
  const setMode = (newMode) => {
    stopTurn();
    mode = newMode;
    if (flipBox) {
      flipBox.parentElement.hidden = mode !== "flipbook";
      if (mode === "flipbook") updateFlip();
      else renderer?.release();
    }
    if (gutter) gutter.parentElement.hidden = mode === "3d";
    const modeSel = viewer.querySelector("#p5book-mode-sel");
    if (modeSel) modeSel.value = mode;
    if (mode === "flipbook") renderFlipbook();
    else if (mode === "grid") renderGrid();
    else render3D();
  };

  viewer
    .querySelector("#p5book-mode-sel")
    .addEventListener("change", (e) => setMode(e.target.value));

  if (book._bleed > 0) {
    const chk = viewer.querySelector("#p5book-chk-bleed");
    chk.addEventListener("change", () => {
      stopTurn();
      showBleed = chk.checked;
      viewItems = book._buildViewItems(showBleed);
      if (current >= viewItems.length) current = 0;
      if (mode === "flipbook") renderFlipbook();
      else if (mode === "grid") renderGrid();
      else render3D();
    });
  }

  const download = viewer.querySelector("#p5book-btn-download");
  download.addEventListener("click", async () => {
    const sel = viewer.querySelector("#p5book-dl-sel");
    const val = sel?.value;
    if (val === "pdf-all" || val === "pdf-no-cover") {
      download.disabled = true;
      download.textContent = "preparing PDF…";
      book._onExportProgress = (n, total) => { download.textContent = `PDF ${n}/${total}`; };
      try {
        await (val === "pdf-all" ? book.saveAllPages() : book.saveNoCover());
      } finally {
        book._onExportProgress = null;
        download.disabled = false;
        download.textContent = "download";
      }
    }
    else if (val === "cover-wrap") book.saveCover();
    else if (val === "saddle") book.saveSaddleStitch();
    else if (val === "frames-png") book.exportFrames("png");
    else if (val === "frames-jpg") book.exportFrames("jpeg");
    else book.saveAllPages();
  });

  const printButton = viewer.querySelector("#p5book-btn-print");
  printButton.addEventListener("click", async () => {
    try {
      const sel = viewer.querySelector("#p5book-dl-sel");
      const dlType = sel?.value || "pdf-all";
      if (dlType === "pdf-all" && !book._exportSpread && book._printPages.some(Boolean)) {
        if (document.getElementById("p5book-paper")) return;
        printButton.disabled = true;
        try {
          await printBook(book, MM_PER_UNIT[book._unit], (n, total) => {
            printButton.textContent = `preparing PDF ${n}/${total}`;
          });
        } finally {
          printButton.textContent = "print";
          printButton.disabled = false;
        }
        return;
      }
      let pdf;
      if (dlType === "pdf-all") {
        pdf = book._buildAllPagesPDF();
      } else if (dlType === "pdf-no-cover") {
        pdf = book._buildNoCoverPDF();
      } else if (dlType === "cover-wrap") {
        pdf = book._buildCoverPDF();
      } else if (dlType === "saddle") {
        pdf = book._buildSaddleStitchPDF();
      } else {
        pdf = book._buildAllPagesPDF();
      }

      const baseName = (book._filename || "p5-book.pdf").replace(/\.pdf$/i, "");
      const fallbackName =
        dlType === "pdf-no-cover"
          ? `${baseName}-no-cover.pdf`
          : dlType === "cover-wrap"
            ? `${baseName}-cover.pdf`
            : dlType === "saddle"
              ? `${baseName}-saddle-stitch.pdf`
              : `${baseName}.pdf`;
      const blockedPrintMsg =
        "[p5.book] Your browser couldn't open the print dialog here.\n\n" +
        "This can happen in sandboxed/embedded previews.\n\n" +
        "Try this:\n" +
        "1) Click Download -> PDF\n" +
        "2) Open the downloaded file\n" +
        "3) Print from your PDF viewer\n\n" +
        "If you want the print button to open the dialog directly, run your sketch locally (localhost).";

      const blob = pdf.output("blob");
      const url = URL.createObjectURL(blob);

      // Print via an invisible iframe to avoid popup/ad-block issues
      // with blob URLs in some browsers (for example Arc Shields).
      const frame = document.createElement("iframe");
      frame.style.position = "fixed";
      frame.style.width = "0";
      frame.style.height = "0";
      frame.style.border = "0";
      frame.style.opacity = "0";
      frame.setAttribute("aria-hidden", "true");
      frame.src = url;
      document.body.appendChild(frame);

      let done = false;
      let loadTimeout = 0;

      const cleanup = () => {
        if (done) return;
        done = true;
        if (loadTimeout) window.clearTimeout(loadTimeout);
        try {
          frame.remove();
        } finally {
          URL.revokeObjectURL(url);
        }
      };

      const fallbackToDownload = () => {
        if (done) return;
        cleanup();
        let downloaded = false;
        try {
          pdf.save(fallbackName);
          downloaded = true;
        } catch {
          // ignore
        }
        alert(
          downloaded
            ? `${blockedPrintMsg} Downloaded the PDF instead.`
            : blockedPrintMsg,
        );
      };

      frame.addEventListener(
        "error",
        () => {
          fallbackToDownload();
        },
        { once: true },
      );

      loadTimeout = window.setTimeout(() => {
        fallbackToDownload();
      }, 4000);

      frame.addEventListener(
        "load",
        () => {
          if (done) return;
          if (loadTimeout) {
            window.clearTimeout(loadTimeout);
            loadTimeout = 0;
          }
          const targetWindow = frame.contentWindow;
          if (!targetWindow) {
            fallbackToDownload();
            return;
          }

          let afterPrintFired = false;
          try {
            targetWindow.addEventListener(
              "afterprint",
              () => {
                afterPrintFired = true;
                cleanup();
              },
              { once: true },
            );
          } catch {
            // Some PDF viewers don't support afterprint.
          }

          window.setTimeout(() => {
            if (done) return;
            try {
              targetWindow.focus();
              targetWindow.print();
            } catch {
              fallbackToDownload();
              return;
            }

            // Safari sometimes renders the iframe PDF slowly and may never fire
            // afterprint; keep the URL alive long enough, then clean up.
            window.setTimeout(() => {
              if (!afterPrintFired) cleanup();
            }, 30000);
          }, 350);
        },
        { once: true },
      );
    } catch (e) {
      alert(e.message);
    }
  });

  // ── keyboard shortcuts ────────────────────────────────────────────
  const shortcutsDlg = viewer.querySelector("#p5book-shortcuts-dialog");
  viewer.querySelector("#p5book-btn-help").addEventListener("click", () => {
    if (shortcutsDlg) shortcutsDlg.showModal?.();
  });

  document.addEventListener("keydown", (e) => {
    // Ignore key events when focus is in an input/select/textarea
    if (
      (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)
        && document.activeElement.type !== "checkbox") || shortcutsDlg.open
    )
      return;
    if (e.key === "?" || e.key === "/") {
      if (shortcutsDlg) shortcutsDlg.showModal?.();
      return;
    }
    if (mode !== "flipbook") return;
    const prevKey = book._rtl ? "ArrowRight" : "ArrowLeft";
    const nextKey = book._rtl ? "ArrowLeft" : "ArrowRight";
    if (e.key === prevKey || e.key === nextKey) {
      e.preventDefault();
      step(e.key === prevKey ? -1 : 1);
    } else if ((e.key === "[" || e.key === "]") && viewItems.length) {
      stopTurn();
      current = e.key === "[" ? 0 : viewItems.length - 1;
      renderFlipbook();
    }
  });

  if (rendering) {
    let browsing = false;
    const interacted = () => { browsing = true; };
    viewer.addEventListener("click", interacted, { once: true });
    viewer.addEventListener("change", interacted, { once: true });
    const status = document.createElement("span");
    status.className = "p5book-render-status";
    toolbar.querySelector("b").after(status);
    const flip = toolbar.querySelector('option[value="flipbook"]');
    const locked = toolbar.querySelectorAll('#p5book-btn-download, #p5book-btn-print, #p5book-dl-sel, #p5book-chk-bleed, option[value="3d"]');
    locked.forEach(el => el.disabled = true);
    flip.disabled = true;
    book._refreshGrid = () => {
      const n = book._pagesProcessed;
      status.textContent = `${n} / ${book.totalPages} pages`;
      const index = n - 1;
      if (spreads && index % 2 === 1 && n < book.totalPages) return;
      const pair = spreads && index > 0 && n < book.totalPages;
      const i = viewItems.length;
      let item;
      if (pair) {
        const [left, right] = book._rtl ? [index, index-1] : [index-1, index];
        const sheet = book._makeSpreadCanvas(book._rawCanvases[left], book._rawCanvases[right]);
        item = { src: sheet.toDataURL(book._imageType === "png" ? "image/png" : "image/jpeg", book._jpegQuality),
          label: `pp. ${index}–${n}` };
        sheet.width = sheet.height = 0;
      } else {
        item = { src: book._pageImages[index], thumbnail: book._thumbnails[index],
          label: spreads ? (index ? "back cover" : "cover") : String(n) };
      }
      viewItems.push(item);
      flip.disabled = false;
      if (mode === "grid") updateCard(stage.firstElementChild.children[i], i);
      else if (i === 0) renderFlipbook();
      else {
        viewer.querySelector("#p5book-page-select").add(new Option(item.label, i));
        viewer.querySelector("#p5book-next").disabled = current === i;
      }
      if (n === book.totalPages) {
        rendering = false;
        locked.forEach(el => el.disabled = false);
        book._refreshGrid = null;
        viewer.removeEventListener("click", interacted);
        viewer.removeEventListener("change", interacted);
        if (book._viewerMode === "3d" && !browsing && current === 0) setMode("3d");
      }
    };
    status.textContent = `0 / ${book.totalPages} pages`;
  }
  setMode(rendering && book._viewerMode === "3d" ? "flipbook" : book._viewerMode || "flipbook");
}
