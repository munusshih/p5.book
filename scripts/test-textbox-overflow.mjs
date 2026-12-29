import { chromium } from 'playwright';
import assert from 'node:assert/strict';

// Regression test for munusshih/p5.book#27:
// textBox() overflow must keep the author's text, so soft wraps from a narrow
// box can recompose when the overflow flows into a wider box, while explicit
// paragraph breaks stay.

const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(new URL('../scripts/test-textbox-overflow.html', import.meta.url).href);

const results = await page.evaluate(() => new Promise((resolve, reject) => {
  new p5(p => {
    let book;
    p.setup = () => {
      try {
        p.createCanvas(500, 500);
        book = p.createBook(5, 8);
      } catch (e) { reject(e); }
    };
    p.draw = () => {
      try {
        p.textSize(20);
        p.textLeading(24);
        const drawn = [];
        const orig = p.text.bind(p);
        p.text = (s, x, y) => { drawn.push(s); return orig(s, x, y); };
        const call = (s, w, h, cols = 1) => {
          book.columnNum(cols, 16);
          drawn.length = 0;
          const rest = book.textBox(s, 0, 0, w, h);
          return { drawn: drawn.slice(), rest };
        };
        const story = 'first second third fourth fifth sixth seventh';
        const out = {};
        const narrow = call(story, 78, 24);
        out.issue = { first: narrow, second: call(narrow.rest, 480, 24) };
        const same1 = call(story, 120, 48);
        out.sameWidth = { first: same1, second: call(same1.rest, 120, 48) };
        const wide = call(story, 480, 24);
        out.wideToNarrow = { first: wide, second: call(story, 78, 400) };
        const paras = 'alpha beta gamma delta\n\nsecond paragraph here\nthird';
        const p1 = call(paras, 110, 24);
        out.paragraphs = { first: p1, restSame: call(p1.rest, 110, 400), restWide: call(p1.rest, 480, 400) };
        const cjk = '日本語のテキストです まぜ english words 漢字';
        const k1 = call(cjk, 80, 24);
        out.cjk = { first: k1, restWide: call(k1.rest, 480, 400) };
        const two = call(story, 200, 24, 2);
        out.twoColumns = { first: two, restWide: call(two.rest, 480, 200) };
        const lt = call('supercalifragilisticexpialidocious tiny', 60, 24);
        out.longToken = { first: lt, rest: call(lt.rest, 60, 24) };
        out.empty = call('', 100, 100);
        // Flow the whole story through boxes of changing width and collect text.
        book.columnNum(1);
        resolve(out);
      } catch (e) { reject(e); }
      p.noLoop();
    };
  });
}));

assert.deepEqual(errors, []);
// Issue reproduction: narrow box, then wide box.
assert.equal(results.issue.first.drawn.join('|'), 'first');
assert.equal(results.issue.first.rest, 'second third fourth fifth sixth seventh');
assert.equal(results.issue.second.drawn.join('|'), 'second third fourth fifth sixth seventh');
assert.equal(results.issue.second.rest, '');
// Unchanged width: same lines as before, and the chain ends.
assert.deepEqual(results.sameWidth.first.drawn, ['first second', 'third fourth']);
assert.deepEqual(results.sameWidth.second.drawn, ['fifth sixth', 'seventh']);
assert.equal(results.sameWidth.second.rest, '');
// Wide to narrow recomposes.
assert.deepEqual(results.wideToNarrow.first.drawn, [storyLine()]);
assert.equal(results.wideToNarrow.second.drawn[0], 'first');
assert.equal(results.wideToNarrow.second.drawn.join(' '), 'first second third fourth fifth sixth seventh');
// Paragraph breaks and blank paragraphs survive.
assert.equal(results.paragraphs.first.rest, 'gamma delta\n\nsecond paragraph here\nthird');
assert.deepEqual(results.paragraphs.restWide.drawn, ['gamma delta', '', 'second paragraph here', 'third']);
assert.deepEqual(results.paragraphs.restSame.drawn, ['gamma', 'delta', '', 'second', 'paragraph', 'here', 'third']);
// Mixed CJK and English.
assert.equal(results.cjk.restWide.drawn.join(''), 'テキストです まぜ english words 漢字');
// Two columns.
assert.equal(results.twoColumns.restWide.drawn.join('|'), 'third fourth fifth sixth seventh');
// A token wider than the column still makes progress.
assert.deepEqual(results.longToken.first.drawn, ['supercalifragilisticexpialidocious']);
assert.equal(results.longToken.first.rest, 'tiny');
assert.deepEqual(results.longToken.rest.drawn, ['tiny']);
assert.equal(results.longToken.rest.rest, '');
// Empty input.
assert.equal(results.empty.rest, '');

function storyLine() { return 'first second third fourth fifth sixth seventh'; }

console.log('textBox overflow regression checks passed');
await browser.close();
