// Roofing maths: the open formulas behind RoofCalc (https://zhukovskyi.space/apps/roofcalc/).
// US units throughout, as in the app: feet, square feet, inches. Pitch is rise in inches per 12 in of run (6 = 6/12).
// metres() and squareMetres() convert metric measurements in. Every constant names its source; see docs/.

export const FT_PER_M = 1 / 0.3048;
export const SQFT_PER_M2 = 1 / 0.09290304;
/** Metres to feet. */
export const metres = (m) => m * FT_PER_M;
/** Square metres to square feet. */
export const squareMetres = (m2) => m2 * SQFT_PER_M2;

/** One roofing square is 100 sq ft of roof surface. */
export const SQUARE_SQFT = 100;

// ---------- pitch ----------

/** Slope factor (pitch multiplier): sloped length and area per unit of horizontal run. 6/12 → 1.118. */
export const slopeFactor = (rise) => Math.sqrt(144 + rise * rise) / 12;

/** Hip/valley factor: hip or valley length per foot of common run, both planes at one pitch, 90° in plan. 6/12 → 1.5. */
export const hipValleyFactor = (rise) => Math.sqrt(288 + rise * rise) / 12;

/** Angle of the roof plane from level, degrees. */
export const pitchDegrees = (rise) => (Math.atan(rise / 12) * 180) / Math.PI;

/** Rise per 12 from an angle in degrees, clamped to 0..85° as the app does. */
export const pitchFromDegrees = (deg) => Math.tan((Math.min(Math.max(deg, 0), 85) * Math.PI) / 180) * 12;

/** Grade in percent: rise ÷ run × 100. 12/12 is 100 %. */
export const pitchPercent = (rise) => (rise / 12) * 100;

/** Rise per 12 from a rise and run measured in the same unit (3 in over 6 in → 6). 0 for no run. */
export const pitchFromRiseRun = (rise, run) => (run > 0 ? (rise / run) * 12 : 0);

/** IRC R905.2.2: asphalt shingles only on 2/12 or steeper; 2/12 up to 4/12 needs two layers of underlayment. */
export const MIN_SHINGLE_PITCH = 2;
export const DOUBLE_UNDERLAYMENT_BELOW = 4;

// ---------- one roof section ----------

/**
 * Area and edge lengths of one roof plane group with a single pitch.
 * shape: 'gable' | 'hip' from the footprint (lengthFt along the ridge, spanFt eave wall to eave wall), or 'custom'
 * with the numbers from a measurement report (areaSqft of sloped roof, eavesFt, rakesFt, ridgesFt, hipsFt).
 * overhangFt is added on every side unless measuredAtEdge (the footprint was taken at the drip edge).
 */
export function roofSection({
  shape = 'gable', lengthFt = 0, spanFt = 0, overhangFt = 1, measuredAtEdge = false, pitch = 6, valleysFt = 0,
  areaSqft = 0, eavesFt = 0, rakesFt = 0, ridgesFt = 0, hipsFt = 0,
} = {}) {
  if (!['gable', 'hip', 'custom'].includes(shape)) throw new RangeError(`unknown roof shape: ${shape}`);
  const f = slopeFactor(pitch);
  const valleys = Math.max(0, valleysFt);
  if (shape === 'custom') {
    const area = Math.max(0, areaSqft);
    return {
      shape, pitch, overhangFt, planSqft: area / f, areaSqft: area, squares: area / SQUARE_SQFT,
      eavesFt: Math.max(0, eavesFt), rakesFt: Math.max(0, rakesFt), ridgesFt: Math.max(0, ridgesFt),
      hipsFt: Math.max(0, hipsFt), valleysFt: valleys,
    };
  }
  const added = measuredAtEdge ? 0 : 2 * Math.max(0, overhangFt);
  const footprint = lengthFt > 0 && spanFt > 0;
  const L = footprint ? lengthFt + added : 0; // plan length with overhangs
  const S = footprint ? spanFt + added : 0; // plan span with overhangs
  const planSqft = L * S;
  const long = Math.max(L, S);
  const short = Math.min(L, S);
  const gable = shape === 'gable';
  return {
    shape, pitch, overhangFt, planSqft, areaSqft: planSqft * f, squares: (planSqft * f) / SQUARE_SQFT,
    eavesFt: gable ? 2 * L : 2 * (L + S),
    rakesFt: gable ? 4 * (S / 2) * f : 0, // four rake edges, each a common rafter over half the span
    ridgesFt: gable ? L : long - short, // a hip roof's ridge is long side − short side
    hipsFt: gable ? 0 : 4 * (short / 2) * hipValleyFactor(pitch), // four hips over half the short side each
    valleysFt: valleys,
  };
}

const sum = (sections, key) => sections.reduce((t, s) => t + s[key], 0);

