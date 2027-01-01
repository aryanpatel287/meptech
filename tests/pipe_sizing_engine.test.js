const assert = require('assert');
const path = require('path');

// Test suite for PipeSizingEngine (NBCS 2026)
console.log('--- Running Pipe Sizing Engine Tests (NBCS 2026) ---');

let PipeSizingEngine;
try {
  PipeSizingEngine = require('../assets/js/engines/pipe_sizing_engine');
} catch (err) {
  console.error('Failed to load pipe_sizing_engine module:', err.message);
  process.exit(1);
}

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(`    ${err.message}`);
    failed++;
  }
}

function approxEqual(actual, expected, tol = 0.05, msg = '') {
  const diff = Math.abs(actual - expected);
  assert(
    diff <= tol,
    `${msg} Expected ${expected} +/- ${tol}, but got ${actual} (diff: ${diff.toFixed(4)})`
  );
}

// 1. Structure & Constants
test('Engine exports core constants (wsfuData, table3, pipeSizes)', () => {
  assert(Array.isArray(PipeSizingEngine.wsfuData), 'wsfuData should be an array');
  assert.strictEqual(PipeSizingEngine.wsfuData.length, 22, 'wsfuData should have 22 fixture definitions');

  assert(Array.isArray(PipeSizingEngine.table3), 'table3 should be an array');
  assert.strictEqual(PipeSizingEngine.table3.length, 46, 'table3 should have 46 interpolation points');

  assert(Array.isArray(PipeSizingEngine.pipeSizes), 'pipeSizes should be an array');
  assert.strictEqual(PipeSizingEngine.pipeSizes.length, 11, 'pipeSizes should have 11 DN sizes (DN15-DN150)');
  assert.strictEqual(PipeSizingEngine.pipeSizes[0].dn, 15);
  assert.strictEqual(PipeSizingEngine.pipeSizes[10].dn, 150);
});

// 2. NBCS 2026 Table 3 Exact Test Vectors
test('Vector 1: 10 WSFU (Flush Tank) -> 30.3 LPM', () => {
  const lpm = PipeSizingEngine.wsfuToLpm(10, 'tank');
  approxEqual(lpm, 30.3, 0.01, '10 WSFU Tank:');
});

test('Vector 2: 10 WSFU (Flush Valve) -> 102.2 LPM', () => {
  const lpm = PipeSizingEngine.wsfuToLpm(10, 'valve');
  approxEqual(lpm, 102.2, 0.01, '10 WSFU Valve:');
});

test('Vector 3: 100 WSFU (Flush Tank) -> 166.5 LPM', () => {
  const lpm = PipeSizingEngine.wsfuToLpm(100, 'tank');
  approxEqual(lpm, 166.5, 0.01, '100 WSFU Tank:');
});

test('Vector 4: 100 WSFU (Flush Valve) -> 257.38 LPM', () => {
  const lpm = PipeSizingEngine.wsfuToLpm(100, 'valve');
  approxEqual(lpm, 257.38, 0.01, '100 WSFU Valve:');
});

test('Boundary & Fallback conditions for Table 3', () => {
  assert.strictEqual(PipeSizingEngine.wsfuToLpm(0, 'tank'), 0, '0 WSFU should return 0 LPM');
  assert.strictEqual(PipeSizingEngine.wsfuToLpm(-5, 'valve'), 0, 'Negative WSFU should return 0 LPM');

  // FU < 10 with flush valve falls back to flush tank
  const lowValve = PipeSizingEngine.wsfuToLpm(5, 'valve');
  const lowTank = PipeSizingEngine.wsfuToLpm(5, 'tank');
  approxEqual(lowValve, 22.7, 0.01, '5 WSFU Valve fallback to tank:');
  approxEqual(lowTank, 22.7, 0.01, '5 WSFU Tank:');

  // Log-log interpolation between 10 and 20 WSFU
  // 10 WSFU -> 30.3, 20 WSFU -> 53.0
  const midTank = PipeSizingEngine.wsfuToLpm(15, 'tank');
  assert(midTank > 30.3 && midTank < 53.0, `Interpolated 15 WSFU tank (${midTank}) should be between 30.3 and 53.0`);
  // Expected log-log: t = (ln 1.5)/(ln 2) = 0.58496; ln(30.3) + 0.58496*(ln(53.0)-ln(30.3)) -> ~42.02
  approxEqual(midTank, 42.02, 0.05, 'Log-log interpolation at 15 WSFU Tank:');
});

// 3. Hazen-Williams Head Loss and Velocity Verification
test('Hazen-Williams Velocity verification across standard DN sizes (DN15-DN150)', () => {
  const Q_lpm = 100; // 100 LPM

  let prevVelocity = Infinity;
  PipeSizingEngine.pipeSizes.forEach(ps => {
    const v = PipeSizingEngine.calcVelocity(Q_lpm, ps.id);
    assert(v > 0, `Velocity for DN${ps.dn} must be positive, got ${v}`);
    assert(v < prevVelocity, `Velocity must strictly decrease as pipe size increases: DN${ps.dn} (${v.toFixed(3)}) < prev (${prevVelocity.toFixed(3)})`);
    prevVelocity = v;
  });

  // Specific check: 30.3 LPM in DN15 (id = 15.8mm)
  // Q = 30.3 / 60000 = 0.000505 m3/s, Area = pi * 0.0158^2 / 4 = 0.0001960668 m2 -> ~2.5756 m/s
  const v15 = PipeSizingEngine.calcVelocity(30.3, 15.8);
  approxEqual(v15, 2.576, 0.01, 'DN15 velocity at 30.3 LPM:');

  // Zero flow
  assert.strictEqual(PipeSizingEngine.calcVelocity(0, 15.8), 0, 'Velocity at 0 flow should be 0');
});

