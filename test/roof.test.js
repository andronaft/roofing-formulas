import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slopeFactor, hipValleyFactor, pitchDegrees, pitchFromDegrees, pitchPercent, pitchFromRiseRun, roofSection, roofTotals,
  suggestedWaste, packs, shingleBundles, iceUpSlopeIn, iceCourses, shingleMaterials, debrisTons, steepSquares, quote,
  markupForMargin, metres, squareMetres,
} from '../src/index.js';

const close = (got, want, delta) => assert.ok(Math.abs(got - want) <= delta, `${got} is not within ${delta} of ${want}`);
const gable = () => roofSection({ lengthFt: 50, spanFt: 30, overhangFt: 1, pitch: 6 });

// Control values from the RoofCalc app's own tests (test/roof_test.dart) and the roofcalc-mcp server's tests.
test('slope and hip/valley factors match the framing tables', () => {
  assert.equal(slopeFactor(0), 1);
  close(slopeFactor(4), 1.0541, 1e-4);
  close(slopeFactor(6), 1.118, 1e-4);
  close(slopeFactor(8), 1.2019, 1e-4);
  close(slopeFactor(12), 1.4142, 1e-4);
  close(hipValleyFactor(6), 1.5, 1e-9);
  close(hipValleyFactor(12), 1.7321, 1e-4);
});

test('degrees, percent and rise/run convert both ways', () => {
  close(pitchDegrees(12), 45, 1e-9);
  close(pitchDegrees(6), 26.565, 1e-3);
  close(pitchFromDegrees(45), 12, 1e-9);
  close(pitchFromDegrees(pitchDegrees(7)), 7, 1e-9);
  assert.equal(pitchPercent(6), 50);
  assert.equal(pitchFromRiseRun(3, 6), 6);
  assert.equal(pitchFromRiseRun(3, 0), 0);
});

test('gable 50×30 ft, 1 ft overhang, 6/12', () => {
  const s = gable();
  assert.equal(s.planSqft, 52 * 32);
  close(s.areaSqft, 1860.41, 0.01);
  assert.equal(s.eavesFt, 104);
  close(s.rakesFt, 71.55, 0.01);
  assert.equal(s.ridgesFt, 52);
});

test('hip 50×30 ft: same area, eaves all round, ridge = long − short, four hips; a square hip is a pyramid', () => {
  const s = roofSection({ shape: 'hip', lengthFt: 50, spanFt: 30, overhangFt: 1, pitch: 6 });
  close(s.areaSqft, 1860.41, 0.01);
  assert.equal(s.eavesFt, 168);
  assert.equal(s.ridgesFt, 20);
  close(s.hipsFt, 96, 1e-9);
  const p = roofSection({ shape: 'hip', lengthFt: 30, spanFt: 30, overhangFt: 0, pitch: 6 });
  assert.equal(p.ridgesFt, 0);
  close(p.hipsFt, 4 * 15 * 1.5, 1e-9);
});

test('measured at the roof edge: the overhang is not added twice; metric in, same roof', () => {
  close(roofSection({ lengthFt: 52, spanFt: 32, overhangFt: 1, measuredAtEdge: true, pitch: 6 }).areaSqft, 1860.41, 0.01);
  close(roofSection({ lengthFt: metres(50 * 0.3048), spanFt: metres(30 * 0.3048), overhangFt: metres(0.3048), pitch: 6 }).areaSqft, 1860.41, 0.01);
  close(squareMetres(1), 10.7639, 1e-4);
});

test('an empty footprint gives zeros; report numbers are taken as measured', () => {
  const e = roofSection({ lengthFt: 0, spanFt: 30 });
  assert.deepEqual([e.areaSqft, e.eavesFt, e.rakesFt, e.ridgesFt, e.hipsFt], [0, 0, 0, 0, 0]);
  const r = roofSection({ shape: 'custom', areaSqft: 2400, eavesFt: 120, rakesFt: 80, ridgesFt: 40, hipsFt: 0, pitch: 6 });
  assert.equal(r.areaSqft, 2400);
  assert.equal(r.squares, 24);
  close(r.planSqft, 2400 / 1.118034, 1e-3);
});

test('ice barrier: 6/12, 12 in overhang, 2×6 wall ≈ 47.5 in up the slope, 2 courses', () => {
  close(iceUpSlopeIn({ overhangIn: 12, pitch: 6 }), 47.5, 0.1);
  assert.deepEqual([0, 36, 36.1, 69, 69.1].map(iceCourses), [0, 1, 2, 2, 3]);
});

test('materials for a 50×30 gable', () => {
  const m = shingleMaterials({ sections: [gable()] });
  assert.equal(m.waste, 0.10);
  assert.equal(m.bundles, 62); // 1860.41 × 1.10 ÷ 33.33 = 61.4
  assert.equal(m.shingles, 62 * 21);
  assert.equal(m.nails, 62 * 21 * 4);
  assert.equal(m.nailBoxes, 1);
  assert.equal(m.starterBundles, 2); // 104 + 71.6 ft at 120 ft per bundle
  assert.equal(m.capBundles, 3); // 52 ft at 25 ft per bundle
  assert.equal(m.dripEdgePieces, 18); // 175.6 ft in 10 ft pieces lapped 2 in
  assert.equal(m.iceFt, 208);
  assert.equal(m.iceSqft, 624);
  assert.equal(m.iceRolls, 4); // 208 ft ÷ 66.7 ft per roll
  assert.equal(m.underlaymentRolls, 2); // (1860.4 − 624) × 1.10 = 1360 ft²
  assert.equal(shingleMaterials({ sections: [gable()], iceCourses: 0 }).underlaymentRolls, 3);
});

