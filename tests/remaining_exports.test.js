/* ==========================================================================
   Unit & Integration Tests — RO, Water Demand v2 & Storm Sump Exports
   Run: node tests/remaining_exports.test.js
   ========================================================================== */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ExcelJS = require('../assets/vendor/exceljs.min.js');

const ROOT = path.join(__dirname, '..');
let passed = 0;
let failed = 0;
async function test(name, fn) {
  try {
    await fn();
    console.log('  ✓ ' + name);
    passed++;
  } catch (err) {
    console.error('  ✗ ' + name + '\n    ' + err.message);
    failed++;
  }
}

function makeHarness(htmlFile, defaults = {}, opts = {}) {
  const html = fs.readFileSync(path.join(ROOT, htmlFile), 'utf8');
  const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)];
  scripts.forEach((m, i) => new vm.Script(m[1], { filename: `${htmlFile}-inline-${i}` }));

  const els = new Map();
  const getEl = (id) => {
    if (!els.has(id)) {
      els.set(id, {
        id,
        value: defaults[id] !== undefined ? String(defaults[id]) : '',
        checked: false,
        textContent: '',
        innerHTML: '',
        className: '',
        style: {},
        classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
        addEventListener: () => {}
      });
    }
    return els.get(id);
  };

  const captured = {};
  const ctx = {
    console, Math, Number, String, Date, Object, Array, JSON,
    location: { protocol: 'http:' }, navigator: {},
    alert: (m) => { captured.alert = m; },
    document: {
      getElementById: getEl,
      querySelector: (sel) => (opts.querySelector ? opts.querySelector(sel, els) : null),
      querySelectorAll: () => [],
      addEventListener: () => {}
    },
    ExportUtils: {
      exportPDF: (s) => { captured.pdf = s; return true; },
      exportWord: (s) => { captured.word = s; return true; },
      exportExcel: (s) => { captured.excel = s; return true; },
      exportCSV: (s) => { captured.csv = s; return true; },
      exportJSON: (s) => { captured.json = s; return true; }
    }
  };
  ctx.window = ctx;
  const exportCode = opts.exportSymbols ? `\nthis.__api = { ${opts.exportSymbols} };` : '';
  vm.runInNewContext(scripts[1][1] + exportCode, ctx);
  return { html, ctx, api: ctx.__api, els, getEl, captured };
}

async function excelRoundTrip(excelSpec) {
  let blob = null;
  const ctx = {
    console, Math, Number, String, Date, Object, Array, ExcelJS,
    Blob: function (parts, opts) { this.parts = parts; this.type = opts && opts.type; this.size = parts.reduce((n, p) => n + (p.byteLength || p.length || 0), 0); blob = this; },
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
    setTimeout: () => 0,
    alert: (m) => { throw new Error('Unexpected alert: ' + m); },
    document: { createElement: () => ({ click: () => {}, style: {} }), body: { appendChild: () => {}, removeChild: () => {} } },
    window: null
  };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/meptech_logo_data.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/export_utils.js'), 'utf8'), ctx);
  const ok = await ctx.ExportUtils.exportExcel(excelSpec);
  assert.strictEqual(ok, true);
  assert.ok(blob && blob.size > 10000, 'Expected non-empty .xlsx buffer');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(blob.parts[0]);
  return wb;
}