/** Totals over several sections (from roofSection): plan and roof area, squares and every edge length. */
export function roofTotals(sections) {
  const areaSqft = sum(sections, 'areaSqft');
  return {
    planSqft: sum(sections, 'planSqft'), areaSqft, squares: areaSqft / SQUARE_SQFT,
    eavesFt: sum(sections, 'eavesFt'), rakesFt: sum(sections, 'rakesFt'), ridgesFt: sum(sections, 'ridgesFt'),
    hipsFt: sum(sections, 'hipsFt'), valleysFt: sum(sections, 'valleysFt'),
  };
}

// ---------- waste ----------

/** Shingle waste by roof complexity, the common industry range (Fine Homebuilding). A rule of thumb, not a standard. */
export const WASTE = { simpleGable: 0.10, hip: 0.15, cutUp: 0.20 };

/** The app's default: 15 % as soon as one section is a hip, 10 % otherwise. Choose cutUp yourself for many valleys and dormers. */
export const suggestedWaste = (sections) => (sections.some((s) => s.shape === 'hip') ? WASTE.hip : WASTE.simpleGable);

// ---------- packages ----------

/** Whole packages for a need, ignoring float noise just past a boundary (3.0000000001 → 3). */
export const packs = (need, perPack) => (need <= 0 || perPack <= 0 ? 0 : Math.ceil(need / perPack - 1e-9));

/** Bundles for a roof area with waste. bundleSqft is printed on the wrapper; 100/3 = 3 bundles per square. */
export const shingleBundles = ({ areaSqft, waste = WASTE.simpleGable, bundleSqft = SQUARE_SQFT / 3 }) =>
  packs(areaSqft * (1 + Math.max(0, waste)), bundleSqft);

// ---------- ice barrier (IRC R905.1.2) ----------

/** Self-adhered membrane: 36 in rolls, 3 in head lap between courses, at least 24 in inside the exterior wall. */
export const ICE = { insideWallIn: 24, rollWidthIn: 36, lapIn: 3, defaultWallIn: 6.5 };

/** Inches of membrane up the slope from the drip edge: (overhang + wall + 24 in) × slope factor. */
export const iceUpSlopeIn = ({ overhangIn, pitch, wallIn = ICE.defaultWallIn }) =>
  (Math.max(0, overhangIn) + Math.max(0, wallIn) + ICE.insideWallIn) * slopeFactor(pitch);

/** Courses of 36 in membrane that cover upSlopeIn, each course after the first lapping 3 in. */
export function iceCourses(upSlopeIn) {
  if (upSlopeIn <= 0) return 0;
  if (upSlopeIn <= ICE.rollWidthIn) return 1;
  return 1 + Math.ceil((upSlopeIn - ICE.rollWidthIn) / (ICE.rollWidthIn - ICE.lapIn) - 1e-9);
}

// ---------- the material list ----------

/** IRC R905.2.8.5: drip edge pieces lap at least 2 in. */
export const DRIP_EDGE_LAP_FT = 2 / 12;
/** Exposure of a laminated shingle such as GAF Timberline HDZ: one step flashing per course (IRC R905.2.8.3). */
export const SHINGLE_EXPOSURE_IN = 5.625;

/**
 * The asphalt shingle material list for one or more sections (from roofSection).
 * Package sizes default to common products (see docs/); pass the ones on your supplier's labels.
 * iceCourses: null = by code per section (IRC R905.1.2), 0 = none, n = n courses along every eave.
 */