test('valleys add ice barrier; low slope doubles the underlayment; under 2/12 is flagged', () => {
  const v = roofSection({ lengthFt: 50, spanFt: 30, overhangFt: 1, pitch: 6, valleysFt: 30 });
  assert.equal(shingleMaterials({ sections: [v] }).iceFt, 238);
  assert.equal(shingleMaterials({ sections: [v], iceInValleys: false }).iceFt, 208);
  const low = roofSection({ lengthFt: 40, spanFt: 20, overhangFt: 0, pitch: 3 });
  const m = shingleMaterials({ sections: [low], iceCourses: 0 });
  close(m.underlaymentSqft, 2 * low.areaSqft, 1e-9);
  assert.equal(m.warnings.length, 1);
  assert.equal(shingleMaterials({ sections: [{ ...low, pitch: 1.5 }], iceCourses: 0 }).warnings.length, 2);
});

test('step flashing: one per 5 5/8 in course along a wall', () => {
  assert.equal(shingleMaterials({ sections: [gable()], wallFt: 30 }).stepFlashings, 64);
});

test('the waste follows the roof: 15 % with any hip section, 10 % for gables', () => {
  assert.equal(suggestedWaste([gable()]), 0.10);
  assert.equal(suggestedWaste([gable(), roofSection({ shape: 'hip', lengthFt: 20, spanFt: 20 })]), 0.15);
});

test('site example: 2,000 sq ft footprint at 6/12 is 2,236 sq ft, 22.4 squares, 74 bundles with 10 % waste', () => {
  const s = roofSection({ lengthFt: 50, spanFt: 40, overhangFt: 0, pitch: 6 });
  close(s.areaSqft, 2236, 0.5);
  close(s.squares, 22.4, 0.05);
  assert.equal(shingleBundles({ areaSqft: s.areaSqft, waste: 0.10 }), 74);
});

test('tear-off weight: 18.6 squares × 2 layers × 240 lb = 4.47 tons → 2 hauls of 3 tons', () => {
  const tons = debrisTons({ squares: gable().squares, layers: 2 });
  close(tons, 4.465, 0.01);
  assert.equal(packs(tons, 3), 2);
});

test('quote is cost-plus margin; overhead + profit add up; a typed 100 % margin is capped', () => {
  const sections = [gable(), roofSection({ lengthFt: 24, spanFt: 22, overhangFt: 1, pitch: 10 })];
  const { squares } = roofTotals(sections);
  const steep = steepSquares(sections);
  close(steep, sections[1].squares, 1e-9);
  const q = quote({ materials: [{ qty: 80, price: 42 }], squares, laborPerSquare: 95, steepSquares: steep, steepPerSquare: 25 });
  close(q.laborCost, squares * 95 + sections[1].squares * 25, 1e-6);
  close(q.price, q.directCost / 0.7, 1e-6);
  close(q.directCost + q.overheadAmount + q.profitAmount, q.price, 1e-6);
  close(q.pricePerSquare, q.price / squares, 1e-9);
  const capped = quote({ materials: [{ qty: 1, price: 1000 }], squares: 10, overhead: 0.5, profit: 0.5 });
  assert.ok(capped.marginCapped);
  close(capped.price, 1000 / 0.1, 1e-6);
  close(capped.directCost + capped.overheadAmount + capped.profitAmount, capped.price, 1e-6);
});

test('tax on top, each printed line rounded to the cent', () => {
  const q = quote({ materials: [{ qty: 1, price: 700.005 }], squares: 1, overhead: 0, profit: 0.3, taxPct: 8.25 });
  assert.equal(q.tax, Math.round(1000.01 * 8.25) / 100);
  close(q.total, 1000.01 + q.tax, 1e-9);
});

// Hand checks against published sources.
test('framing square: 13.42 in of common rafter and 18.00 in of hip per foot of run at 6/12', () => {
  close(12 * slopeFactor(6), 13.42, 0.005);
  close(12 * hipValleyFactor(6), 18.0, 1e-9);
  close(12 * slopeFactor(12), 16.97, 0.005);
});

test('Owens Corning: three bundles make one square', () => {
  assert.equal(shingleBundles({ areaSqft: 100, waste: 0 }), 3);
  assert.equal(shingleBundles({ areaSqft: 100, waste: 0, bundleSqft: 25 }), 4); // a 4-bundle-per-square product
});

test('margin is not markup: 30 % of the price is 42.9 % on cost', () => {
  close(markupForMargin(0.3), 0.4286, 1e-4);
  const q = quote({ materials: [{ qty: 1, price: 7000 }], squares: 1 });
  close(q.price, 10000, 1e-9);
});
