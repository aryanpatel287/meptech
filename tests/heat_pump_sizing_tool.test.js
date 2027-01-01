/* ==========================================================================
   Unit & Integration Tests — Heat Pump Sizing Tool
   File under test: heat_pump_sizing_tool.html
   Run: node tests/heat_pump_sizing_tool.test.js
   ========================================================================== */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const htmlPath = path.join(__dirname, '..', 'heat_pump_sizing_tool.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)];
assert.strictEqual(scripts.length, 2, 'Expected 2 inline <script> blocks (SW + calculator)');
scripts.forEach((m, i) => new vm.Script(m[1], { filename: 'inline-' + i }));

const defaults = {
  btype: 'Hospital', pname: 'My Project', climate: 'Composite (Delhi/NCR)',
  area: '5000', floors: '1', occ_density: '25', dhw_lpd: '120', dhw_rec_h: '2',
  dhw_t_hot: '60', dhw_t_cold: '15', glazing_ratio: '0.20',
  U_wall: '0.40', U_roof: '0.33', U_floor: '0.50', U_glass: '2.80',
  vent_lps: '10', inf_ach: '0.5', internal_wm2: '25', COP_heat: '3.5', COP_cool: '3.5', safety: '1.15'
};

const els = new Map();
const getEl = (id) => {
  if (!els.has(id)) {
    els.set(id, {
      id,
      value: defaults[id] !== undefined ? defaults[id] : '',
      textContent: '',
      innerHTML: '',
      appendChild: () => {},
      getContext: () => ({})
    });
  }
  return els.get(id);
};

const captured = {};
const ctx = {
  console, Math, Number, String, Date, Object, Array,
  location: { protocol: 'http:' },
  navigator: {},
  Chart: undefined,
  document: {
    readyState: 'complete',
    getElementById: getEl,
    createElement: () => ({ dataset: {}, classList: { toggle: () => {} } }),
    querySelectorAll: () => [],
    addEventListener: () => {}
  },
  ExportUtils: {
    exportPDF: (s) => { captured.pdf = s; return true; },
    exportWord: (s) => { captured.word = s; return true; },
    exportExcel: (s) => { captured.excel = s; return true; },
    exportPNG: (s) => { captured.png = s; return true; },
    copyReport: (s) => { captured.copy = s; return true; }
  }
};
ctx.window = ctx;
vm.runInNewContext(
  scripts[1][1] + '\nthis.__api = { BUILDINGS, CLIMATES, calculate, loadDefaults, loadClimate, downloadPDF, downloadWord, downloadExcel, downloadChartPNG, copyReport };',
  ctx
);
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
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `Expected ${a} ≈ ${b}`);

console.log('=== Heat Pump Sizing Tool Tests ===');

test('HTML uses local vendor scripts, zero CDN URLs, zero dark-mode overrides', () => {
  assert.ok(html.includes('assets/vendor/exceljs.min.js'));
  assert.ok(html.includes('assets/vendor/jspdf.umd.min.js'));
  assert.ok(html.includes('assets/vendor/jspdf.plugin.autotable.min.js'));
  assert.ok(!/<script[^>]+src="https?:/i.test(html), 'Found external CDN script');
  assert.ok(!/prefers-color-scheme\s*:\s*dark/i.test(html), 'Found dark-mode override in HTML');
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'pages', 'heat_pump_sizing_tool.css'), 'utf8');
  assert.ok(!/prefers-color-scheme\s*:\s*dark/i.test(css), 'Found dark-mode override in CSS');
  assert.ok(css.includes('@media print'), 'Missing @media print rules');
});

test('Default Hospital + Composite matches exact pre-edit baseline', () => {
  getEl('btype').value = 'Hospital';
  getEl('climate').value = 'Composite (Delhi/NCR)';
  api.loadDefaults();
  api.loadClimate();
  const r = api.calculate();
  near(r.meta.UA, 4896.704760932995);
  near(r.meta.people, 200);
  near(r.meta.volume, 15000);
  near(r.heat.Q_trans_h, 117.52091426239187);
  near(r.heat.Q_vent_h, 57.88799999999999);
  near(r.heat.Q_inf_h, 60.3);
  near(r.heat.Q_internal, 125);
  near(r.heat.Q_dhw, 627.9);
  near(r.heat.Q_heat_total, 738.6089142623919);
  near(r.heat.Q_heat_safe, 849.4002514017506);
  near(r.heat.elec_h, 242.68578611478588);
  near(r.cool.Q_cool_sens, 313.8065159546812);
  near(r.cool.Q_cool_lat, 107.16057845249004);
  near(r.cool.Q_cool_total, 420.9670944071712);
  near(r.cool.Q_cool_safe, 484.11215856824685);
  near(r.cool.elec_c, 138.31775959092766);
  near(r.cool.SHF, 0.7454419125005497);
  assert.strictEqual(r.sel.governing_mode, 'Heating');
});

