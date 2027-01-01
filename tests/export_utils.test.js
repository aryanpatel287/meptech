'use strict';

const assert = require('assert');
const ExportUtils = require('../assets/js/export_utils.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  \u2713 ${name}`);
    passed++;
  } catch (err) {
    console.error(`  \u2717 ${name}: ${err.message}`);
    failed++;
  }
}

console.log('=== ExportUtils Unit Tests ===');

test('sanitizePdfText converts engineering Unicode symbols to clean ASCII', () => {
  assert.strictEqual(ExportUtils.sanitizePdfText('100 m\u00b3/h'), '100 m3/h');
  assert.strictEqual(ExportUtils.sanitizePdfText('CaCO\u2083 \u2264 200'), 'CaCO3 <= 200');
  assert.strictEqual(ExportUtils.sanitizePdfText('\u2265 1.5 \u00d7 2'), '>= 1.5 x 2');
  assert.strictEqual(ExportUtils.sanitizePdfText('A \u2192 B \u2014 \u20b950 Cr'), 'A -> B - Rs.50 Cr');
  assert.strictEqual(ExportUtils.sanitizePdfText('\u2713 OK / \u2717 Fail'), 'OK OK / X Fail');
  assert.strictEqual(ExportUtils.sanitizePdfText('\u00d8100 mm \u00b7 s\u207b\u00b9'), 'Dia 100 mm | s-1');
  assert.strictEqual(ExportUtils.sanitizePdfText(null), '');
  assert.strictEqual(ExportUtils.sanitizePdfText(undefined), '');
  assert.strictEqual(ExportUtils.sanitizePdfText(42), '42');
});

test('csvCell quotes RFC 4180 special characters and preserves numbers', () => {
  assert.strictEqual(ExportUtils.csvCell('plain'), 'plain');
  assert.strictEqual(ExportUtils.csvCell(123.45), '123.45');
  assert.strictEqual(ExportUtils.csvCell(-12.5), '-12.5');
  assert.strictEqual(ExportUtils.csvCell('-12.5'), '-12.5');
  assert.strictEqual(ExportUtils.csvCell('a,b'), '"a,b"');
  assert.strictEqual(ExportUtils.csvCell('say "hi"'), '"say ""hi"""');
  assert.strictEqual(ExportUtils.csvCell('line1\nline2'), '"line1\nline2"');
  assert.strictEqual(ExportUtils.csvCell(null), '');
});

test('csvCell neutralizes OWASP CSV formula injection payloads', () => {
  assert.strictEqual(ExportUtils.csvCell('=SUM(A1:A5)'), "'=SUM(A1:A5)");
  assert.strictEqual(ExportUtils.csvCell('+cmd|"/C calc"!A0'), '"\'+cmd|""/C calc""!A0"');
  assert.strictEqual(ExportUtils.csvCell('@evil'), "'@evil");
  assert.strictEqual(ExportUtils.csvCell('-2+3'), "'-2+3");
  assert.strictEqual(ExportUtils.csvCell('\tlead'), "'\tlead");
});

test('toCsvString joins rows with CRLF', () => {
  const out = ExportUtils.toCsvString([['A', 'B'], ['1,2', '3']]);
  assert.strictEqual(out, 'A,B\r\n"1,2",3');
});

test('safeFilename strips illegal OS characters and spaces', () => {
  assert.strictEqual(ExportUtils.safeFilename('My Project: A/B *1?'), 'My_Project_A_B_1');
  assert.strictEqual(ExportUtils.safeFilename('   '), 'MEPTech_Report');
  assert.strictEqual(ExportUtils.safeFilename('Report.pdf', 'Fallback'), 'Report.pdf');
});

test('safeSheetName enforces 31-char limit and strips forbidden Excel chars', () => {
  assert.strictEqual(ExportUtils.safeSheetName('Input/Output: [Main]?*'), 'Input_Output_ Main');
  const long = ExportUtils.safeSheetName('A'.repeat(50));
  assert.strictEqual(long.length, 31);
  assert.strictEqual(ExportUtils.safeSheetName(''), 'Sheet');
});

test('wrapWordHtml produces complete HTML5 Word document with MEPTech styling & charset', () => {
  const html = ExportUtils.wrapWordHtml('<h1>Test</h1>', 'Test Report', 'h1{color:#29599f}', {
    logoDataUrl: 'data:image/png;base64,AAA',
    subtitle: 'Sub',
    disclaimer: 'Verify codes.'
  });
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('xmlns:w="urn:schemas-microsoft-com:office:word"'));
  assert.ok(html.includes('<meta charset="utf-8">'));
  assert.ok(html.includes('data:image/png;base64,AAA'));
  assert.ok(html.includes('<h1>Test</h1>'));
  assert.ok(html.includes('MEPTech Consultant'));
  assert.ok(html.endsWith('</body></html>'));
});

test('escapeHtml neutralizes HTML injection inside Word exports', () => {
  assert.strictEqual(ExportUtils.escapeHtml('<script>"x"&\'y\'</script>'), '&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;');
});

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
console.log('--- ALL EXPORT UTILS TESTS PASSED ---');
