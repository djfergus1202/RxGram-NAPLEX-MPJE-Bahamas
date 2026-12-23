// Original, seeded pharmacy calculation generators. Every call with a new rng draw yields new numbers.
(function (w) {
  const fix = (x, dp) => Number((Math.round((x + Number.EPSILON) * 10 ** dp) / 10 ** dp).toFixed(dp));
  const round = dp => (dp === 0 ? "nearest whole number" : dp === 1 ? "nearest tenth" : "nearest hundredth");
  function make(rng) {
    const int = (lo, hi, step = 1) => lo + step * Math.floor(rng() * (Math.floor((hi - lo) / step) + 1));
    const pick = a => a[Math.floor(rng() * a.length)];
    const num = (cite, q, value, dp, unit, r) => ({ type: "num", cite, q: `${q} (Round to the ${round(dp)}.)`, ans: fix(value, dp), dp, unit, r });
    return { int, pick, num };
  }

  const G = [
    ({ int, pick, num }) => { const lb = int(99, 253, 11), d = pick([3, 5, 7]), c = pick([10, 40]), kg = lb / 2.2, mg = kg * d;
      return num("Weight-based dose", `An order reads gentamicin ${d} mg/kg IV once. The stock vial is ${c} mg/mL. How many mL are needed for a ${lb}-lb patient?`, mg / c, 2, "mL", `${lb} lb ÷ 2.2 = ${fix(kg, 2)} kg; × ${d} = ${fix(mg, 1)} mg; ÷ ${c} mg/mL.`); },
    ({ int, pick, num }) => { const lb = int(110, 286, 11), p = pick([0.8, 1, 1.2, 1.5, 2]), s = pick([8.5, 10, 15]), kg = lb / 2.2;
      return num("PN protein", `A ${lb}-lb adult on parenteral nutrition needs ${p} g/kg/day of protein. How many mL of ${s}% amino acid solution supply one day?`, kg * p / (s / 100), 0, "mL", `${fix(kg, 1)} kg × ${p} = ${fix(kg * p, 1)} g; ÷ ${s / 100} g/mL.`); },
    ({ int, pick, num }) => { const kcal = int(220, 880, 55), [s, k] = pick([[10, 1.1], [20, 2]]);
      return num("PN lipid", `How many mL of ${s}% lipid emulsion provide ${kcal} kcal?`, kcal / k, 0, "mL", `${s}% lipid emulsion = ${k} kcal/mL.`); },
    ({ int, num }) => { const v = int(250, 700, 10), s = 70;
      return num("PN dextrose", `How many kcal come from ${v} mL of dextrose ${s}%?`, v * s / 100 * 3.4, 0, "kcal", `${v} × 0.7 = ${fix(v * 0.7, 1)} g dextrose × 3.4 kcal/g.`); },
    ({ int, pick, num }) => { const ca = pick([8, 10, 12, 15, 20]), ph = int(9, 24, 3), L = pick([1.2, 1.5, 1.8, 2, 2.4]), sum = (ca * 0.465 + ph * 2) / L;
      return num("Ca-phosphate sum", `A ${L}-L PN bag holds calcium gluconate 0.465 mEq/mL, ${ca} mL, and sodium phosphate ${ph} mmol (1 mmol = 2 mEq phosphate). What is the calcium-phosphate sum in mEq/L?`, sum, 0, "mEq/L", `(${ca} × 0.465 + ${ph} × 2) ÷ ${L} L.`); },
    ({ int, pick, num }) => { const age = int(30, 88), kg = int(45, 75), scr = pick([0.8, 0.9, 1.1, 1.3, 1.6, 2.1]), f = pick([true, false]);
      return num("Cockcroft-Gault", `Estimate CrCl for a ${age}-year-old ${f ? "woman" : "man"} using a dosing weight of ${kg} kg with serum creatinine ${scr} mg/dL.`, (140 - age) * kg / (72 * scr) * (f ? 0.85 : 1), 0, "mL/min", `(140 − age) × weight ÷ (72 × SCr)${f ? " × 0.85" : ""}.`); },
    ({ int, pick, num }) => { const inch = int(61, 76), f = pick([true, false]);
      return num("Ideal body weight", `What is the ideal body weight of a ${f ? "female" : "male"} who is ${Math.floor(inch / 12)} ft ${inch % 12} in tall?`, (f ? 45.5 : 50) + 2.3 * (inch - 60), 1, "kg", `${f ? 45.5 : 50} kg + 2.3 × ${inch - 60} inches over 5 ft.`); },
    ({ int, num }) => { const ibw = int(50, 75), tbw = ibw + int(25, 60);
      return num("Adjusted body weight", `A patient has IBW ${ibw} kg and actual weight ${tbw} kg. What is the adjusted body weight?`, ibw + 0.4 * (tbw - ibw), 1, "kg", "IBW + 0.4 × (actual − IBW)."); },
    ({ int, num }) => { const kg = int(48, 130), cm = int(150, 195);
      return num("BMI", `Calculate the BMI of a person weighing ${kg} kg who is ${cm} cm tall.`, kg / (cm / 100) ** 2, 1, "kg/m²", "kg ÷ m²."); },
    ({ int, num }) => { const kg = int(20, 110), cm = int(115, 195);
      return num("BSA (Mosteller)", `Using the Mosteller formula, what is the BSA for ${cm} cm and ${kg} kg?`, Math.sqrt(cm * kg / 3600), 2, "m²", "√(height cm × weight kg ÷ 3600)."); },
    ({ int, pick, num }) => { const g = int(18, 96, 3), [n, sg] = pick([["polyethylene glycol 400", 1.13], ["glycerin", 1.26], ["propylene glycol", 1.04], ["mineral oil", 0.87]]);
      return num("Specific gravity", `A formula calls for ${g} g of ${n} (specific gravity ${sg}). How many mL should be measured?`, g / sg, 1, "mL", `mL = g ÷ SG = ${g} ÷ ${sg}.`); },
    ({ int, pick, num }) => { const pt = int(2, 9), [n, sg] = pick([["glycerin", 1.26], ["light liquid petrolatum", 0.85], ["syrup", 1.31]]);
      return num("Specific gravity", `What is the weight in pounds of ${pt} pints of ${n} (specific gravity ${sg})? Use 1 pint = 473 mL and 1 lb = 454 g.`, pt * 473 * sg / 454, 1, "lb", "mL × SG = grams; ÷ 454."); },
    ({ int, pick, num }) => { const c1 = pick([50, 70, 90, 95]), c2 = int(10, 40, 5), v2 = int(100, 1000, 50);
      return num("Dilution", `How many mL of ${c1}% alcohol are needed to prepare ${v2} mL of ${c2}% alcohol? Ignore volume contraction.`, c2 * v2 / c1, 1, "mL", "C1V1 = C2V2."); },
    ({ int, num }) => { const hi = int(10, 20), lo = int(1, 4), t = int(5, 9), q = int(60, 480, 30);
      return num("Alligation", `How many grams of ${hi}% ointment are needed, mixed with ${lo}% ointment, to make ${q} g of ${t}% ointment?`, q * (t - lo) / (hi - lo), 1, "g", `Fraction of the stronger = (${t} − ${lo}) ÷ (${hi} − ${lo}).`); },
    ({ int, pick, num }) => { const v = int(250, 1000, 50), h = pick([4, 6, 8, 10, 12, 24]);
      return num("Infusion rate", `${v} mL is to infuse over ${h} hours. What is the rate in mL/hr?`, v / h, 1, "mL/hr", "Volume ÷ time."); },
    ({ int, pick, num }) => { const v = int(500, 2000, 100), h = int(4, 12), gtt = pick([10, 15, 20, 60]);
      return num("Drip rate", `Infuse ${v} mL over ${h} hours with a ${gtt} gtt/mL set. How many drops per minute?`, v * gtt / (h * 60), 0, "gtt/min", "mL × gtt/mL ÷ minutes."); },
    ({ int, pick, num }) => { const kg = int(55, 110), d = pick([3, 5, 8, 10]), mg = pick([400, 800]);
      return num("Infusion by dose", `Dopamine ${mg} mg in 250 mL is ordered at ${d} mcg/kg/min for a ${kg}-kg patient. What is the rate in mL/hr?`, d * kg * 60 / (mg * 1000 / 250), 1, "mL/hr", `(dose × kg × 60) ÷ ${mg * 1000 / 250} mcg/mL.`); },
    ({ int, num }) => { const meq = int(10, 60, 5);
      return num("Milliequivalents", `How many mg of potassium chloride (MW 74.5) provide ${meq} mEq?`, meq * 74.5, 0, "mg", "Valence 1, so mg = mEq × 74.5."); },
    ({ int, pick, num }) => { const g = pick([0.45, 0.9, 3, 5]), v = int(250, 1000, 250);
      return num("Osmolarity", `What is the calculated osmolarity, in mOsm/L, of ${g}% sodium chloride (MW 58.5; 2 particles)? Assume complete dissociation; bag size is ${v} mL.`, g * 10 / 58.5 * 2 * 1000, 0, "mOsm/L", "(g/L ÷ MW) × particles × 1000. Bag size does not change concentration."); },
    ({ int, num }) => { const r = int(200, 5000, 100);
      return num("Ratio strength", `Express a 1:${r} solution in mg/mL.`, 1000 / r, 2, "mg/mL", `1 g in ${r} mL = 1000 mg ÷ ${r} mL.`); },
    ({ int, num }) => { const g = int(2, 20), v = int(50, 500, 25);
      return num("Percent strength", `${g} g of drug is dissolved to make ${v} mL. What is the percent w/v?`, g / v * 100, 2, "%", "g per 100 mL."); },
    ({ int, pick, num }) => { const ca = int(64, 92, 2) / 10, alb = pick([1.8, 2, 2.4, 2.8, 3.2]);
      return num("Corrected calcium", `Serum calcium is ${ca} mg/dL and albumin ${alb} g/dL. What is the corrected calcium?`, ca + 0.8 * (4 - alb), 1, "mg/dL", "Ca + 0.8 × (4 − albumin)."); },
    ({ int, num }) => { const na = int(125, 136), glu = int(300, 900, 25);
      return num("Corrected sodium", `Sodium is ${na} mEq/L with glucose ${glu} mg/dL. Using a factor of 1.6, what is the corrected sodium?`, na + 1.6 * (glu - 100) / 100, 1, "mEq/L", "Na + 1.6 × (glucose − 100) ÷ 100."); },
    ({ int, num }) => { const na = int(134, 146), cl = int(94, 108), b = int(10, 26);
      return num("Anion gap", `Calculate the anion gap: Na ${na}, Cl ${cl}, bicarbonate ${b} mEq/L.`, na - cl - b, 0, "mEq/L", "Na − (Cl + HCO3)."); },
    ({ int, num }) => { const wbc = int(8, 40) * 100, s = int(20, 60), b = int(1, 10);
      return num("ANC", `WBC is ${wbc} cells/mm³ with ${s}% segmented neutrophils and ${b}% bands. What is the ANC?`, wbc * (s + b) / 100, 0, "cells/mm³", "WBC × (segs + bands)."); },
    ({ int, pick, num }) => { const dose = pick([5, 7.5, 10, 15]), freq = pick([2, 3, 4]), days = int(5, 14);
      return num("Days' supply", `A suspension is taken ${dose} mL ${freq} times daily for ${days} days. What total volume should be dispensed?`, dose * freq * days, 0, "mL", "Dose × frequency × days."); },
    ({ int, pick, num }) => { const u = int(20, 80, 5), pen = 300;
      return num("Insulin supply", `A patient injects ${u} units of glargine daily from 3-mL U-100 pens, priming 2 units each day. How many pens are needed for 30 days?`, Math.ceil((u + 2) * 30 / pen), 0, "pens", `(${u} + 2) × 30 ÷ 300 units per pen, rounded up.`); },
    ({ int, num }) => { const kg = int(8, 30), d = int(40, 90, 5), c = 80;
      return num("Pediatric dose", `Amoxicillin ${d} mg/kg/day divided every 12 hours is ordered for a ${kg}-kg child. Using 400 mg/5 mL, how many mL per dose?`, kg * d / 2 / c, 1, "mL", "Daily mg ÷ 2 ÷ 80 mg/mL."); }
  ];

  w.RxCalc = { count: G.length, generate: (i, rng) => G[i % G.length](make(rng)) };
})(typeof window !== "undefined" ? window : globalThis);
