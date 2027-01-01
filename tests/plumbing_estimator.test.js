/* ==========================================================================
   Unit & Integration Tests — Plumbing & Drainage Estimator
   File under test: meptech-plumbing-estimator.html
   Run: node tests/plumbing_estimator.test.js
   ========================================================================== */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const htmlPath = path.join(__dirname, '..', 'meptech-plumbing-estimator.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)];
assert.strictEqual(scripts.length, 2, 'Expected 2 inline <script> blocks (SW + estimator)');

// Validate syntax of all inline scripts
scripts.forEach((m, i) => new vm.Script(m[1], { filename: 'inline-' + i }));

// Build minimal DOM harness matching meptech-plumbing-estimator.html
const els = new Map();
const makeInput = () => ({ value: '' });
const makeEl = (id) => ({
  id,
  value: id === 'g' ? '18' : (id === 'e' || id === 'c' ? '0' : ''),
  checked: false,
  hidden: false,
  textContent: '',
  innerHTML: '',
  onchange: null,
  insertRow: () => {
    const cells = Array.from({ length: 9 }, () => ({ textContent: '' }));
    const inputs = [makeInput(), makeInput()];
    const row = {
      hidden: false,
      cells,
      _html: '',
      get innerHTML() { return this._html; },
      set innerHTML(v) { this._html = v; },
      querySelectorAll: () => inputs
    };
    els.get('tb').rows.push(row);
    return row;
  },
  rows: []
});

const captured = {};
const ctx = {
  console, Math, Number, String, Date, Object, Array, JSON,
  location: { protocol: 'http:' },
  navigator: {},
  document: {
    getElementById: (id) => {
      if (!els.has(id)) els.set(id, makeEl(id));
      return els.get(id);
    },
    addEventListener: () => {}
  },
  ExportUtils: {
    exportExcel: (spec) => { captured.excel = spec; return true; },
    exportPDF: (spec) => { captured.pdf = spec; return true; },
    exportWord: (spec) => { captured.word = spec; return true; }
  }
};
ctx.window = ctx;
// Make top-level `const D`, `qty`, `amt`, `calc`, `filter`, etc. accessible in script
vm.runInNewContext(scripts[1][1] + '\nthis.__api = { D, r2, qty, amt, calc, filter, resetEstimate, downloadExcel, downloadPDF, downloadWord, parseNonNeg };', ctx);
const api = ctx.__api;

let passed = 0;
let failed = 0;
function test(name, fn) {
  try {
    fn();
    console.log('  ✓ ' + name);
    passed++;
  } catch (err) {
    console.error('  ✗ ' + name + '\n    ' + err.message);
    failed++;
  }
}

console.log('=== Plumbing Estimator Unit Tests ===');

test('HTML has zero external CDN scripts and zero dark-mode overrides', () => {
  assert.ok(!/https?:\/\/cdnjs\.cloudflare\.com/i.test(html), 'Found CDN URL in HTML');
  assert.ok(!/prefers-color-scheme\s*:\s*dark/i.test(html), 'Found dark-mode media query in HTML');
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'pages', 'meptech-plumbing-estimator.css'), 'utf8');
  assert.ok(!/prefers-color-scheme\s*:\s*dark/i.test(css), 'Found dark-mode media query in CSS');
});

test('SOR dataset D has 135 valid unique items (90 Ch.23, 45 Ch.24)', () => {
  assert.strictEqual(api.D.length, 135);
  const codes = new Set();
  let ch23 = 0, ch24 = 0, rmt = 0, each = 0;
  for (const item of api.D) {
    assert.ok(!codes.has(item.c), 'Duplicate code: ' + item.c);
    codes.add(item.c);
    assert.ok(typeof item.r === 'number' && Number.isFinite(item.r) && item.r > 0, 'Bad rate for ' + item.c);
    if (item.c.startsWith('23')) ch23++;
    if (item.c.startsWith('24')) ch24++;
    if (item.u === 'Rmt') rmt++;
    else if (item.u === 'Each') each++;
    else throw new Error('Unexpected unit: ' + item.u);
  }
  assert.strictEqual(ch23, 90);
  assert.strictEqual(ch24, 45);
  assert.strictEqual(rmt, 51);
  assert.strictEqual(each, 84);
});

test('qty() handles Rmt blank/zero rules and Each ignores length', () => {
  assert.strictEqual(api.qty({ u: 'Rmt', nos: '', len: '' }), 0);
  assert.strictEqual(api.qty({ u: 'Rmt', nos: 3, len: '' }), 3);
  assert.strictEqual(api.qty({ u: 'Rmt', nos: '', len: 4.5 }), 4.5);
  assert.strictEqual(api.qty({ u: 'Rmt', nos: 0, len: 5 }), 0);
  assert.strictEqual(api.qty({ u: 'Rmt', nos: 2.5, len: 3.2 }), 8);
  assert.strictEqual(api.qty({ u: 'Each', nos: 4, len: 99 }), 4);
  assert.strictEqual(api.qty({ u: 'Each', nos: '', len: 10 }), 0);
});

