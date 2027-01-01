/**
 * NBCS 2026 Water Supply Pipe Sizing Engine
 * 
 * Engineering calculation engine for sizing water supply piping according to:
 * - National Building Construction Standards 2026 (Clauses 4.7.3.1, 4.7.3.2, 4.7.3.3, 4.7.4 & 4.7.5)
 * - Hunter's Modified Method (Table 2 Fixture Units & Table 3 Demand Curves)
 * - Hazen-Williams Hydraulic Friction Formula
 * 
 * Supports both CommonJS (Node.js/testing) and direct browser global usage (file:/// offline).
 */

(function (global) {
  'use strict';

  // ==================== NBCS 2026 TABLE 2: WSFU DATA (Clause 4.7.3.1) ====================
  const wsfuData = [
    { name: "Bath tub", pv: 4, pu: null, pe: null, minPipe: 15 },
    { name: "Ablution faucet / Bidet", pv: 1, pu: 1, pe: null, minPipe: 15 },
    { name: "Clothes washer", pv: 4, pu: 4, pe: null, minPipe: 15 },
    { name: "Dishwasher", pv: 1.5, pu: 1.5, pe: null, minPipe: 15 },
    { name: "Drinking fountain", pv: null, pu: 0.5, pe: 0.75, minPipe: 15 },
    { name: "Hose bib", pv: 2.5, pu: 2.5, pe: null, minPipe: 15 },
    { name: "Wash basin (metered faucet)", pv: 1, pu: 1, pe: null, minPipe: 15 },
    { name: "Wash basin (standard faucet)", pv: 1.5, pu: 1.5, pe: 2, minPipe: 15 },
    { name: "Service sink", pv: null, pu: 3, pe: null, minPipe: 15, isServiceSink: true },
    { name: "Kitchen sink", pv: 2, pu: 4, pe: null, minPipe: 15 },
    { name: "Surgical sink", pv: null, pu: 2, pe: null, minPipe: 15 },
    { name: "Scrub station (per outlet)", pv: null, pu: 3, pe: null, minPipe: 15 },
    { name: "Shower", pv: 2, pu: 3, pe: null, minPipe: 15 },
    { name: "Bathroom group (flush tank)", pv: 5, pu: 6, pe: null, minPipe: 20 },
    { name: "Bathroom group (flush valve)", pv: 8, pu: 10, pe: null, minPipe: 25 },
    { name: "Urinal (flush valve)", pv: 3, pu: 5, pe: 6, minPipe: 20 },
    { name: "Urinal (flush tank)", pv: 2, pu: 2, pe: 3, minPipe: 15 },
    { name: "Urinal (sensor operated)", pv: 2, pu: 2, pe: 3, minPipe: 15 },
    { name: "Water closet (flush valve)", pv: 5, pu: 5, pe: 8, minPipe: 25 },
    { name: "Water closet (flush tank)", pv: 2, pu: 3, pe: 5, minPipe: 15 },
    { name: "Combination fixture (faucet)", pv: 3, pu: null, pe: null, minPipe: 15 },
    { name: "Laundry trays (faucet)", pv: 3, pu: null, pe: null, minPipe: 15 }
  ];

  // ==================== NBCS 2026 TABLE 3: PROBABLE SIMULTANEOUS DEMAND (Clause 4.7.3.2) ====================
  // Exact data from NBCS 2026 Table 3 — [WSFU, FlushTank_LPM, FlushValve_LPM]
  const table3 = [
    [1, 0, null], [2, 3.8, null], [3, 11.4, null], [4, 15.1, null], [5, 22.7, null], [6, 25.5, null], [8, 28.1, null],
    [10, 30.3, 102.20], [20, 53.0, 132.48], [30, 75.7, 155.19], [40, 94.6, 177.90], [50, 109.8, 196.82],
    [60, 121.1, 208.18], [70, 132.5, 223.32], [80, 143.8, 234.67], [90, 155.2, 246.03], [100, 166.5, 257.38],
    [140, 200.6, 295.23], [180, 230.9, 329.30], [200, 246.0, 348.22], [250, 283.9, 382.29], [300, 321.7, 416.35],
    [400, 397.4, 476.91], [500, 473.1, 537.47], [750, 643.5, 673.73], [1000, 787.3, 787.28],
    [1250, 908.4, 908.40], [1500, 1010.6, 1010.60], [1750, 1112.8, 1112.79], [2000, 1215.0, 1214.99],
    [2500, 1419.4, 1419.38], [3000, 1635.1, 1635.12], [3500, 1811.1, 1811.12], [4000, 1987.1, 1987.13],
    [4500, 2115.8, 2115.82], [5000, 2244.5, 2244.51], [5500, 2312.6, 2312.64], [6000, 2380.8, 2380.77],
    [6500, 2411.0, 2411.05], [7000, 2479.2, 2479.18], [7500, 2547.3, 2547.31], [8000, 2615.4, 2615.44],
    [8500, 2683.6, 2683.57], [9000, 2751.7, 2751.70], [9500, 2831.2, 2831.18], [10000, 2910.7, 2910.67]
  ];

  // ==================== PIPE SIZES (Nominal DN vs Internal Diameter mm) ====================
  const pipeSizes = [
    { dn: 15, id: 15.8 },
    { dn: 20, id: 21.6 },
    { dn: 25, id: 27.2 },
    { dn: 32, id: 35.9 },
    { dn: 40, id: 41.0 },
    { dn: 50, id: 52.5 },
    { dn: 65, id: 62.7 },
    { dn: 80, id: 77.9 },
    { dn: 100, id: 102.3 },
    { dn: 125, id: 127.0 },
    { dn: 150, id: 154.0 }
  ];

  /**
   * Determine active WSFU for a given fixture definition
   */
  function getActiveWsfu(fixture, appType, enhancedPublic) {
    if (!fixture) return null;
    if (appType === 'private') {
      return fixture.pv;
    } else {
      if (enhancedPublic && fixture.pe !== null && fixture.pe !== undefined) {
        return fixture.pe;
      }
      return fixture.pu;
    }
  }

  /**
   * Calculate total WSFU and summary from fixture inventory
   * @param {Array} fixtures - Array of { index, qty, included } or fixture definitions
   * @param {Object} options - { appType: 'private'|'public', enhancedPublic: boolean, excludeServiceSink: boolean, hotColdSplit: boolean }
   */
  function calculateTotalWsfu(fixtures, options) {
    const opts = options || {};
    const appType = opts.appType || 'private';
    const enhancedPublic = !!opts.enhancedPublic;
    const excludeServiceSink = !!opts.excludeServiceSink;
    const hotColdSplit = !!opts.hotColdSplit;

    let totalWsfu = 0;
    let totalFixtures = 0;
    const details = [];

    if (Array.isArray(fixtures)) {
      fixtures.forEach((item, i) => {
        let fixtureDef = null;
        if (typeof item.index === 'number' && wsfuData[item.index]) {
          fixtureDef = wsfuData[item.index];
        } else if (wsfuData[i]) {
          fixtureDef = wsfuData[i];
        } else {
          fixtureDef = item;
        }

        const qty = parseInt(item.qty, 10) || 0;
        const inc = item.included !== false;
        const active = getActiveWsfu(fixtureDef, appType, enhancedPublic);
        let sub = 0;

        if (active !== null && qty > 0 && inc) {
          if (!(excludeServiceSink && fixtureDef.isServiceSink)) {
            sub = active * qty;
            if (hotColdSplit) sub = sub * 0.75;
            totalFixtures += qty;
          }
        }

        details.push({
          index: typeof item.index === 'number' ? item.index : i,
          name: fixtureDef.name || `Fixture ${i + 1}`,
          qty,
          activeWsfu: active,
          subtotal: sub,
          included: inc
        });

        totalWsfu += sub;
      });
    }

    return {
      totalWsfu,
      totalFixtures,
      details
    };
  }

  /**
   * NBCS 2026 Table 3 Probable Simultaneous Demand (Hunter's Curve)
   * Log-log interpolation between table bracket points
   * @param {number} wsfu - Total Water Supply Fixture Units
   * @param {string} systemType - 'tank' (Flush Tank) or 'valve' (Flush Valve)
   * @returns {number} Flow rate in Litres Per Minute (LPM)
   */
  function wsfuToLpm(wsfu, systemType) {
    if (!wsfu || wsfu <= 0) return 0;

    // Select column: flush tank (col 1) or flush valve (col 2)
    const col = systemType === 'valve' ? 2 : 1;

    // For FU >= 1000, both columns are identical (Note 4)
    // For FU < 10, flush valve has null, so fall back to flush tank
    let useCol = col;
    if (col === 2 && wsfu < 10) {
      useCol = 1;
    }

    // Check exact match first
    for (let r = 0; r < table3.length; r++) {
      if (table3[r][0] === wsfu) {
        if (table3[r][useCol] !== null && table3[r][useCol] !== undefined) {
          return table3[r][useCol];
        }
        if (table3[r][1] !== null && table3[r][1] !== undefined) {
          return table3[r][1];
        }
      }
    }

    // Find bracketing points
    let i = 0;
    while (i < table3.length - 1 && table3[i + 1][0] < wsfu) {
      i++;
    }

    // Extrapolate beyond maximum defined Table 3 point
    if (i >= table3.length - 1) {
      const x1 = table3[table3.length - 2][0];
      const y1 = table3[table3.length - 2][useCol];
      const x2 = table3[table3.length - 1][0];
      const y2 = table3[table3.length - 1][useCol];
      if (y1 <= 0 || y2 <= 0 || x1 <= 0) return y2;
      const slope = (Math.log(y2) - Math.log(y1)) / (Math.log(x2) - Math.log(x1));
      return Math.exp(Math.log(y2) + slope * (Math.log(wsfu) - Math.log(x2)));
    }

    const x1 = table3[i][0];
    const y1 = table3[i][useCol];
    const x2 = table3[i + 1][0];
    const y2 = table3[i + 1][useCol];

    if (wsfu <= x1 && y1 !== null) return y1;
    if (wsfu >= x2 && y2 !== null) return y2;

    // Handle null values in flush valve column
    if (y1 === null || y2 === null) {
      const yt1 = table3[i][1];
      const yt2 = table3[i + 1][1];
      if (yt1 === null || yt2 === null) return 0;
      if (x1 === x2) return yt1;
      if (wsfu <= x1) return yt1;
      if (wsfu >= x2) return yt2;
      return yt1 + (wsfu - x1) * (yt2 - yt1) / (x2 - x1);
    }

    if (x1 === x2) return y1;
    if (wsfu <= x1) return y1;
    if (wsfu >= x2) return y2;

    // Log-log interpolation for smooth curve
    if (y1 > 0 && y2 > 0 && x1 > 0) {
      const t = (Math.log(wsfu) - Math.log(x1)) / (Math.log(x2) - Math.log(x1));
      return Math.exp(Math.log(y1) + t * (Math.log(y2) - Math.log(y1)));
    }

    // Linear fallback
    return y1 + (wsfu - x1) * (y2 - y1) / (x2 - x1);
  }

  /**
   * Calculate flow velocity inside pipe
   * @param {number} Q_lpm - Flow rate in Litres Per Minute
   * @param {number} d_mm - Internal pipe diameter in millimeters
   * @returns {number} Velocity in m/s
   */
  function calcVelocity(Q_lpm, d_mm) {
    const Q = (parseFloat(Q_lpm) || 0) / 60000; // m³/s
    const d = (parseFloat(d_mm) || 0) / 1000;   // m
    if (d <= 0 || Q <= 0) return 0;
    return Q / (Math.PI * d * d / 4);
  }

  /**
   * Calculate Hazen-Williams friction head loss (NBCS Clause 4.7.4)
   * Equation: hf = 10.67 * Q^1.852 * L / (C^1.852 * d^4.87)
   * @param {number} Q_lpm - Flow rate in Litres Per Minute
   * @param {number} d_mm - Internal pipe diameter in millimeters
   * @param {number} C - Hazen-Williams roughness coefficient
   * @param {number} L_m - Equivalent pipe length in meters
   * @returns {number} Head loss in meters of water column
   */
  function calcHeadLoss(Q_lpm, d_mm, C, L_m) {
    const Q = (parseFloat(Q_lpm) || 0) / 60000; // m³/s
    const d = (parseFloat(d_mm) || 0) / 1000;   // m
    const cVal = parseFloat(C) || 120;
    const len = parseFloat(L_m) || 0;
    if (d <= 0 || Q <= 0 || cVal <= 0 || len <= 0) return 0;
    return 10.67 * Math.pow(Q, 1.852) * len / (Math.pow(cVal, 1.852) * Math.pow(d, 4.87));
  }

  /**
   * Evaluate all standard pipe sizes (DN15 - DN150) against velocity and head loss criteria
   * @param {number} flowRateLpm - Flow rate in LPM
   * @param {string|number} pipeMaterial - Roughness coefficient C or material code ('140', 'custom', etc.)
   * @param {number} customC - Optional custom C value if pipeMaterial === 'custom'
   * @param {Object} options - Optional configuration options
   */
  function evaluatePipeSizes(flowRateLpm, pipeMaterial, customC, options) {
    // Handle argument overloading: evaluatePipeSizes(flowRateLpm, options)
    let opts = {};
    if (typeof pipeMaterial === 'object' && pipeMaterial !== null) {
      opts = pipeMaterial;
    } else {
      opts = options || {};
      opts.pipeMaterial = pipeMaterial;
      if (customC !== undefined && customC !== null) {
        opts.customC = customC;
      }
    }

    const flow = parseFloat(flowRateLpm) || 0;
    const matVal = opts.pipeMaterial !== undefined ? opts.pipeMaterial : '140';
    const C = matVal === 'custom'
      ? (parseFloat(opts.customC) || 120)
      : (parseFloat(matVal) || 140);

    const pipeLen = parseFloat(opts.pipeLength) || 0;
    const fittingAllow = parseFloat(opts.fittingAllowance) || 0;
    const equivLen = opts.equivLen !== undefined
      ? parseFloat(opts.equivLen)
      : (pipeLen > 0 ? pipeLen * (1 + fittingAllow / 100) : 100);

    const sourceP = parseFloat(opts.sourcePressure) || 0;
    const residualP = parseFloat(opts.residualPressure) || 0;
    const elevDiff = parseFloat(opts.elevationDiff) || 0;
    const velLimit = parseFloat(opts.velocityLimit) || 3.0;

    const availHead = opts.availHead !== undefined
      ? parseFloat(opts.availHead)
      : ((sourceP - residualP) * 10.197 - elevDiff);

    const results = pipeSizes.map(ps => {
      const vel = calcVelocity(flow, ps.id);
      const hf = calcHeadLoss(flow, ps.id, C, equivLen);
      const ploss = hf * 0.0981;
      const unitLoss = equivLen > 0 ? (hf / equivLen * 100) : 0;
      const velOk = vel <= velLimit;
      const headOk = (opts.sourcePressure !== undefined || opts.availHead !== undefined)
        ? (hf <= availHead)
        : true;
      const bothOk = velOk && headOk;

      return {
        ...ps,
        vel,
        hf,
        ploss,
        unitLoss,
        velOk,
        headOk,
        bothOk
      };
    });

    let recommended = results.find(r => r.bothOk);
    if (!recommended) {
      recommended = results[results.length - 1];
    }

    return {
      flowRateLpm: flow,
      C,
      equivLen,
      availHead,
      velocityLimit: velLimit,
      results,
      recommended
    };
  }

  // Public API
  const PipeSizingEngine = {
    wsfuData,
    table3,
    pipeSizes,
    getActiveWsfu,
    calculateTotalWsfu,
    wsfuToLpm,
    wsfuToLPM: wsfuToLpm, // Alias for backwards compatibility
    calcVelocity,
    calcHeadLoss,
    evaluatePipeSizes
  };

  // Dual Export pattern: CommonJS for Node.js test runners + Global Window for client file:/// execution
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PipeSizingEngine;
  }
  if (typeof window !== 'undefined') {
    window.PipeSizingEngine = PipeSizingEngine;
  } else if (typeof global !== 'undefined') {
    global.PipeSizingEngine = PipeSizingEngine;
  }

})(typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : this);