test('Hazen-Williams Head Loss verification across standard DN sizes (DN15-DN150)', () => {
  const Q_lpm = 100;
  const C = 140; // Copper / CPVC
  const L_m = 100; // 100m length

  let prevHf = Infinity;
  PipeSizingEngine.pipeSizes.forEach(ps => {
    const hf = PipeSizingEngine.calcHeadLoss(Q_lpm, ps.id, C, L_m);
    assert(hf > 0, `Head loss for DN${ps.dn} must be positive, got ${hf}`);
    assert(hf < prevHf, `Head loss must strictly decrease as pipe size increases: DN${ps.dn} (${hf.toFixed(3)}) < prev (${prevHf.toFixed(3)})`);
    prevHf = hf;
  });

  // Specific check: 30.3 LPM in DN15 (id = 15.8mm), C = 140, L = 100m -> ~52.55 m
  const hf15 = PipeSizingEngine.calcHeadLoss(30.3, 15.8, 140, 100);
  approxEqual(hf15, 52.55, 0.05, 'DN15 head loss at 30.3 LPM, C=140, L=100m:');

  // Zero flow or length
  assert.strictEqual(PipeSizingEngine.calcHeadLoss(0, 15.8, 140, 100), 0, 'Head loss at 0 flow should be 0');
  assert.strictEqual(PipeSizingEngine.calcHeadLoss(30.3, 15.8, 140, 0), 0, 'Head loss at 0 length should be 0');
});

// 4. Fixture WSFU Calculation
test('calculateTotalWsfu handles fixture aggregation, applications, and modifiers', () => {
  // 2 Bath tubs (pv: 4) + 1 Kitchen sink (pv: 2) in Private app
  const fixtures = [
    { index: 0, qty: 2, included: true }, // Bath tub
    { index: 9, qty: 1, included: true }  // Kitchen sink
  ];

  const resPrivate = PipeSizingEngine.calculateTotalWsfu(fixtures, { appType: 'private' });
  // (2 * 4) + (1 * 2) = 10 WSFU
  assert.strictEqual(resPrivate.totalWsfu, 10, 'Private WSFU should be 10');
  assert.strictEqual(resPrivate.totalFixtures, 3, 'Total fixtures should be 3');

  // In Public app: Kitchen sink pu = 4, Bath tub pu = null (N/A)
  const resPublic = PipeSizingEngine.calculateTotalWsfu(fixtures, { appType: 'public' });
  // 1 * 4 = 4 WSFU
  assert.strictEqual(resPublic.totalWsfu, 4, 'Public WSFU should be 4 (Bath tub is N/A in public)');

  // Hot/Cold split (0.75 factor)
  const resSplit = PipeSizingEngine.calculateTotalWsfu(fixtures, { appType: 'private', hotColdSplit: true });
  assert.strictEqual(resSplit.totalWsfu, 7.5, 'Hot/Cold split applies 0.75 factor (10 * 0.75 = 7.5)');

  // Exclude service sink option
  const fixturesWithSS = [
    { index: 8, qty: 2, included: true } // Service sink (pu: 3, isServiceSink: true)
  ];
  const resSSIncluded = PipeSizingEngine.calculateTotalWsfu(fixturesWithSS, { appType: 'public', excludeServiceSink: false });
  assert.strictEqual(resSSIncluded.totalWsfu, 6, 'Service sink included gives 6 WSFU');

  const resSSExcluded = PipeSizingEngine.calculateTotalWsfu(fixturesWithSS, { appType: 'public', excludeServiceSink: true });
  assert.strictEqual(resSSExcluded.totalWsfu, 0, 'Service sink excluded gives 0 WSFU');
});

// 5. Pipe Size Evaluation Engine
test('evaluatePipeSizes evaluates all 11 sizes and determines optimal recommendation', () => {
  const flowRateLpm = 100;
  const options = {
    pipeMaterial: '140',
    pipeLength: 50,
    fittingAllowance: 20, // equivLen = 60m
    sourcePressure: 3.0,  // 3.0 bar
    residualPressure: 1.0, // 1.0 bar
    elevationDiff: 5.0,   // 5m
    velocityLimit: 2.0    // 2.0 m/s
  };

  const evalResult = PipeSizingEngine.evaluatePipeSizes(flowRateLpm, options.pipeMaterial, null, options);
  assert(Array.isArray(evalResult.results), 'results must be an array');
  assert.strictEqual(evalResult.results.length, 11, 'must evaluate all 11 pipe sizes');

  // Check each evaluated item has required fields
  evalResult.results.forEach(r => {
    assert(typeof r.dn === 'number');
    assert(typeof r.id === 'number');
    assert(typeof r.vel === 'number');
    assert(typeof r.hf === 'number');
    assert(typeof r.ploss === 'number');
    assert(typeof r.unitLoss === 'number');
    assert(typeof r.velOk === 'boolean');
    assert(typeof r.headOk === 'boolean');
    assert(typeof r.bothOk === 'boolean');
  });

  assert(evalResult.recommended, 'Must return a recommended pipe size');
  assert(evalResult.recommended.bothOk, 'Recommended pipe size should satisfy both velocity and head criteria');
  assert(evalResult.recommended.vel <= 2.0, `Recommended pipe velocity (${evalResult.recommended.vel}) <= 2.0 m/s`);
});

// Final Summary
console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('--- ALL NBCS 2026 TESTS PASSED ---\n');
  process.exit(0);
}