export function shingleMaterials({
  sections, waste = suggestedWaste(sections), bundleSqft = SQUARE_SQFT / 3, piecesPerBundle = 21,
  nailsPerShingle = 4, nailsPerBox = 7200, underlaymentRollSqft = 1000, underlaymentLap = 0.10,
  iceCourses: courses = null, iceInValleys = true, iceRollSqft = 200, dripEdgePieceFt = 10,
  starterFtPerBundle = 120, starterOnRakes = true, capFtPerBundle = 25, ridgeVent = false, ridgeVentPieceFt = 4,
  wallFt = 0, stepFlashingPerBox = 100,
}) {
  const t = roofTotals(sections);
  const bundles = shingleBundles({ areaSqft: t.areaSqft, waste, bundleSqft });
  const shingles = Math.round(bundles * Math.max(0, piecesPerBundle));
  const nails = Math.round(shingles * Math.max(0, nailsPerShingle));

  const starterFt = t.eavesFt + (starterOnRakes ? t.rakesFt : 0);
  const capFt = t.ridgesFt + t.hipsFt; // hip and ridge cap covers both
  const dripEdgeFt = t.eavesFt + t.rakesFt;

  const coursesFor = (s) => courses ?? iceCourses(iceUpSlopeIn({ overhangIn: s.overhangFt * 12, pitch: s.pitch }));
  const iceFt = sections.reduce((n, s) => n + s.eavesFt * coursesFor(s), 0) + (iceInValleys ? t.valleysFt : 0);
  const iceSqft = Math.min(t.areaSqft, (iceFt * ICE.rollWidthIn) / 12);
  const lowSlopeSqft = sections.reduce((n, s) => n + (s.pitch < DOUBLE_UNDERLAYMENT_BELOW ? s.areaSqft : 0), 0);
  // Synthetic underlayment over the deck the membrane leaves bare, plus a second layer on 2/12 to 4/12.
  const underlaymentSqft = Math.max(0, t.areaSqft - iceSqft) + lowSlopeSqft;
  const stepFlashings = wallFt > 0 ? Math.ceil((wallFt * 12) / SHINGLE_EXPOSURE_IN - 1e-9) : 0;

  const warnings = [];
  if (sections.some((s) => s.areaSqft > 0 && s.pitch < MIN_SHINGLE_PITCH)) warnings.push('Below 2/12: asphalt shingles are not allowed (IRC R905.2.2).');
  if (lowSlopeSqft > 0) warnings.push('2/12 up to 4/12: two layers of underlayment (IRC R905.2.2).');

  return {
    ...t, waste, bundles, shingles, nails,
    nailBoxes: packs(nails, nailsPerBox),
    starterFt, starterBundles: packs(starterFt, starterFtPerBundle),
    capFt, capBundles: packs(capFt, capFtPerBundle),
    dripEdgeFt, dripEdgePieces: packs(dripEdgeFt, dripEdgePieceFt - DRIP_EDGE_LAP_FT),
    iceFt, iceSqft, iceRolls: packs(iceFt, iceRollSqft / (ICE.rollWidthIn / 12)),
    underlaymentSqft, underlaymentRolls: packs(underlaymentSqft * (1 + Math.max(0, underlaymentLap)), underlaymentRollSqft),
    ridgeVentPieces: ridgeVent ? packs(t.ridgesFt, ridgeVentPieceFt) : 0,
    stepFlashings, stepFlashingBoxes: packs(stepFlashings, stepFlashingPerBox),
    warnings,
  };
}

// ---------- tear-off ----------

/** Tear-off debris per square per layer, lb, including underlayment and nails (IKO). Estimates: weigh-in decides. */
export const DEBRIS_LB_PER_SQUARE = { threeTab: 200, laminate: 240, premium: 300 };

/** Short tons of debris: squares × layers × lb per square ÷ 2000. */
export const debrisTons = ({ squares, layers = 1, lbPerSquare = DEBRIS_LB_PER_SQUARE.laminate }) =>
  (squares * Math.max(0, Math.round(layers)) * Math.max(0, lbPerSquare)) / 2000;

// ---------- a simple quote ----------

/** Squares on sections at or above a pitch, for a steep-roof charge (the app starts at 8/12). */
export const steepSquares = (sections, fromPitch = 8) =>
  sections.reduce((n, s) => n + (fromPitch > 0 && s.pitch >= fromPitch ? s.squares : 0), 0);

/** overhead + profit above this share of the price is capped, so a typed 100 % cannot divide by zero. */
export const MAX_MARGIN = 0.9;

/** Rounded to the cent, as an invoice prints it. */
export const cents = (v) => Math.round(v * 100) / 100;

/**
 * Cost-plus quote. materials: [{ qty, price }] (your supplier's prices); labour per square on all squares, plus
 * steepPerSquare on steepSquares, plus tearOffPerSquare on every square of every layer removed.
 * Price = direct cost ÷ (1 − (overhead + profit)): overhead and profit are shares of the price (margin), not markup.
 * Tax, if any, goes on top; the subtotal and the tax are each rounded to the cent.
 */
export function quote({
  materials = [], squares, laborPerSquare = 0, steepSquares: steep = 0, steepPerSquare = 0, tearOffLayers = 0,
  tearOffPerSquare = 0, dumpsters = 0, dumpsterPrice = 0, extras = 0, overhead = 0.10, profit = 0.20, taxPct = 0,
}) {
  const materialCost = materials.reduce((n, m) => n + m.qty * m.price, 0);
  const laborCost = squares * laborPerSquare + steep * steepPerSquare + squares * Math.max(0, tearOffLayers) * tearOffPerSquare;
  const disposalCost = dumpsters * dumpsterPrice;
  const directCost = materialCost + laborCost + disposalCost + extras;
  const marginCapped = overhead + profit > MAX_MARGIN;
  const margin = Math.min(Math.max(overhead + profit, 0), MAX_MARGIN);
  const price = directCost / (1 - margin);
  const scale = marginCapped ? MAX_MARGIN / (overhead + profit) : 1;
  const tax = taxPct > 0 ? cents((cents(price) * taxPct) / 100) : 0;
  return {
    materialCost, laborCost, disposalCost, directCost, marginCapped, price,
    overheadAmount: price * overhead * scale, profitAmount: price * profit * scale,
    pricePerSquare: squares > 0 ? price / squares : 0,
    tax, total: taxPct > 0 ? cents(price) + tax : price,
  };
}

/** The markup on cost that gives a margin on price: 30 % margin = 42.9 % markup. */
export const markupForMargin = (margin) => margin / (1 - margin);
