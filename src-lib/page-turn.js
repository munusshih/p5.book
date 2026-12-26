// A reusable two-texture WebGL renderer. The flat pages and moving sheet
// share one mesh. Coordinates run from the binding (u=0) to the edge (u=1).
const vertex = `
  attribute vec2 uv;
  uniform vec2 scale, origin;
  uniform float time, side, direction, corner, single;
  varying vec2 page;
  varying float light, shine, shadow, height;

  const float PI = 3.14159265;
  void main() {
    page = uv;
    float u = uv.x, v = uv.y - .5;
    float lift = sin(PI * time);
    float skew = corner * v * lift;
    float angle = PI * time + .72 * skew;
    // At takeoff and landing, neither tangent may point below the book.
    float bend = min(.91 * lift, .98 * min(angle, PI - angle));
    float tangent = angle + (2. * u - 1.) * bend;
    float x = side * u, y = v, z = 0.;
    float radius = .135 * lift;
    float fold = (1. - time) * (1. - .42 * lift) + .16 * skew;
    shadow = 0.;
    light = 1.;
    shine = 0.;

    if (side == 0.) {
      if (single > .5) {
        // Roll a single sheet around a cylinder travelling toward the spine.
        float d = max(0., u - fold);
        tangent = min(PI, d / max(.0001, radius));
        x = u - d + radius * sin(tangent) - max(0., d - PI * radius);
        z = radius * (1. - cos(tangent));
        y += .038 * corner * lift * (x - u);
      } else {
        // Integrate the tangent over the sheet so the paper keeps its length.
        // The grabbed corner leads the other edge while the spine stays fixed.
        float arc = u * bend;
        float chord = arc < .0001 ? u : u * sin(arc) / arc;
        x = chord * cos(angle - bend + arc);
        z = chord * sin(angle - bend + arc);
        y -= corner * .019 * u * u * lift;
      }
      float normal = abs(cos(tangent));
      light = 1. - .36 * (1. - normal) - .09 * z;
      shine = lift * (.025 + .15 * pow(max(0., 1. - abs(normal - .74)), 9.));
    } else if (single > .5) {
      float distance = max(0., u - fold - radius);
      shadow = .48 * lift * exp(-distance / (.012 + .075 * lift));
    } else {
      // Project the free edge onto the book. Its penumbra widens with height.
      float reach = bend < .0001 ? 1. : sin(bend) / bend;
      float tip = reach * (cos(angle) + .42 * direction * sin(angle));
      float blur = .018 + .16 * lift;
      float projected = 1. - smoothstep(side * tip - blur, side * tip + blur, u);
      float contact = abs(side * u - reach * cos(angle));
      shadow = lift * (.27 * projected + .31 * exp(-u * 6.) +
                       .39 * exp(-contact / (.025 + .09 * lift)));
    }

    height = z;
    float perspective = 1. / (1. - z * .08);
    gl_Position = vec4(origin + vec2(direction * x, -y) * scale * perspective,
                       -.85 * z, 1.);
  }`;

const fragment = `
  precision highp float;
  uniform sampler2D source, target;
  uniform float side, direction, frontPair, backPair, single, gutter, time;
  varying vec2 page;
  varying float light, shine, shadow, height;

  float column(float signX, float pair) {
    return .5 + signX * mix(page.x - .5, page.x * .5, pair);
  }
  void main() {
    bool moving = side == 0.;
    bool reverse = moving && !gl_FrontFacing;
    bool next = reverse || side > 0.;
    float face = moving ? (reverse ? -direction : direction) : side * direction;
    float pair = next ? backPair : frontPair;
    vec2 tex = vec2(column(face, pair), page.y);
    vec3 ink = next ? texture2D(target, tex).rgb : texture2D(source, tex).rgb;
    if (single > .5 && reverse) {
      // A single-page preview has no paired verso. Let a little ink show through.
      ink = mix(vec3(.985,.98,.965), texture2D(source, vec2(column(direction, 0.), page.y)).rgb, .09);
    }
    float binding = gutter * (moving ? pair : mix(frontPair, backPair, time));
    float d = page.x;
    float shade = binding * .63 * exp(-d * 58.);
    float glint = binding * .11 * max(0., 1. - abs(d - .056) * 16.);
    vec3 paper = ink * (1. - shadow) * light + shine * (1. - ink);
    paper = mix(paper, vec3(1.), glint) * (1. - shade);
    if (moving) {
      float rim = 1. - smoothstep(.0, .003, min(1. - d, min(page.y, 1. - page.y)));
      paper = mix(paper, vec3(.94), rim * min(1., height * 3.) * .72);
    }
    gl_FragColor = vec4(paper, 1.);
  }`;

