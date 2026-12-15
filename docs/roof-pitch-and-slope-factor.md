# Roof pitch, degrees and the slope factor

Pitch is the rise in inches over 12 inches of level run. A 6/12 roof climbs 6 in for every foot you walk in plan.

## Pitch from a rise and run

Hold a level against the roof, mark 12 in along it and measure straight down to the roof: that number is the pitch. A shorter level works too: rise ÷ run × 12. 3.5 in over a 6 in run is 7/12.

```js
pitchFromRiseRun(3.5, 6); // 7
```

## Pitch to degrees and back

angle = atan(rise ÷ 12). grade = rise ÷ 12 × 100 %.

| Pitch | Angle | Grade | Slope factor | Hip/valley factor |
| --- | --- | --- | --- | --- |
| 3/12 | 14.04° | 25 % | 1.031 | 1.436 |
| 4/12 | 18.43° | 33 % | 1.054 | 1.453 |
| 5/12 | 22.62° | 42 % | 1.083 | 1.474 |
| 6/12 | 26.57° | 50 % | 1.118 | 1.500 |
| 7/12 | 30.26° | 58 % | 1.158 | 1.530 |
| 8/12 | 33.69° | 67 % | 1.202 | 1.563 |
| 9/12 | 36.87° | 75 % | 1.250 | 1.601 |
| 10/12 | 39.81° | 83 % | 1.302 | 1.641 |
| 12/12 | 45.00° | 100 % | 1.414 | 1.732 |

A phone or an angle finder reading 30° is 12 × tan 30° = 6.93/12, so call it 7/12.

## The slope factor (pitch multiplier)

A pitch of r/12 is a right triangle with legs 12 and r. The sloped side is √(144 + r²), so

**slope factor = √(144 + r²) ÷ 12**

Multiply a level run by it to get the rafter length. Multiply a footprint area by it to get the roof area, as long as every plane has that pitch. That holds for gables and hips alike: a hip roof on the same footprint at the same pitch has the same area.

Example: a 14 ft run at 7/12 needs a rafter of 14 × 1.158 = 16.21 ft, before the tail and the ridge cut.

## The hip and valley factor

A hip or valley runs diagonally in plan. Over 12 in of common run it covers √(12² + 12²) = √288 in of plan, while rising the same r. So

**hip/valley factor = √(288 + r²) ÷ 12**

This assumes both planes have the same pitch and meet at 90° in plan. At 6/12 the factor is exactly 1.5: a valley over 14 ft of common run at 7/12 is 14 × 1.530 = 21.42 ft.

The same two numbers sit on a framing square's rafter table as inches per foot of run: 13.42 and 18.00 at 6/12 (12 × the factors above).

## Open data

The whole table from 1/12 to 24/12, with the formulas, is a dataset: [roof-pitch-multipliers](https://github.com/andronaft/dredev-open-data/tree/main/roof-pitch-multipliers), DOI [10.5281/zenodo.24547073](https://doi.org/10.5281/zenodo.24547073). Every value is computed from geometry, nothing is copied from a framing manual.

## Code notes

- Asphalt shingles need 2/12 or steeper, and 2/12 up to 4/12 needs two layers of underlayment (IRC R905.2.2). Below 2/12 use a low-slope roof system.
- Local codes amend the IRC. Check with your building department.

[Roof pitch multiplier chart and calculator](https://zhukovskyi.space/calculators/roofing/roof-pitch-multiplier-chart.html) · [RoofCalc on Google Play](https://play.google.com/store/apps/details?id=com.andrii.roofcalc) reads the pitch with the phone's tilt sensor.
