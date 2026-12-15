# A simple roofing quote: cost plus margin

The quote here is cost-plus. Add up what the job costs you, then set the price so that overhead and profit are a share of the price.

## The direct cost

- **Materials**: each line from the material list × your supplier's price.
- **Labour**: squares × your rate per square, plus a steep-roof charge per square on planes of 8/12 and up (harnesses, roof jacks, slower work; 8/12 is where RoofCalc starts it, change it to your own).
- **Tear-off**: squares × layers × your tear-off rate.
- **Disposal**: dumpsters × price. Debris is roughly 200 lb per square per layer for 3-tab, 240 for laminate, 300 for premium shingles, underlayment and nails included (IKO, "Dumpster size for roofing"). Heavier products and wet debris weigh more; your hauler's weight limit decides.
- **Extras**: permit, pipe boots, vents and the rest.

## The price

**price = direct cost ÷ (1 − (overhead + profit))**

With 10 % overhead and 20 % profit the price is direct cost ÷ 0.7.

Worked on the 50 × 30 ft gable from the [materials page](underlayment-starter-ridge-cap-drip-edge.md), with sample prices ($42 a bundle, $95 a square labour, $45 a square tear-off, one $450 dumpster):

| | |
| --- | --- |
| Materials | $3,860.00 |
| Labour and tear-off, 18.6 squares | $2,604.57 |
| Disposal | $450.00 |
| Direct cost | $6,914.57 |
| Overhead 10 % of the price | $987.80 |
| Profit 20 % of the price | $1,975.59 |
| **Price** | **$9,877.96**, $531 per square |

The prices are examples, not market rates. Use your own.

## Margin is not markup

Adding 30 % to the cost gives $8,988.94, not $9,877.96. A 30 % markup on cost is a 23 % margin on the price. To keep 30 % of the price you need a 42.9 % markup:

**markup = margin ÷ (1 − margin)**

Overhead and profit above 90 % of the price are capped in the code, so a typo of 100 % cannot divide by zero.

## Tax

Sales tax or VAT goes on top of the price. The subtotal and the tax are each rounded to the cent, so the printed lines add up.

```js
const q = quote({ materials: [{ qty: 62, price: 42 } /* … */], squares: 18.6, laborPerSquare: 95, overhead: 0.10, profit: 0.20 });
q.price; q.pricePerSquare; q.overheadAmount; q.profitAmount;
```

[Roofing estimate template](https://zhukovskyi.space/templates/roofing-estimate-template/) · [RoofCalc](https://zhukovskyi.space/apps/roofcalc/) turns this into a PDF quote the homeowner signs on the phone.