export function createPageTurn() {
  const canvas = document.createElement("canvas");
  canvas.className = "p5book-turn";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { antialias: true, depth: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("[p5.book] Page turn unavailable", gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program).map(s => gl.getShaderInfoLog(s)));
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const loc = {};
  for (const key of ["scale", "origin", "side", "time", "direction", "corner", "single",
    "frontPair", "backPair", "gutter", "source", "target"]) {
    loc[key] = gl.getUniformLocation(program, key);
  }

  const vertices = [], indices = [];
  const columns = 80, rows = 16;
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= columns; x++) {
      vertices.push(x / columns, y / rows);
      if (x && y) {
        const i = y * (columns + 1) + x;
        indices.push(i-columns-2, i-columns-1, i-1, i-1, i-columns-1, i);
      }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  const uv = gl.getAttribLocation(program, "uv");
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  const textures = [0, 1].map(unit => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const parameter of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, parameter, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return { unit };
  });
  const maxSize = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  function upload(slot, image, displayWidth, density) {
    const ratio = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight),
      density * displayWidth / image.naturalWidth);
    const width = Math.max(1, Math.round(image.naturalWidth * ratio));
    if (slot.src === image.src && slot.width === width) return;
    let pixels = image;
    if (ratio < 1) {
      pixels = document.createElement("canvas");
      pixels.width = width;
      pixels.height = Math.max(1, Math.round(image.naturalHeight * ratio));
      pixels.getContext("2d").drawImage(image, 0, 0, width, pixels.height);
    }
    gl.activeTexture(gl.TEXTURE0 + slot.unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    slot.src = image.src;
    slot.width = width;
    if (pixels !== image) pixels.width = pixels.height = 0;
  }

  function prepare(from, to, direction, single, corner, gutter) {
    if (gl.isContextLost()) throw new Error("WebGL context lost");
    const a = from.rect, b = to.rect;
    const w = Math.ceil(Math.max(a.width, b.width) * 1.12);
    const h = Math.ceil(Math.max(a.height, b.height) * 1.16);
    const density = Math.min(devicePixelRatio, 2, Math.sqrt(1500000 / (w * h)));
    const width = Math.round(w * density), height = Math.round(h * density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    Object.assign(canvas.style, {
      left: a.left + (a.width - w) / 2 + "px", top: a.top + (a.height - h) / 2 + "px",
      width: w + "px", height: h + "px",
    });
    if (textures[1].src === from.image.src || textures[0].src === to.image.src) textures.reverse();
    const start = a.width / (from.pair ? 2 : 1);
    const end = b.width / (to.pair ? 2 : 1);
    const maxLeaf = Math.max(start, end);
    upload(textures[0], from.image, maxLeaf * (from.pair ? 2 : 1), density);
    upload(textures[1], to.image, maxLeaf * (to.pair ? 2 : 1), density);
    gl.uniform1i(loc.source, textures[0].unit);
    gl.uniform1i(loc.target, textures[1].unit);
    gl.uniform1f(loc.single, +single);
    gl.uniform1f(loc.frontPair, +from.pair);
    gl.uniform1f(loc.backPair, +to.pair);
    gl.uniform1f(loc.direction, direction);
    gl.uniform1f(loc.corner, corner);
    gl.uniform1f(loc.gutter, +gutter);
    gl.frontFace(direction > 0 ? gl.CW : gl.CCW);
    const draw = side => {
      gl.uniform1f(loc.side, side);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };
    if (single) {
      // The other side of the binding lies outside a single-page viewport.
      const margin = Math.round((w - start) * density / 2);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(direction > 0 ? margin : 0, 0, width - margin, height);
    }
    return time => {
      // On narrow displays, zoom out before the cover crosses the binding.
      const zoom = time + (to.pair - from.pair) * .30 * Math.sin(Math.PI * time);
      const leaf = start + (end - start) * zoom;
      const spine = single ? -leaf : (to.pair ? 0 : end * zoom) - (from.pair ? 0 : start * (1-zoom));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(loc.time, time);
      gl.uniform2f(loc.origin, direction * spine / w, 0);
      gl.uniform2f(loc.scale, 2 * leaf / w, 2 * (a.height + (b.height - a.height) * zoom) / h);
      if (from.pair) draw(-1);
      if (to.pair || single) draw(1);
      draw(0);
    };
  }
  function release() {
    canvas.width = canvas.height = 1;
    for (const slot of textures) {
      gl.activeTexture(gl.TEXTURE0 + slot.unit);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      slot.src = null;
    }
  }
  return { canvas, prepare, release };
}