test('All 7 building types x 5 climates produce finite positive results', () => {
  for (const b of Object.keys(api.BUILDINGS)) {
    for (const c of Object.keys(api.CLIMATES)) {
      getEl('btype').value = b;
      getEl('climate').value = c;
      api.loadDefaults();
      api.loadClimate();
      const r = api.calculate();
      assert.ok(Number.isFinite(r.sel.thermal_peak) && r.sel.thermal_peak > 0, `Bad thermal_peak for ${b}/${c}`);
      assert.ok(Number.isFinite(r.sel.elec_peak) && r.sel.elec_peak > 0, `Bad elec_peak for ${b}/${c}`);
      assert.ok(Number.isFinite(r.cool.SHF), `Bad SHF for ${b}/${c}`);
      assert.ok(Number.isFinite(r.meta.UA) && r.meta.UA > 0, `Bad UA for ${b}/${c}`);
    }
  }
});

test('Zero-division edge cases return finite 0 without NaN or Infinity', () => {
  getEl('occ_density').value = '0';
  getEl('dhw_rec_h').value = '0';
  getEl('COP_heat').value = '0';
  getEl('COP_cool').value = '0';
  getEl('area').value = '0';
  const r = api.calculate();
  for (const val of [r.meta.people, r.meta.m_dot_dhw, r.heat.Q_dhw, r.heat.elec_h, r.cool.elec_c, r.cool.SHF, r.sel.thermal_peak, r.sel.elec_peak]) {
    assert.ok(Number.isFinite(val), 'Non-finite value detected: ' + val);
  }
});

test('PDF, Word, Excel, PNG, and Clipboard exports route cleanly through ExportUtils', () => {
  getEl('btype').value = 'Hospital';
  getEl('climate').value = 'Composite (Delhi/NCR)';
  getEl('pname').value = 'City Hospital';
  getEl('COP_heat').value = '3.5';
  getEl('COP_cool').value = '3.5';
  api.loadDefaults();
  api.loadClimate();

  api.downloadPDF();
  api.downloadWord();
  api.downloadExcel();
  api.downloadChartPNG();
  api.copyReport();

  assert.strictEqual(captured.pdf.filename, 'City_Hospital_Hospital_HeatPump.pdf');
  assert.strictEqual(captured.word.filename, 'City_Hospital_Hospital_HeatPump.doc');
  assert.strictEqual(captured.excel.filename, 'City_Hospital_Hospital_HeatPump.xlsx');
  assert.strictEqual(captured.png.filename, 'City_Hospital_Hospital_HeatPump_Chart.png');
  assert.strictEqual(captured.pdf.extraPages[0].canvasId, 'chart');
  assert.strictEqual(captured.png.canvasId, 'chart');
  assert.strictEqual(captured.excel.sheets.length, 3);
  assert.strictEqual(captured.excel.sheets[1].name, 'Load Breakdown');
  assert.strictEqual(captured.excel.sheets[1].rows[10][1].formula, 'SUM(B6:B14)');
  assert.strictEqual(captured.excel.sheets[1].rows[12][1].formula, 'ROUND(B15*B16,1)');
  assert.strictEqual(captured.excel.sheets[1].rows[15][1].formula, 'MAX(B17,C17)');
  assert.strictEqual(captured.excel.sheets[1].rows[16][1].formula, 'ROUND(B20/3.517,1)');
  assert.strictEqual(captured.excel.sheets[1].rows[17][1].formula, 'MAX(B19,C19)');
  assert.ok(captured.excel.sheets[2].rows.length > 10, 'Expected multi-line calculation trace rows');
  assert.ok(captured.copy.text.includes('City Hospital'));
});

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
console.log('--- ALL HEAT PUMP TESTS PASSED ---');
