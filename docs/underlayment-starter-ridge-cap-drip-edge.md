# Starter, ridge cap, drip edge, ice barrier and underlayment

Every line below is a length or an area from the roof, divided by what one package covers, rounded up. The package sizes are common products; use the numbers on what you buy.

Worked on one roof: a 50 × 30 ft gable, 1 ft overhang, 6/12. Roof area 1,860.4 sq ft, eaves 104 ft, rakes 71.6 ft, ridge 52 ft.

| Line | Runs along | Need | Package | Count |
| --- | --- | --- | --- | --- |
| Starter strip | eaves + rakes | 175.6 ft | 120 ft per bundle (GAF Pro-Start) | 2 bundles |
| Hip and ridge cap | ridges + hips | 52 ft | 25 ft per bundle (GAF Seal-A-Ridge) | 3 bundles |
| Drip edge | eaves + rakes | 175.6 ft | 10 ft pieces, 2 in lap | 18 pieces |
| Ice and water barrier | 2 courses on the eaves | 208 ft | 36 in × 66.7 ft roll (200 sq ft) | 4 rolls |
| Synthetic underlayment | rest of the deck + 10 % | 1,236 sq ft | 1,000 sq ft roll | 2 rolls |

## Starter

Starter goes along the eaves, and most installers run it up the rakes too. Leave the rakes out (`starterOnRakes: false`) if you don't.

## Hip and ridge cap

Cap covers ridges and hips. A hip roof needs far more of it than a gable on the same footprint: a 40 × 30 ft hip with 1 ft overhang at 6/12 has a 10 ft ridge but 96 ft of hips.

## Drip edge

IRC R905.2.8.5 asks for drip edge at eaves and rakes with pieces lapped at least 2 in, so a 10 ft piece covers 9 ft 10 in.

## Ice barrier

Where ice dams are a local risk, IRC R905.1.2 asks for ice barrier from the eave edge to at least 24 in inside the exterior wall line. Measured along the slope:

**up the slope = (overhang + wall thickness + 24 in) × slope factor**

With a 12 in overhang, a 2×6 wall (about 6.5 in with sheathing and siding) and 6/12: (12 + 6.5 + 24) × 1.118 = 47.5 in. Fine Homebuilding works the same case to about 47 in. A 36 in roll does not reach, so it takes 2 courses (the second laps the first by 3 in). Valleys usually get a run of membrane too.

## Underlayment

Synthetic underlayment covers the deck the membrane leaves bare. On 2/12 up to 4/12 the IRC asks for two layers (R905.2.2), so that area counts twice. 10 % is added for laps and cuts; check the lap your product asks for.

## Step flashing

One piece per shingle course where the roof meets a wall (IRC R905.2.8.3). With a 5 5/8 in exposure, 30 ft of wall is 30 × 12 ÷ 5.625 = 64 pieces.

```js
const m = shingleMaterials({ sections: [roofSection({ lengthFt: 50, spanFt: 30, overhangFt: 1, pitch: 6 })] });
// m.starterBundles 2, m.capBundles 3, m.dripEdgePieces 18, m.iceRolls 4, m.underlaymentRolls 2
```

Code sections are from the International Residential Code. Cities amend it: check with your inspector.

[Shingle bundles calculator](https://zhukovskyi.space/calculators/roofing/shingle-bundles-calculator.html) · [RoofCalc on Google Play](https://play.google.com/store/apps/details?id=com.andrii.roofcalc)
