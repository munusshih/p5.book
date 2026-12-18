// Desktop-only test bridge: ask Chromium which face it actually used, then
// supply that exact font to PDFKit. This does not model browser file access.
import * as fontkit from 'fontkit';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
export async function createFontResolver(page, webFonts) {
  const catalog = new Map(), webByFamily = new Map();
  for (const entry of webFonts) {
    if (!entry.base64) continue;
    const bytes = Buffer.from(entry.base64, 'base64'), font = fontkit.create(bytes);
    catalog.set(font.postscriptName, { bytes, face: font.postscriptName, source: 'loaded-web-font', collection: false, font });
    webByFamily.set(entry.family, catalog.get(font.postscriptName));
  }
  const roots = ['/System/Library/Fonts', '/System/Library/Fonts/Supplemental'];
  const assets = '/System/Library/AssetsV2/com_apple_MobileAsset_Font8';
  for (const entry of await readdir(assets, { withFileTypes: true }).catch(() => [])) {
    if (entry.isDirectory() && entry.name.endsWith('.asset')) roots.push(resolve(assets, entry.name, 'AssetData'));
  }
  const candidates = [];
  for (const root of roots) for (const name of await readdir(root).catch(() => [])) {
    if (/\.(ttf|otf|ttc)$/i.test(name)) candidates.push(resolve(root, name));
  }
  // Parsing names is lazy in fontkit, so only selected files need their glyphs.
  for (const path of candidates) {
    try {
      const bytes = await readFile(path), parsed = fontkit.create(bytes);
      for (const font of parsed.fonts || [parsed]) if (!catalog.has(font.postscriptName)) catalog.set(font.postscriptName, { path, face: font.postscriptName, source: 'host-system-font', collection: !!parsed.fonts, font });
    } catch { /* Unsupported host font formats are reported if actually used. */ }
  }
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const resolved = new Map();
  const selected = [];
  async function resolveCharacter(style, character) {
    const probe = [...character].every(c => c.codePointAt(0) < 128) ? 'Hamburgefontsiv 0123456789' : character;
    const key = JSON.stringify([style, probe]);
    if (resolved.has(key)) return resolved.get(key);
    const web = webByFamily.get(style.family.replace(/["']/g, '').split(',')[0].trim());
    if (web && [...character].every(c => /\s/.test(c) || web.font.hasGlyphForCodePoint(c.codePointAt(0)))) {
      let entry = selected.find(item => item.face === web.face);
      if (!entry) { entry = { ...web, alias: `OriginalFont${selected.length}` }; selected.push(entry); }
      resolved.set(key, entry.alias); return entry.alias;
    }
    await page.evaluate(({ style, probe }) => {
      let node = document.getElementById('font-resolution-probe');
      if (!node) { node = document.createElement('span'); node.id = 'font-resolution-probe'; document.body.appendChild(node); }
      Object.assign(node.style, { position: 'fixed', top: '-10000px', whiteSpace: 'pre', fontSize: '24px', fontFamily: style.family, fontWeight: style.weight, fontStyle: style.style });
      node.textContent = probe;
      node.getBoundingClientRect(); // Force layout before CDP asks for glyph fonts.
    }, { style, probe });
    const { root } = await cdp.send('DOM.getDocument');
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#font-resolution-probe' });
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    const actual = fonts.filter(font => font.glyphCount > 0).sort((a, b) => b.glyphCount - a.glyphCount)[0];
    if (!actual) throw new Error(`Chromium did not identify a font for ${JSON.stringify(character)}`);
    const font = catalog.get(actual.postScriptName);
    if (!font) throw new Error(`Exact font file unavailable: ${actual.postScriptName}`);
    let entry = selected.find(item => item.face === font.face);
    if (!entry) { entry = { ...font, alias: `OriginalFont${selected.length}` }; selected.push(entry); }
    resolved.set(key, entry.alias);
    return entry.alias;
  }
  async function resolveSVG(svg) {
    const requests = await page.evaluate(svg => {
      const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
      const requests = [];
      for (const text of doc.querySelectorAll('text')) {
        const style = { family: text.getAttribute('font-family'), weight: text.getAttribute('font-weight') || 'normal', style: text.getAttribute('font-style') || 'normal' };
        requests.push({ style, character: 'A' });
        for (const span of text.querySelectorAll('tspan')) requests.push({ style, character: span.textContent });
      }
      return requests;
    }, svg);
    const aliases = [];
    for (const request of requests) aliases.push(await resolveCharacter(request.style, request.character));
    return page.evaluate(({ svg, aliases }) => {
      const doc = new DOMParser().parseFromString(svg, 'image/svg+xml'); let i = 0;
      for (const text of doc.querySelectorAll('text')) {
        text.setAttribute('font-weight', 'normal'); text.setAttribute('font-style', 'normal');
        const spans = [...text.querySelectorAll('tspan')];
        text.setAttribute('font-family', aliases[i++]);
        for (const span of spans) { span.setAttribute('font-family', aliases[i++]); }
      }
      return new XMLSerializer().serializeToString(doc.documentElement);
    }, { svg, aliases });
  }
  return { resolveSVG, selected };
}
