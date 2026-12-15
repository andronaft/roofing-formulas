# How many bundles of shingles for a roof

Three steps: roof area from the footprint, add waste, divide by what one bundle covers.

## 1. Roof area from the footprint

Measure the house at the walls, add the overhang on every side, multiply length by width, then by the [slope factor](roof-pitch-and-slope-factor.md).

A 40 × 30 ft house, 1 ft overhang, 6/12:

- footprint with overhangs: 42 × 32 = 1,344 sq ft
- roof area: 1,344 × 1.118 = 1,502.6 sq ft
- squares: 1,502.6 ÷ 100 = 15.03

Forget the overhang and you get 1,341.6 sq ft, 11 % short. If you measured at the drip edge (from a ladder, or along the gutters), the overhang is already in: do not add it again.

A gable has 2 eaves of the plan length, 4 rakes that are each half the span times the slope factor, and a ridge as long as the plan. A hip on a rectangle has eaves all round, a ridge of long side minus short side, and 4 hips, each over half the short side times the hip/valley factor. A square hip is a pyramid: no ridge.

## 2. Waste by roof complexity

| Roof | Waste |
| --- | --- |
| Simple gable | 10 % |
| Hip roof | 15 % |
| Cut-up: valleys, dormers, many planes | 20 % |

These are the common industry range (Fine Homebuilding, "Don't fall short on shingles"; estimating guides say the same). No manufacturer publishes one figure. It is a rule of thumb: a measurement report's suggested waste, or your own records, beat it.

## 3. Divide by bundle coverage

Most North American 3-tab and laminated shingles come 3 bundles to the square, so one bundle covers 33.3 sq ft (Owens Corning: three bundles make one roofing square). Some heavier designer shingles are packed 4 or more bundles to the square. The coverage is printed on the wrapper: read it and pass it in.

```js
const roof = roofSection({ lengthFt: 40, spanFt: 30, overhangFt: 1, pitch: 6 });
shingleBundles({ areaSqft: roof.areaSqft, waste: 0.10 });                 // 50
shingleBundles({ areaSqft: roof.areaSqft, waste: 0.10, bundleSqft: 25 }); // 67, at 4 bundles per square
```

| Same roof, 15.03 squares | Bundles |
| --- | --- |
| 10 % waste | 50 |
| 15 % waste | 52 |
| 20 % waste | 55 |

Bundles are always rounded up. Starter strip and hip and ridge cap are separate products: see [starter, ridge cap, drip edge and underlayment](underlayment-starter-ridge-cap-drip-edge.md).

## Pieces and nails

A GAF Timberline HDZ square is 64 pieces in 3 bundles (about 21 per bundle), nailed 4 per shingle (GAF data sheet; IRC R905.2.6 asks 4 per strip shingle, 6 where the maker or high wind requires it). 62 bundles × 21 × 4 = 5,208 nails, one box of 7,200 coil nails.

[Shingle bundles calculator](https://zhukovskyi.space/calculators/roofing/shingle-bundles-calculator.html) · [RoofCalc](https://zhukovskyi.space/apps/roofcalc/) does it for several roof sections at once.
