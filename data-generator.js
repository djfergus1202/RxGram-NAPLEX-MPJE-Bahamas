// Rx Coach — Deterministic Question Generator & Grader (Shared by Browser + Node Webservice)
// Builds 220 questions per NAPLEX exam, 10 per MPJE, and 10 per Bahamas Ch. 227 exam.
// Adapts calculation & EHR case formats with original patient scenarios and randomized parameters.
(function (W) {
  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function randInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function shuffle(rng, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function roundTo(val, decimals) {
    const f = Math.pow(10, decimals);
    return Math.round((val + Number.EPSILON) * f) / f;
  }

  function pickDeterministic(pool, count, seedKey) {
    const rng = seededRng(hashStr(seedKey));
    return shuffle(rng, pool).slice(0, Math.min(count, pool.length));
  }

  // Procedural numeric & structured case generators (original scenarios, deterministic per seed)
  const INITIALS = ["AL", "BR", "CM", "DK", "EP", "FG", "HJ", "JL", "KM", "LR", "MN", "NP", "RS", "ST", "TW", "VH"];
  const OILS = [
    { name: "wintergreen oil", sg: 1.18 },
    { name: "eucalyptus oil", sg: 0.91 },
    { name: "peppermint oil", sg: 0.90 },
    { name: "clove oil", sg: 1.04 },
    { name: "castor oil", sg: 0.96 },
    { name: "glycerin", sg: 1.25 },
    { name: "simple syrup", sg: 1.31 },
    { name: "mineral oil", sg: 0.85 }
  ];
  const LIQUIDS_G_TO_ML = [
    { name: "polyethylene glycol 400", sg: 1.13 },
    { name: "propylene glycol", sg: 1.04 },
    { name: "isopropyl alcohol 99%", sg: 0.79 },
    { name: "benzyl benzoate", sg: 1.12 },
    { name: "glycerin USP", sg: 1.25 },
    { name: "oleic acid", sg: 0.89 }
  ];

  function genAminoglycoside(rng) {
    const doseMgKg = pick(rng, [4, 5, 6, 7]);
    const wtLb = randInt(rng, 132, 220);
    const conc = pick(rng, [40, 80, 100]);
    const drug = pick(rng, ["gentamicin", "tobramycin"]);
    const kg = wtLb / 2.2;
    const totalMg = doseMgKg * kg;
    const ml = roundTo(totalMg / conc, 2);
    return {
      d: "Calculations & Tox",
      cite: "Calc:IV-Dose",
      type: "numeric",
      decimals: 2,
      unit: "mL",
      tol: 0.02,
      numAns: ml,
      q: `An order calls for ${doseMgKg} mg/kg of IV ${drug}. How many milliliters of a vial containing ${conc} mg/${drug === "gentamicin" ? "mL" : "mL"} should be drawn for a ${wtLb}-pound patient? (Round to the nearest TWO DECIMAL PLACES; enter numeric value only.)`,
      r: `Weight = ${wtLb} lb ÷ 2.2 = ${kg.toFixed(2)} kg. Dose = ${doseMgKg} mg/kg × ${kg.toFixed(2)} kg = ${totalMg.toFixed(1)} mg. Volume = ${totalMg.toFixed(1)} mg ÷ ${conc} mg/mL = ${ml.toFixed(2)} mL.`
    };
  }

  function genLipidEmulsion(rng) {
    const pt = pick(rng, INITIALS);
    const age = randInt(rng, 38, 76);
    const wt = randInt(rng, 58, 96);
    const pct = pick(rng, [10, 20]);
    const kcalPerMl = pct === 10 ? 1.1 : 2.0;
    const doseKcal = pick(rng, [440, 550, 660, 720, 800, 900, 1000]);
    const ml = roundTo(doseKcal / kcalPerMl, 0);
    return {
      d: "Calculations & Tox",
      cite: "Calc:PN-Lipids",
      type: "numeric",
      decimals: 0,
      unit: "mL",
      tol: 1,
      numAns: ml,
      q: `${pt} is a ${age}-year-old patient (${wt} kg) receiving parenteral nutrition with separate lipid infusions. The team orders ${doseKcal} kcal per lipid dose using a ${pct}% IV lipid emulsion. How many milliliters of ${pct}% lipid emulsion are required per dose? (Round to the nearest WHOLE number.)`,
      r: `${pct}% lipid emulsion provides ${kcalPerMl} kcal/mL. Volume = ${doseKcal} kcal ÷ ${kcalPerMl} kcal/mL = ${(doseKcal / kcalPerMl).toFixed(1)} → ${ml} mL.`
    };
  }

  function genOsmolarity(rng) {
    const solutes = [
      { name: "NaCl", mw: 58.5, i: 2, pcts: [0.45, 0.9, 1.8, 3, 5] },
      { name: "KCl", mw: 74.5, i: 2, pcts: [0.5, 1, 2] },
      { name: "Dextrose monohydrate", mw: 198, i: 1, pcts: [5, 10, 20, 50] }
    ];
    const s = pick(rng, solutes);
    const pct = pick(rng, s.pcts);
    const gPerL = pct * 10;
    const raw = (gPerL / s.mw) * 1000 * s.i;
    const ans = Math.round(raw);
    return {
      d: "Calculations & Tox",
      cite: "Calc:mOsm/L",
      type: "numeric",
      decimals: 0,
      unit: "mOsm/L",
      tol: 2,
      numAns: ans,
      q: `What is the calculated osmolarity (in mOsm/L) of a ${pct}% ${s.name} solution (MW = ${s.mw}; dissociation factor i = ${s.i})? (Round to the nearest WHOLE number.)`,
      r: `${pct}% w/v = ${gPerL} g/L. mOsm/L = (${gPerL} × 1000 ÷ ${s.mw}) × ${s.i} = ${raw.toFixed(1)} → ${ans} mOsm/L.`
    };
  }

  function genAminoAcidVolume(rng) {
    const pt = pick(rng, INITIALS);
    const age = randInt(rng, 29, 74);
    const wtLb = randInt(rng, 132, 264);
    const gKg = pick(rng, [1.0, 1.2, 1.4, 1.5]);
    const aaPct = pick(rng, [8.5, 10, 15]);
    const kg = wtLb / 2.2;
    const gProt = kg * gKg;
    const rawMl = (gProt / aaPct) * 100;
    const ans = Math.round(rawMl);
    return {
      d: "Calculations & Tox",
      cite: "Calc:PN-AA",
      type: "numeric",
      decimals: 0,
      unit: "mL",
      tol: 2,
      numAns: ans,
      q: `${pt} is a ${age}-year-old adult (${wtLb} lb) starting parenteral nutrition postoperatively with a goal of ${gKg} g/kg/day of protein. How many milliliters of Aminosyn ${aaPct}% should be compounded into the daily bag? (Round to the nearest WHOLE number.)`,
      r: `Weight = ${wtLb} ÷ 2.2 = ${kg.toFixed(2)} kg. Protein = ${kg.toFixed(2)} × ${gKg} = ${gProt.toFixed(1)} g. Volume = (${gProt.toFixed(1)} g ÷ ${aaPct} g) × 100 mL = ${rawMl.toFixed(1)} → ${ans} mL.`
    };
  }

  function genPnProteinReduction(rng) {
    const pt = pick(rng, INITIALS);
    const inchesOver5ft = randInt(rng, 8, 14);
    const ft = Math.floor((60 + inchesOver5ft) / 12);
    const remIn = (60 + inchesOver5ft) % 12;
    const wtLb = randInt(rng, 210, 275);
    const rate = pick(rng, [95, 105, 110, 115, 120]);
    const aaPct = pick(rng, [4.2, 4.5, 4.8, 5.0]);
    const goalGKg = pick(rng, [1.0, 1.2]);
    const ibw = 50 + 2.3 * inchesOver5ft;
    const totalVol = rate * 24;
    const currentG = (totalVol * aaPct) / 100;
    const goalG = ibw * goalGKg;
    const diff = Math.max(1, Math.round(currentG - goalG));
    return {
      d: "Calculations & Tox",
      cite: "Calc:PN-IBW",
      type: "numeric",
      decimals: 0,
      unit: "g",
      tol: 2,
      numAns: diff,
      q: `${pt} is a male ICU patient (${ft}'${remIn}", ${wtLb} lb) receiving a 3-in-1 PN at ${rate} mL/hr containing ${aaPct}% w/v amino acids. The prescriber adjusts the protein target to ${goalGKg} g/kg IBW/day. By how many grams should the daily protein content be reduced? (Round to the nearest WHOLE number.)`,
      r: `Current volume = ${rate} × 24 = ${totalVol} mL → ${currentG.toFixed(1)} g protein. Male IBW = 50 + 2.3(${inchesOver5ft}) = ${ibw.toFixed(1)} kg. Goal = ${ibw.toFixed(1)} × ${goalGKg} = ${goalG.toFixed(1)} g. Reduction = ${currentG.toFixed(1)} − ${goalG.toFixed(1)} ≈ ${diff} g.`
    };
  }

  function genNicuIndomethacin(rng) {
    const pt = pick(rng, INITIALS);
    const lb = randInt(rng, 2, 4);
    const oz = randInt(rng, 2, 14);
    const totalLb = lb + oz / 16;
    const kg = totalLb / 2.2;
    const doseMgKg = pick(rng, [0.1, 0.2]);
    const doses = 3;
    const totalMg = roundTo(kg * doseMgKg * doses, 1);
    return {
      d: "Calculations & Tox",
      cite: "Calc:NICU-PDA",
      type: "numeric",
      decimals: 1,
      unit: "mg",
      tol: 0.1,
      numAns: totalMg,
      ehrCase: {
        header: `NICU Chart — Patient ${pt}`,
        sections: [
          ["Summary", `4-day-old preterm neonate (29 weeks gestation) evaluated for symptomatic patent ductus arteriosus (PDA) with feeding intolerance.`],
          ["Vitals & Anthropometrics", `BP 58/26 mmHg • HR 168 bpm • RR 42 bpm • O₂ Sat 95% RA • Wt ${lb} lb ${oz} oz`],
          ["Labs", `BUN 13 mg/dL • SCr 0.6 mg/dL • Platelets 195,000/mm³`],
          ["Order", `Indomethacin IV ${doseMgKg} mg/kg × ${doses} doses administered 12 hours apart for pharmacologic closure.`]
        ]
      },
      q: `If all ${doses} doses are administered, how many total milligrams of indomethacin will this infant receive? (Round to the nearest TENTH.)`,
      r: `Weight = ${lb} lb + (${oz}/16) lb = ${totalLb.toFixed(3)} lb ÷ 2.2 = ${kg.toFixed(3)} kg. Total = ${kg.toFixed(3)} kg × ${doseMgKg} mg/kg × ${doses} doses = ${(kg * doseMgKg * doses).toFixed(2)} → ${totalMg.toFixed(1)} mg.`
    };
  }

  function genApothecarySG(rng) {
    const pints = pick(rng, [1, 2, 3, 4]);
    const oil = pick(rng, OILS);
    const ml = pints * 473;
    const grams = ml * oil.sg;
    const lbs = roundTo(grams / 454, 1);
    return {
      d: "Calculations & Tox",
      cite: "Calc:SG-lb",
      type: "numeric",
      decimals: 1,
      unit: "lb",
      tol: 0.1,
      numAns: lbs,
      q: `What is the weight in pounds of ${pints} pint${pints > 1 ? "s" : ""} of ${oil.name} (SG = ${oil.sg})? (Use 1 pt = 473 mL, 1 lb = 454 g; round to the nearest TENTH.)`,
      r: `Volume = ${pints} × 473 mL = ${ml} mL. Mass = ${ml} × ${oil.sg} = ${grams.toFixed(1)} g. Pounds = ${grams.toFixed(1)} ÷ 454 = ${(grams / 454).toFixed(2)} → ${lbs.toFixed(1)} lb.`
    };
  }

  function genLiquidSgMl(rng) {
    const liq = pick(rng, LIQUIDS_G_TO_ML);
    const g = pick(rng, [45, 75, 120, 180, 225, 300, 450]);
    const ml = roundTo(g / liq.sg, 1);
    return {
      d: "Calculations & Tox",
      cite: "Calc:SG-mL",
      type: "numeric",
      decimals: 1,
      unit: "mL",
      tol: 0.2,
      numAns: ml,
      q: `A compounding formula calls for ${g} g of ${liq.name} (specific gravity = ${liq.sg}). How many milliliters should be measured? (Round to the nearest TENTH.)`,
      r: `mL = g ÷ SG = ${g} ÷ ${liq.sg} = ${(g / liq.sg).toFixed(2)} → ${ml.toFixed(1)} mL.`
    };
  }

  function genTpnCaPhos(rng) {
    const finalVolMl = pick(rng, [1000, 1500, 2000]);
    const finalVolL = finalVolMl / 1000;
    const caMl = pick(rng, [10, 12, 15, 20]);
    const caConc = 0.465; // mEq/mL calcium gluconate
    const po4Mmol = pick(rng, [15, 18, 21, 24, 30]);
    const caMeqTotal = caMl * caConc;
    const po4MeqTotal = po4Mmol * 2; // 1 mmol PO4 = 2 mEq PO4
    const sumPerL = Math.round((caMeqTotal + po4MeqTotal) / finalVolL);
    return {
      d: "Calculations & Tox",
      cite: "Calc:TPN-CaPO4",
      type: "numeric",
      decimals: 0,
      unit: "mEq/L",
      tol: 1,
      numAns: sumPerL,
      tpnForm: {
        facility: "Rx Coach Medical Center — Specialty Pharmacy",
        aa: "10% — 800 mL",
        dex: "70% — 450 mL",
        finalVol: `${finalVolMl} mL (QS AD SWFI)`,
        electrolytes: [
          ["Calcium gluconate 0.465 mEq/mL", `${caMl} mL`],
          ["Magnesium sulfate 4 mEq/mL", "16 mEq"],
          ["Potassium chloride 2 mEq/mL", "20 mEq"],
          ["Sodium phosphate 3 mmol/mL", `${po4Mmol} mmol`],
          ["Trace elements", "4 mL"],
          ["Multivitamin", "10 mL"]
        ],
        additives: "Famotidine 10 mg • Vitamin K 0.5 mg • Cyclic over 24 hrs"
      },
      q: `What is the calcium-phosphate sum (in mEq/L) for this parenteral nutrition order? (Use 1 mmol phosphate = 2 mEq phosphate; round to the nearest WHOLE number.)`,
      r: `Ca²⁺ = ${caMl} mL × ${caConc} mEq/mL = ${caMeqTotal.toFixed(2)} mEq. PO₄ = ${po4Mmol} mmol × 2 = ${po4MeqTotal} mEq. Total = ${(caMeqTotal + po4MeqTotal).toFixed(2)} mEq ÷ ${finalVolL} L = ${((caMeqTotal + po4MeqTotal) / finalVolL).toFixed(2)} → ${sumPerL} mEq/L.`
    };
  }

  function genRxCardAmox(rng) {
    const wtKg = randInt(rng, 10, 22);
    const strength = pick(rng, [
      { label: "250 mg / 5 mL", mgPerMl: 50 },
      { label: "400 mg / 5 mL", mgPerMl: 80 }
    ]);
    const doseMl = pick(rng, [5, 7.5, 10]);
    const freq = pick(rng, [{ label: "BID", times: 2 }, { label: "TID", times: 3 }]);
    const dailyMg = doseMl * strength.mgPerMl * freq.times;
    const mgKgDay = Math.round(dailyMg / wtKg);
    return {
      d: "Calculations & Tox",
      cite: "Calc:Rx-Peds",
      type: "numeric",
      decimals: 0,
      unit: "mg/kg/day",
      tol: 1,
      numAns: mgKgDay,
      rxCard: {
        clinic: "Rx Coach Pediatrics Clinic",
        patient: `Pediatric Patient • Wt: ${wtKg} kg`,
        rx: `Amoxicillin ${strength.label} oral suspension`,
        sig: `Give ${doseMl} mL PO ${freq.label} × 10 days`,
        disp: `${doseMl * freq.times * 10} mL • Refills: 0`
      },
      q: `Based on the prescription card above, what daily dose (in mg/kg/day) is this child receiving? (Round to the nearest WHOLE number.)`,
      r: `Each dose = ${doseMl} mL × ${strength.mgPerMl} mg/mL = ${doseMl * strength.mgPerMl} mg. Daily dose = ${doseMl * strength.mgPerMl} × ${freq.times} = ${dailyMg} mg/day. Divided by ${wtKg} kg = ${(dailyMg / wtKg).toFixed(1)} → ${mgKgDay} mg/kg/day.`
    };
  }

  const RICH_CASES = [
    {
      d: "Neuro & Psych",
      cite: "EHR:5:4",
      type: "mcq",
      ehrCase: {
        header: "Emergency Dept Chart — 41F Acute Seizure",
        sections: [
          ["History", "Brought in after witnessed generalized seizure. Recently abruptly stopped heavy alcohol intake."],
          ["PMH / SH", "Major depressive disorder • Alcohol use (8–10 drinks/day × 6 yrs) • Tobacco 1 ppd"],
          ["Allergies / Meds", "NKDA • Sertraline 50 mg PO daily"],
          ["Vitals", "BP 108/66 • HR 112 bpm • RR 16 • O₂ 95% RA • T 99.0°F • Wt 65 kg"],
          ["Labs", "Glu 138 • Na 140 • K 3.2 • Cl 105 • HCO₃ 16 • Mg 1.4 • AST 240 • ALT 148 • Alb 2.9 • INR 1.4"],
          ["A&P", "Acute alcohol withdrawal: start symptom-triggered diazepam IV and admit."]
        ]
      },
      q: "Which adjunct medication is most appropriate to initiate immediately to prevent Wernicke encephalopathy?",
      opts: ["Albumin IV", "Lactulose PO", "Phytonadione IV", "Terlipressin IV", "Thiamine IV"],
      a: 4,
      r: "High-dose IV thiamine (Vitamin B1) must be given immediately—ideally before dextrose—in alcohol withdrawal to prevent Wernicke encephalopathy."
    },
    {
      d: "Infectious Disease",
      cite: "ID:Pertussis",
      type: "mcq",
      q: "An under-immunized 2-year-old presents with paroxysmal coughing spells followed by an inspiratory 'whoop' and posttussive emesis. Which vaccine would most likely have prevented this illness?",
      opts: ["DTaP", "Havrix (HepA)", "Menveo (MenACWY)", "MMR", "Prevnar 20 (PCV20)"],
      a: 0,
      r: "This classic presentation is pertussis (Bordetella pertussis). DTaP protects infants and children under 7 years against diphtheria, tetanus, and acellular pertussis."
    },
    {
      d: "Endocrine & Renal",
      cite: "GI:PERT",
      type: "mcq",
      q: "A patient with chronic pancreatitis is prescribed uncoated pancrelipase tablets (Viokace) for steatorrhea. Which counseling point is MOST important for efficacy?",
      opts: ["Take on an empty stomach at bedtime", "Co-administer with a proton pump inhibitor (PPI)", "Chew tablets thoroughly with orange juice", "Refrigerate unopened bottle at 2–8°C", "Avoid taking with meals"],
      a: 1,
      r: "Viokace is an uncoated pancreatic enzyme formulation that is inactivated by gastric acid unless taken WITH a PPI (and always with meals/snacks)."
    },
    {
      d: "Infectious Disease",
      cite: "Renal:Cefepime",
      type: "mcq",
      renalTable: {
        title: "Cefepime Renal Dosing — Pseudomonal Sepsis",
        labs: "68M • Wt 72 kg (IBW 68 kg) • SCr 2.6 mg/dL • Cockcroft-Gault CrCl ≈ 28 mL/min",
        headers: ["CrCl (mL/min)", "Regimen"],
        rows: [
          ["> 60", "2 g IV q8h"],
          ["30 – 60", "2 g IV q12h"],
          ["11 – 29", "2 g IV q24h"],
          ["< 11", "1 g IV q24h"]
        ]
      },
      q: "Based on the patient's estimated CrCl and the institutional dosing table above, which cefepime regimen is most appropriate?",
      opts: ["2 g IV q8h", "2 g IV q12h", "2 g IV q24h", "1 g IV q24h", "Hold cefepime permanently"],
      a: 2,
      r: "CrCl ≈ [(140 − 68) × 68] ÷ (72 × 2.6) ≈ 26 mL/min (range 11–29 mL/min). Cefepime should be dosed at 2 g IV q24h to prevent neurotoxicity (encephalopathy/myoclonus)."
    },
    {
      d: "Cardiovascular",
      cite: "EHR:HF-ARNI",
      type: "mcq",
      ehrCase: {
        header: "Cardiology Clinic — 62M HFrEF Follow-Up",
        sections: [
          ["PMH", "HFrEF (LVEF 30%), HTN, Dyslipidemia"],
          ["Current Meds", "Lisinopril 20 mg PO daily, Carvedilol 25 mg BID, Spironolactone 25 mg daily, Dapagliflozin 10 mg daily"],
          ["Vitals / Labs", "BP 126/78 • HR 64 • K⁺ 4.4 mEq/L • SCr 1.1 mg/dL • eGFR 72"],
          ["Plan", "Transition ACE inhibitor to sacubitril/valsartan (Entresto)."]
        ]
      },
      q: "What washout period is mandatory after the last dose of lisinopril before initiating sacubitril/valsartan?",
      opts: ["No washout needed", "12 hours", "24 hours", "36 hours", "7 days"],
      a: 3,
      r: "A strict 36-hour washout is required when switching between an ACE inhibitor and sacubitril/valsartan (ARNI) to minimize the risk of life-threatening angioedema."
    }
  ];

  // Build EXACTLY 220 deterministic questions per NAPLEX exam
  function buildNaplex220(key, focusDomain) {
    const rng = seededRng(hashStr(key + "_220"));
    const qs = [];

    // 1. Include full clinical NAPLEX bank (prioritize focusDomain first)
    const domBank = shuffle(rng, (W.NAPLEX_BANK || []).filter(q => q.d === focusDomain));
    const othBank = shuffle(rng, (W.NAPLEX_BANK || []).filter(q => q.d !== focusDomain));
    qs.push(...domBank, ...othBank);

    // 2. Include all rich adapted clinical cases (A–E, EHR, Renal Table)
    qs.push(...shuffle(rng, RICH_CASES));

    // 3. Fill to EXACTLY 220 with diverse procedural calculations & clinical variants
    const generators = [
      genAminoglycoside,
      genLipidEmulsion,
      genOsmolarity,
      genAminoAcidVolume,
      genPnProteinReduction,
      genNicuIndomethacin,
      genApothecarySG,
      genLiquidSgMl,
      genTpnCaPhos,
      genRxCardAmox
    ];

    let idx = 0;
    let genIdx = 0;
    while (qs.length < 220) {
      // Mix ~60% rich numeric/visual calcs & ~40% varied bank review items
      if (idx % 5 < 3) {
        qs.push(generators[genIdx % generators.length](rng));
        genIdx++;
      } else {
        const base = pick(rng, W.NAPLEX_BANK || []);
        if (base) {
          qs.push(Object.assign({}, base, { cite: `${base.cite} • R${qs.length + 1}` }));
        } else {
          qs.push(generators[genIdx % generators.length](rng));
          genIdx++;
        }
      }
      idx++;
    }

    // Tag with sequential id for tracking
    return qs.slice(0, 220).map((item, i) => Object.assign({ id: `${key}-Q${i + 1}` }, item));
  }

  function buildBahamas(key, part, count) {
    const n = count || 10;
    const bank = W.BAHAMAS_BANK || [];
    const partPool = bank.filter(q => q.p === part);
    const otherPool = bank.filter(q => q.p !== part);
    const primary = pickDeterministic(partPool, Math.min(4, partPool.length), key + "_p");
    const rest = pickDeterministic(otherPool, n - primary.length, key + "_o");
    return [...primary, ...rest].map((item, i) => Object.assign({ id: `${key}-Q${i + 1}`, type: "mcq" }, item));
  }

  function buildMpje(key, code, count) {
    const n = count || 10;
    const stPool = (W.STATE_MPJE_SPECIFIC && W.STATE_MPJE_SPECIFIC[code]) || [];
    const sp = pickDeterministic(stPool, Math.min(3, stPool.length), key + "_s");
    const fed = pickDeterministic(W.FEDERAL_MPJE_BANK || [], n - sp.length, key + "_f");
    return [...sp, ...fed].map((item, i) => Object.assign({ id: `${key}-Q${i + 1}`, type: "mcq" }, item));
  }

  function gradeAnswer(question, answer) {
    if (!question || answer === undefined || answer === null || answer === "") return false;
    if (question.type === "numeric") {
      const cleaned = String(answer).replace(/,/g, "").trim();
      const parsed = Number(cleaned);
      if (Number.isNaN(parsed)) return false;
      const tol = typeof question.tol === "number" ? question.tol : 0.05;
      return Math.abs(parsed - Number(question.numAns)) <= tol;
    }
    return Number(answer) === Number(question.a);
  }

  W.RX_GEN = {
    buildNaplex220,
    buildBahamas,
    buildMpje,
    gradeAnswer,
    hashStr,
    seededRng
  };
})(window);