test('parseNonNeg rejects negatives and non-finite inputs', () => {
  assert.strictEqual(api.parseNonNeg(''), '');
  assert.strictEqual(api.parseNonNeg('-5'), 0);
  assert.strictEqual(api.parseNonNeg('abc'), '');
  assert.strictEqual(api.parseNonNeg('12.5'), 12.5);
});

test('calc() compounds Subtotal -> Escalation -> Contingency -> GST -> Total accurately', () => {
  api.resetEstimate();
  const rmtItem = api.D.find(i => i.u === 'Rmt'); // 23001AA, 244.13
  const eachItem = api.D.find(i => i.u === 'Each'); // 23003, 600.08
  rmtItem.nos = 2;
  rmtItem.len = 5.5; // qty = 11
  eachItem.nos = 3;
  eachItem.len = 99; // ignored -> qty = 3
  els.get('e').value = '10';
  els.get('c').value = '5';
  els.get('g').value = '18';

  const res = api.calc();
  const expectedSub = api.r2(api.r2(11 * rmtItem.r) + api.r2(3 * eachItem.r));
  const expectedEsc = api.r2(expectedSub * 0.10);
  const expectedCont = api.r2((expectedSub + expectedEsc) * 0.05);
  const expectedGst = api.r2((expectedSub + expectedEsc + expectedCont) * 0.18);
  const expectedTot = api.r2(expectedSub + expectedEsc + expectedCont + expectedGst);

  assert.deepStrictEqual(Array.from(res.v), [expectedSub, expectedEsc, expectedCont, expectedGst, expectedTot]);
  assert.strictEqual(res.selected, 2);
  assert.strictEqual(els.get('k-count').textContent, '2 / 135');
});

test('filter() supports chapter, multi-word NBO/description search, and Selected only', () => {
  els.get('ch').value = '23';
  els.get('q').value = '23.112 white';
  els.get('sel').checked = false;
  api.filter();
  const visible1 = api.D.filter(i => !i.tr.hidden);
  assert.ok(visible1.length >= 1 && visible1.every(i => i.c.startsWith('23') && i.n === '23.112'));

  els.get('ch').value = '';
  els.get('q').value = '';
  els.get('sel').checked = true;
  api.filter();
  assert.strictEqual(api.D.filter(i => !i.tr.hidden).length, 2);
});

test('downloadExcel/PDF/Word route cleanly through ExportUtils with live Excel formulas', () => {
  ctx.document.getElementById('proj').value = 'Test Hospital Block A';
  api.downloadExcel();
  api.downloadPDF();
  api.downloadWord();

  assert.strictEqual(captured.excel.filename, 'Test_Hospital_Block_A.xlsx');
  assert.strictEqual(captured.pdf.filename, 'Test_Hospital_Block_A.pdf');
  assert.strictEqual(captured.word.filename, 'Test_Hospital_Block_A.doc');

  const sheet = captured.excel.sheets[0];
  // 1 header + 2 selected data rows + 1 spacer + 5 summary rows = 9 rows
  assert.strictEqual(sheet.rows.length, 9);
  assert.ok(sheet.rows[1][7].formula.startsWith('IF(AND(F6="",G6="")'), 'Expected Rmt formula on row 6');
  assert.strictEqual(sheet.rows[1][8].formula, 'ROUND(H6*E6,2)');
  assert.strictEqual(sheet.rows[2][7].formula, 'N(F7)');
  assert.strictEqual(sheet.rows[4][8].formula, 'SUM(I6:I7)'); // Subtotal on Excel row 9
  assert.strictEqual(sheet.rows[5][8].formula, 'ROUND(I9*H10,2)'); // Escalation
  assert.strictEqual(sheet.rows[6][8].formula, 'ROUND((I9+I10)*H11,2)'); // Contingency
  assert.strictEqual(sheet.rows[7][8].formula, 'ROUND((I9+I10+I11)*H12,2)'); // GST
  assert.strictEqual(sheet.rows[8][8].formula, 'SUM(I9:I12)'); // Total

  // Verify PDF & Word contain 2 selected BOQ rows
  assert.strictEqual(captured.pdf.sections[0].body.length, 2);
  assert.strictEqual(captured.word.sections[0].body.length, 2);
  assert.strictEqual(captured.pdf.orientation, 'landscape');
  assert.strictEqual(captured.word.format, 'doc');
});

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
console.log('--- ALL PLUMBING ESTIMATOR TESTS PASSED ---');
