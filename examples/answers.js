// Prints every number used in docs/. Run: npm run examples
import {
  slopeFactor, hipValleyFactor, pitchDegrees, pitchPercent, pitchFromRiseRun, pitchFromDegrees, roofSection,
  shingleBundles, shingleMaterials, iceUpSlopeIn, iceCourses, quote, markupForMargin, WASTE,
} from '../src/index.js';

const f2 = (x) => x.toFixed(2);

console.log('Pitch   angle   grade   slope factor   hip/valley factor');
for (const rise of [3, 4, 5, 6, 7, 8, 9, 10, 12]) {
  console.log(`${rise}/12`, f2(pitchDegrees(rise)), pitchPercent(rise).toFixed(1), slopeFactor(rise).toFixed(3), hipValleyFactor(rise).toFixed(3));
}
console.log('7 in over 12 in level:', pitchFromRiseRun(7, 12), '| 3.5 in over 6 in:', pitchFromRiseRun(3.5, 6));
console.log('30° is', f2(pitchFromDegrees(30)), '/12');
console.log('Rafter for 14 ft run at 7/12:', f2(14 * slopeFactor(7)), 'ft; valley for 14 ft run:', f2(14 * hipValleyFactor(7)), 'ft');

console.log('\nGable 40x30, 1 ft overhang, 6/12');
const house = roofSection({ lengthFt: 40, spanFt: 30, overhangFt: 1, pitch: 6 });
console.log('plan', house.planSqft, 'area', f2(house.areaSqft), 'squares', f2(house.squares));
for (const [name, w] of Object.entries(WASTE)) console.log(name, w, 'bundles', shingleBundles({ areaSqft: house.areaSqft, waste: w }));
console.log('no overhang: area', f2(roofSection({ lengthFt: 40, spanFt: 30, overhangFt: 0, pitch: 6 }).areaSqft));
console.log('4 bundles/square, 10 %:', shingleBundles({ areaSqft: house.areaSqft, waste: 0.1, bundleSqft: 25 }));

console.log('\nHip 40x30, 1 ft overhang, 6/12');
const hip = roofSection({ shape: 'hip', lengthFt: 40, spanFt: 30, overhangFt: 1, pitch: 6 });
console.log('eaves', hip.eavesFt, 'ridge', hip.ridgesFt, 'hips', f2(hip.hipsFt));

console.log('\nMaterials, 50x30 gable, 1 ft overhang, 6/12');
const m = shingleMaterials({ sections: [roofSection({ lengthFt: 50, spanFt: 30, overhangFt: 1, pitch: 6 })] });
for (const k of ['areaSqft', 'eavesFt', 'rakesFt', 'ridgesFt', 'bundles', 'starterFt', 'starterBundles', 'capFt', 'capBundles', 'dripEdgeFt', 'dripEdgePieces', 'iceFt', 'iceSqft', 'iceRolls', 'underlaymentSqft', 'underlaymentRolls', 'nails', 'nailBoxes']) {
  console.log(k, typeof m[k] === 'number' && !Number.isInteger(m[k]) ? f2(m[k]) : m[k]);
}
console.log('ice up slope', f2(iceUpSlopeIn({ overhangIn: 12, pitch: 6 })), 'in →', iceCourses(iceUpSlopeIn({ overhangIn: 12, pitch: 6 })), 'courses');
console.log('ice up slope, 24 in overhang, 4/12', f2(iceUpSlopeIn({ overhangIn: 24, pitch: 4 })), 'in →', iceCourses(iceUpSlopeIn({ overhangIn: 24, pitch: 4 })));

console.log('\nQuote, same roof, sample prices');
const materials = [
  { qty: m.bundles, price: 42 }, { qty: m.starterBundles, price: 55 }, { qty: m.capBundles, price: 65 },
  { qty: m.underlaymentRolls, price: 120 }, { qty: m.iceRolls, price: 110 }, { qty: m.dripEdgePieces, price: 12 },
  { qty: m.nailBoxes, price: 55 },
];
const q = quote({ materials, squares: m.squares, laborPerSquare: 95, tearOffLayers: 1, tearOffPerSquare: 45, dumpsters: 1, dumpsterPrice: 450 });
for (const k of ['materialCost', 'laborCost', 'disposalCost', 'directCost', 'overheadAmount', 'profitAmount', 'price', 'pricePerSquare']) console.log(k, f2(q[k]));
console.log('same cost with 30 % markup instead:', f2(q.directCost * 1.3));
console.log('markup for 30 % margin', (markupForMargin(0.3) * 100).toFixed(1), '%');