(async () => {
  console.log('=== Remaining 3 Tools Export Tests ===');

  await test('Static hygiene: local vendor libs, zero CDN, zero dark overrides, zero AI-powered labels', () => {
    for (const f of ['RO_Plant_Sizing_Calculator.html', 'NBC2026_Water_Demand_Calculator_v2.html', 'Storm_Sump_Design_Tool.html']) {
      const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
      assert.ok(h.includes('assets/vendor/exceljs.min.js'), f + ' missing exceljs');
      assert.ok(h.includes('assets/vendor/jspdf.umd.min.js'), f + ' missing jspdf');
      assert.ok(h.includes('assets/vendor/jspdf.plugin.autotable.min.js'), f + ' missing autotable');
      assert.ok(!/<script[^>]+src="https?:/i.test(h), f + ' has CDN script');
      assert.ok(!/prefers-color-scheme\s*:\s*dark/i.test(h), f + ' has dark override');
      assert.ok(!/ai-powered/i.test(h), f + ' still has AI-powered label');
    }
  });

  await test('RO_Plant_Sizing_Calculator exports all 11 views + typos fixed + ExcelJS round-trip', async () => {
    let activeTab = 'hospital';
    let activeDept = 'overview';
    const h = makeHarness('RO_Plant_Sizing_Calculator.html', {
      'h-beds': 150, 'h-dialysis': 8, 'h-shifts': 2, 'h-labtests': 500, 'h-staff': 600,
      'h-tds': 1500, 'h-temp': 25, 'h-hours': 16,
      'd-stations': 8, 'd-patients': 2, 'd-shifts': 2, 'd-hours': 4,
      'c-sets': 200, 'c-autoclaves': 3, 'c-washers': 2,
      'l-tests': 500, 'l-analysers': 4,
      'k-meals': 800, 'k-stations': 10,
      'r-units': 50, 'r-ppf': 4, 'r-lpcd': 10, 'r-tds': 1500, 'r-hours': 10,
      'co-occ': 300, 'co-floors': 5, 'co-lpcd': 5, 'co-hvac': 2000, 'co-tds': 1500, 'co-hours': 10,
      'ht-star': 4, 'ht-rooms': 120, 'ht-occ': 70, 'ht-covers': 400, 'ht-laundry': 500, 'ht-pool': 100000, 'ht-tds': 1500, 'ht-hours': 16,
      'dm-residents': 500, 'dm-meals': 1500, 'dm-lpcd': 8, 'dm-tds': 1500, 'dm-hours': 12
    }, {
      querySelector: (sel) => {
        if (sel === '#tabs button.active') return { dataset: { tab: activeTab } };
        if (sel === '#hospital-dept-tabs button.active') return { dataset: { dept: activeDept } };
        return null;
      },
      exportSymbols: 'downloadROPDF, downloadROWord, downloadROExcel'
    });
    assert.ok(!h.html.includes('<h3>.Dialysis Water'));
    assert.ok(h.html.includes('Dialysis Ultrapure'));

    const cases = [
      ['hospital', 'overview'], ['hospital', 'dialysis'], ['hospital', 'cssd'],
      ['hospital', 'lab'], ['hospital', 'kitchen'], ['residential', 'overview'],
      ['commercial', 'overview'], ['hotel', 'overview'], ['dormitory', 'overview'],
      ['compare', 'overview'], ['standards', 'overview']
    ];
    for (const [tab, dept] of cases) {
      activeTab = tab; activeDept = dept;
      assert.strictEqual(h.api.downloadROPDF(), true);
      assert.strictEqual(h.api.downloadROWord(), true);
      assert.strictEqual(h.api.downloadROExcel(), true);
      assert.ok(h.captured.pdf.sections.length >= 1);
      assert.ok(h.captured.excel.sheets.length >= 1);
    }
    activeTab = 'hospital'; activeDept = 'overview';
    h.api.downloadROExcel();
    const wb = await excelRoundTrip(h.captured.excel);
    assert.ok(wb.worksheets.length >= 3, 'Hospital RO workbook should have specs + 2 train sheets');
    assert.ok(wb.worksheets[0].getImages().length >= 1);
  });

  await test('NBC2026_Water_Demand_Calculator_v2 exports Main & Commercial with live Excel formulas', async () => {
    const h = makeHarness('NBC2026_Water_Demand_Calculator_v2.html', {
      buildingType: 'res_urban', population: 100, visitors: 0,
      landscapeArea: 50, poolDemand: 0, hvacDemand: 0, fireDemand: 0,
      commBuildingType: 'office', commPopulation: 200, commVisitors: 20, commAdditional: 500
    }, {
      querySelector: (sel) => (sel.includes('popMethod') ? { value: 'direct' } : null),
      exportSymbols: 'recalc, calcCommercial, exportPDF, exportWord, exportExcel, exportCSV'
    });
    h.api.recalc();
    h.api.exportPDF('main');
    h.api.exportWord('main');
    h.api.exportExcel('main');
    assert.strictEqual(h.captured.pdf.filename, 'NBC2026_Water_Demand_Urban_Residential.pdf');
    assert.strictEqual(h.captured.word.filename, 'NBC2026_Water_Demand_Urban_Residential.doc');
    assert.strictEqual(h.captured.excel.sheets.length, 2);
    assert.strictEqual(h.captured.excel.sheets[0].rows[10][1].formula, 'B12+B13+B14');
    assert.ok(!JSON.stringify(h.captured.pdf.sections[2]).includes('—'), 'Storage should never be blank dash');

    h.getEl('commEfficient').checked = true;
    h.api.calcCommercial();
    h.api.exportExcel('commercial');
    const wb = await excelRoundTrip(h.captured.excel);
    const s1 = wb.getWorksheet('Water Demand');
    const s2 = wb.getWorksheet('Storage Sizing');
    assert.strictEqual(s1.getCell('B9').value, 0.75); // 25% efficient reduction factor
    assert.strictEqual(s1.getCell('B15').value.formula, 'B12+B13+B14');
    assert.strictEqual(s2.getCell('B9').value.formula, 'B7+B8');
  });

  await test('Storm_Sump_Design_Tool exports PDF, Excel (live formulas), Word, CSV & JSON', async () => {
    const h = makeHarness('Storm_Sump_Design_Tool.html', {
      in_A: 2000, in_C: 0.85, in_i: 75, in_tc: 20, in_rp: 2,
      in_n: 0.013, in_b: 0.30, in_y: 0.20, in_S: 0.005,
      in_bh: 45, in_occ: 'residential', in_safety: 1.2, in_runtime: 60,
      in_sump_L: 3.0, in_sump_W: 2.0, in_sump_D: 2.0, in_fb: 0.30,
      in_disch_el: 100, in_llwl: 95, in_pipe_L: 30, in_pipe_D: 0.100,
      in_hw_C: 120, in_resid: 1.0
    }, {
      exportSymbols: 'calculate, downloadPDF, downloadWord, downloadExcel, downloadCSV, downloadJSON'
    });
    h.api.calculate();
    h.api.downloadPDF();
    h.api.downloadWord();
    h.api.downloadExcel();
    h.api.downloadCSV();
    h.api.downloadJSON();

    assert.strictEqual(h.captured.pdf.filename, 'Storm_Sump_Design_Report.pdf');
    assert.strictEqual(h.captured.word.filename, 'Storm_Sump_Design_Report.doc');
    assert.strictEqual(h.captured.excel.filename, 'Storm_Sump_Design_Report.xlsx');
    assert.strictEqual(h.captured.csv.filename, 'Storm_Sump_Design_Report.csv');
    assert.strictEqual(h.captured.json.filename, 'Storm_Sump_Design.json');

    const wb = await excelRoundTrip(h.captured.excel);
    const s1 = wb.getWorksheet('Design Report');
    const s2 = wb.getWorksheet('NBC Table 7');
    assert.ok(s1 && s2);
    assert.strictEqual(s1.getCell('B13').value.formula, 'ROUND(B8*B9*(B7/10000)/360,6)');
    assert.strictEqual(s1.getCell('B31').value.formula, 'MAX(B14,B27)');
    assert.strictEqual(s1.getCell('B42').value.formula, 'ROUND(B39*B40*B41,1)');
    assert.strictEqual(s1.getCell('B52').value.formula, 'ROUND(B50+B51*1.1+B49,2)');
    assert.strictEqual(s1.getCell('B54').value.formula, 'ROUND((B35*B52)/(367*0.65),1)');
  });

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
  console.log('--- ALL REMAINING EXPORT TESTS PASSED ---');
})().catch((e) => { console.error(e); process.exit(1); });
