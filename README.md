# Roofing formulas: pitch, squares, shingle bundles and materials

The open maths behind the **RoofCalc** app, as small tested JavaScript functions with no dependencies: roof pitch in degrees and as a multiplier, hip and valley factor, roof area and squares from the footprint and overhang, shingle bundles with waste, starter, hip and ridge cap, drip edge, ice barrier, underlayment, and a cost-plus quote.

**Get the app:** [Google Play](https://play.google.com/store/apps/details?id=com.andrii.roofcalc) · [about RoofCalc](https://zhukovskyi.space/apps/roofcalc/)
**In the browser:** [shingle bundles calculator](https://zhukovskyi.space/calculators/roofing/shingle-bundles-calculator.html) · [roof pitch multiplier chart](https://zhukovskyi.space/calculators/roofing/roof-pitch-multiplier-chart.html) · [roofing estimate template](https://zhukovskyi.space/templates/roofing-estimate-template/)
**Open data:** [roof pitch multipliers, 1/12 to 24/12](https://github.com/andronaft/dredev-open-data/tree/main/roof-pitch-multipliers), DOI [10.5281/zenodo.24547073](https://doi.org/10.5281/zenodo.24547073)

[Українською](README.uk.md)

## The short version

A 40 × 30 ft house with a 1 ft overhang and a 6/12 roof:

| Step | Result |
| --- | --- |
| Footprint with overhangs, 42 × 32 | 1,344 sq ft |
| × slope factor √(144 + 6²) ÷ 12 = 1.118 | 1,502.6 sq ft of roof |
| ÷ 100 | 15.03 squares |
| × 1.10 waste ÷ 33.3 sq ft per bundle | **50 bundles** |

The same footprint as a hip roof is the same area, but takes 15 % waste (52 bundles) and 106 ft of hip and ridge cap (a 10 ft ridge and four 24 ft hips) instead of a 42 ft ridge.

## Read

- [Roof pitch, degrees and the slope factor](docs/roof-pitch-and-slope-factor.md)
- [How many bundles of shingles for a roof](docs/how-many-bundles-of-shingles.md)
- [Starter, ridge cap, drip edge, ice barrier and underlayment](docs/underlayment-starter-ridge-cap-drip-edge.md)
- [A simple roofing quote: cost plus margin](docs/a-simple-roofing-quote.md)

## Use the code

```bash
git clone https://github.com/andronaft/roofing-formulas.git
cd roofing-formulas
npm test
```

```js
import { slopeFactor, pitchDegrees, roofSection, shingleMaterials, quote, metres } from './src/index.js';

slopeFactor(6);   // 1.118
pitchDegrees(6);  // 26.57

const roof = roofSection({ shape: 'gable', lengthFt: 50, spanFt: 30, overhangFt: 1, pitch: 6 });
roof.areaSqft;    // 1860.4
roofSection({ lengthFt: metres(15.24), spanFt: metres(9.14), overhangFt: metres(0.3), pitch: 6 }); // metric in

const m = shingleMaterials({ sections: [roof], bundleSqft: 100 / 3 }); // read bundleSqft off the wrapper
m.bundles;        // 62 (10 % waste for a gable)
m.capBundles;     // 3
```

| Function | Returns |
| --- | --- |
| `slopeFactor`, `hipValleyFactor`, `pitchDegrees`, `pitchFromDegrees`, `pitchPercent`, `pitchFromRiseRun` | pitch conversions |
| `roofSection`, `roofTotals` | plan and roof area, squares, eaves, rakes, ridges, hips, valleys |
| `WASTE`, `suggestedWaste`, `shingleBundles`, `packs` | bundles with waste |
| `iceUpSlopeIn`, `iceCourses` | ice barrier by IRC R905.1.2 |
| `shingleMaterials` | the whole list: bundles, pieces, nails, starter, cap, drip edge, ice barrier, underlayment, ridge vent, step flashing, code warnings |
| `debrisTons`, `steepSquares`, `quote`, `markupForMargin`, `cents` | tear-off weight and a cost-plus price |
| `metres`, `squareMetres` | metric in |

`npm run examples` prints every number used in the docs.

## Where the numbers come from

- Pitch, slope and hip/valley factors: right-triangle geometry. Matches the rafter tables on a framing square.
- Code rules: International Residential Code R905.2.2 (2/12 minimum for shingles, two underlayment layers to 4/12), R905.1.2 (ice barrier 24 in inside the wall), R905.2.8.5 (drip edge, 2 in laps), R905.2.8.3 (step flashing), R905.2.6 (4 nails per shingle).
- Package sizes (defaults you can change): 3 bundles per square (Owens Corning), 21 pieces per bundle (GAF Timberline HDZ data sheet), 120 ft of starter per bundle (GAF Pro-Start), 25 ft of cap per bundle (GAF Seal-A-Ridge), 36 in × 66.7 ft ice barrier rolls (GAF WeatherWatch), 1,000 sq ft underlayment rolls, 7,200 coil nails per box.
- Waste 10 / 15 / 20 %: the common industry range (Fine Homebuilding). A rule of thumb.
- Tear-off 200 / 240 / 300 lb per square per layer: IKO. An estimate.

## How the numbers are checked

- `npm test` runs the control values of the RoofCalc app's own tests (a 50 × 30 ft gable and hip, the ice barrier, materials, tear-off and the cost-plus bid) and the shingle bundles calculator's worked example (2,000 sq ft footprint at 6/12 → 2,236 sq ft, 74 bundles).
- By hand: 13.42 in of common rafter and 18.00 in of hip per foot of run at 6/12, as on a framing square's rafter table; 3 bundles to the square; Fine Homebuilding's ice barrier example (6/12, 12 in overhang, 2×6 wall: about 47 in up the slope; here 47.5).

## What is not here

- Your prices. Quotes take them as input; the app's defaults are placeholders.
- Bundle coverage for a specific product. It is on the wrapper and on the maker's data sheet; pass it in.
- Wind-zone nailing, local amendments to the IRC, metal roofing and gutters (the app has metal panels and gutters; they are not ported here).
- Measuring from photos or satellite images.

## Safety

Roof work is fall work. Use fall protection on any pitch you cannot walk comfortably, and stay off wet, frosty or steep roofs without the right gear. The code notes are the model IRC: your building department and inspector have the last word.

## Found a wrong number?

[Open an issue](../../issues) with the measurements you used.

## Licence

Code: MIT. Texts: CC BY 4.0, credit "RoofCalc by Dre Dev" with a link to this repository. See [LICENSE](LICENSE).

RoofCalc is not affiliated with GAF, Owens Corning, IKO, the ICC or any roofing brand.
