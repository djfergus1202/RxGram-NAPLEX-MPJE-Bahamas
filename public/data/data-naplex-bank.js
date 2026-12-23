// NAPLEX 2025/2026 Clinical & Calculations Bank — Powers 200 Distinct Exams
window.NAPLEX_DOMAINS = [
  "Cardiovascular",
  "Infectious Disease",
  "Endocrine & Renal",
  "Neuro & Psych",
  "Rheum, Heme & Onc",
  "Calculations & Tox"
];

window.NAPLEX_BANK = [
  // Cardiovascular
  { d: "Cardiovascular", cite: "1:1:4", q: "ACC/AHA Stage 1 hypertension is defined as:", opts: ["<120/80 mmHg", "120–129/<80 mmHg", "130–139/80–89 mmHg", "≥140/90 mmHg"], a: 2, r: "Stage 1 HTN is 130–139/80–89 mmHg; Stage 2 is ≥140/90 mmHg." },
  { d: "Cardiovascular", cite: "1:1:9", q: "Preferred 4th agent for resistant HTN per PATHWAY-2:", opts: ["Clonidine", "Spironolactone", "Hydralazine", "Atenolol"], a: 1, r: "Spironolactone 25–50 mg daily is preferred for resistant hypertension." },
  { d: "Cardiovascular", cite: "1:1:10", q: "Which antihypertensive is safe in pregnancy?", opts: ["Lisinopril", "Losartan", "Labetalol", "Olmesartan"], a: 2, r: "Labetalol, nifedipine, and methyldopa are safe; ACEi/ARBs are contraindicated." },
  { d: "Cardiovascular", cite: "1:1:12", q: "Initial BP lowering goal in the 1st hour of hypertensive emergency:", opts: ["Normalize immediately", "Reduce 10–20%", "Reduce 50%", "No reduction"], a: 1, r: "Lower BP 10–20% in the first hour using IV nicardipine or labetalol." },
  { d: "Cardiovascular", cite: "1:2:3", q: "Mandatory washout when switching ACEi to sacubitril/valsartan:", opts: ["12 hours", "24 hours", "36 hours", "72 hours"], a: 2, r: "36-hour washout prevents angioedema." },
  { d: "Cardiovascular", cite: "1:2:5", q: "Oral loop diuretic equivalent to furosemide 40 mg PO:", opts: ["Bumetanide 1 mg", "Bumetanide 4 mg", "Torsemide 5 mg", "Torsemide 80 mg"], a: 0, r: "Furosemide 40 mg PO = Bumetanide 1 mg = Torsemide 20 mg." },
  { d: "Cardiovascular", cite: "1:2:8", q: "Which agent should be avoided in HFrEF?", opts: ["Carvedilol", "Empagliflozin", "Verapamil", "Spironolactone"], a: 2, r: "Non-DHP CCBs (verapamil/diltiazem), NSAIDs, TZDs, saxagliptin/alogliptin worsen HFrEF." },
  { d: "Cardiovascular", cite: "1:3:4", q: "Apixaban reduces to 2.5 mg BID in AFib if ≥2 of:", opts: ["Age≥75, Wt≤70, SCr≥1.2", "Age≥80, Wt≤60, SCr≥1.5", "Age≥85, Wt≤50, SCr≥2.0", "CrCl<50 alone"], a: 1, r: "Age ≥80, Weight ≤60 kg, SCr ≥1.5 mg/dL." },
  { d: "Cardiovascular", cite: "1:3:5", q: "Rivaroxaban 20 mg daily for AFib MUST be taken:", opts: ["On empty stomach AM", "With the evening meal", "Crushed in juice", "Every 12 hours"], a: 1, r: "Evening meal maximizes bioavailability of rivaroxaban 15 mg and 20 mg." },
  { d: "Cardiovascular", cite: "1:3:7", q: "Edoxaban should be avoided in AFib if CrCl is:", opts: ["<30", "30–50", "50–70", ">95 mL/min"], a: 3, r: "Reduced efficacy due to increased clearance when CrCl >95 mL/min." },
  { d: "Cardiovascular", cite: "1:3:9", q: "Specific reversal agent for dabigatran:", opts: ["Andexanet alfa", "Idarucizumab", "Vitamin K", "Protamine"], a: 1, r: "Idarucizumab (Praxbind) 5 g IV reverses dabigatran." },
  { d: "Cardiovascular", cite: "1:4:2", q: "UFH weight-based bolus and infusion for VTE treatment:", opts: ["60 U/kg, 12 U/kg/hr", "80 U/kg, 18 U/kg/hr", "100 U/kg, 20 U/kg/hr", "5000 U SC q8h"], a: 1, r: "80/18 for VTE; 60/12 (4k/1k caps) for ACS." },
  { d: "Cardiovascular", cite: "1:4:5", q: "Enoxaparin VTE treatment adjustment when CrCl <30 mL/min:", opts: ["1 mg/kg q12h", "1 mg/kg q24h", "30 mg daily", "Contraindicated"], a: 1, r: "Reduce frequency to 1 mg/kg SC q24h." },
  { d: "Cardiovascular", cite: "1:4:14", q: "Major bleeding on warfarin with INR 8.0 requires:", opts: ["Hold 1 dose", "Vit K 2.5 mg PO", "Vit K 10 mg IV + 4F-PCC", "Idarucizumab"], a: 2, r: "Life-threatening warfarin bleed requires IV Vit K 10 mg + 4F-PCC." },
  { d: "Cardiovascular", cite: "1:4:16", q: "Preferred management for suspected HIT (platelets down >50% days 5–14):", opts: ["Switch to enoxaparin", "Start warfarin alone", "Stop all heparin, start argatroban", "Continue UFH"], a: 2, r: "Stop all heparin products and initiate a DTI (argatroban/bivalirudin) or fondaparinux." },

  // Infectious Disease
  { d: "Infectious Disease", cite: "2:1:3", q: "First-line outpatient CAP regimen for healthy adult:", opts: ["Amoxicillin 1 g TID", "Cefepime IV", "Meropenem", "Linezolid"], a: 0, r: "Amoxicillin 1 g TID or doxycycline 100 mg BID × 5–7 days." },
  { d: "Infectious Disease", cite: "2:1:7", q: "Anti-pseudomonal β-lactam for HAP/VAP:", opts: ["Ceftriaxone", "Ertapenem", "Cefepime", "Azithromycin"], a: 2, r: "Cefepime 2 g IV q8h or pip/tazo 4.5 g IV q6h covers Pseudomonas." },
  { d: "Infectious Disease", cite: "2:2:3", q: "IDSA-preferred initial therapy for non-severe C. difficile:", opts: ["PO metronidazole", "Fidaxomicin 200 mg BID × 10d", "IV vancomycin", "Clindamycin"], a: 1, r: "Fidaxomicin preferred (PO vancomycin 125 mg QID alternative)." },
  { d: "Infectious Disease", cite: "2:2:4", q: "Fulminant C. difficile regimen:", opts: ["Fidaxo alone", "PO/NG vanco 500 mg QID + IV metronidazole 500 mg q8h", "IV vanco alone", "Ciprofloxacin"], a: 1, r: "High-dose PO/NG vancomycin + IV metronidazole ± retention enema." },
  { d: "Infectious Disease", cite: "2:3:1", q: "HBV marker proving immunity from vaccination alone:", opts: ["HBsAg (+)", "Anti-HBs (+) alone", "Anti-HBc (+) alone", "HBeAg (+)"], a: 1, r: "Anti-HBs (+) alone indicates vaccine-induced immunity." },
  { d: "Infectious Disease", cite: "2:3:8", q: "Which biologic carries high risk of HBV reactivation requiring screening?", opts: ["Rituximab", "Erenumab", "Dupilumab", "Ranibizumab"], a: 0, r: "Screen ALL patients for HBV prior to rituximab or chemotherapy." },
  { d: "Infectious Disease", cite: "2:4:2", q: "HCV regimen safe in severe CKD (8 wks non-cirrhotic):", opts: ["Epclusa", "Mavyret", "Ribavirin", "Interferon"], a: 1, r: "Mavyret is OK in severe CKD; avoid in decompensated cirrhosis." },
  { d: "Infectious Disease", cite: "2:5:4", q: "Mandatory screening before starting abacavir (Triumeq):", opts: ["HLA-B*1502", "HLA-B*5701", "HLA-B*5801", "G6PD"], a: 1, r: "HLA-B*5701 negative required to prevent hypersensitivity." },
  { d: "Infectious Disease", cite: "2:5:8", q: "PrEP option NOT approved for receptive vaginal sex:", opts: ["Truvada", "Descovy", "Apretude", "All are approved"], a: 1, r: "Descovy (TAF/FTC) is not approved for receptive vaginal sex." },
  { d: "Infectious Disease", cite: "2:5:10", q: "HIV PEP initiation window and total duration:", opts: ["24h / 7d", "72h / 28d", "7d / 14d", "48h / 60d"], a: 1, r: "Start within 72 hours for 28 days." },
  { d: "Infectious Disease", cite: "2:5:11", q: "CD4 cutoff to start PCP prophylaxis with TMP/SMX:", opts: ["<500", "<350", "<200", "<50"], a: 2, r: "PCP <200; Toxo <100 (+IgG+); MAC <50 (azithromycin weekly)." },
  { d: "Infectious Disease", cite: "2:6:5", q: "Antibiotic added for meningitis in patients >50 yrs old:", opts: ["Doxycycline", "Ampicillin", "Metronidazole", "Azithromycin"], a: 1, r: "Ampicillin 2 g IV q4h covers Listeria monocytogenes." },
  { d: "Infectious Disease", cite: "2:6:7", q: "Optimal timing for dexamethasone in suspected pneumococcal meningitis:", opts: ["15–20 min before or with 1st abx", "48h after abx", "Only at discharge", "Never"], a: 0, r: "Give before or concurrently with the 1st antibiotic dose." },
  { d: "Infectious Disease", cite: "2:7:4", q: "First-line empiric therapy for candidemia:", opts: ["Fluconazole PO", "Echinocandin IV", "Amphotericin B PO", "Terbinafine"], a: 1, r: "Echinocandin × 14 days from first negative culture + remove lines." },
  { d: "Infectious Disease", cite: "2:8:5", q: "Avoid nitrofurantoin when CrCl is below:", opts: ["60", "50", "30", "15"], a: 2, r: "Avoid if CrCl <30 mL/min and never use for pyelonephritis." },

  // Endocrine & Renal
  { d: "Endocrine & Renal", cite: "3:1:2", q: "Metformin max dose and renal hold threshold:", opts: ["1000 mg / eGFR<60", "2000 mg / eGFR<30", "3000 mg / eGFR<15", "2000 mg / eGFR<45"], a: 1, r: "Max 2000 mg/day; monitor B12; hold if eGFR <30." },
  { d: "Endocrine & Renal", cite: "3:1:3", q: "Unique risk of SGLT2 inhibitors:", opts: ["Severe weight gain", "Euglycemic DKA", "Thyroid C-cell tumors", "Agranulocytosis"], a: 1, r: "SGLT2i carry risk for GTIs and euglycemic DKA." },
  { d: "Endocrine & Renal", cite: "3:1:4", q: "BBW for GLP-1 receptor agonists:", opts: ["Hepatotoxicity", "Medullary thyroid carcinoma / MEN2", "Lactic acidosis", "SJS/TEN"], a: 1, r: "Thyroid C-cell tumor BBW." },
  { d: "Endocrine & Renal", cite: "3:2:1", q: "DKA glucose, pH, HCO₃, and AG criteria:", opts: ["≥200, <7.3, <18, >12", ">600, >7.3, >18, <12", ">180, <7.4, <24, >8", ">400, <7.0, <10, >20"], a: 0, r: "DKA: glucose ≥200 (or known diabetes), ketosis, and pH <7.3 or HCO₃ <18 (2024 consensus)." },
  { d: "Endocrine & Renal", cite: "3:2:4", q: "Hold insulin in DKA if serum K⁺ is below:", opts: ["5.0", "4.0", "3.3", "2.0"], a: 2, r: "Hold insulin & give K⁺ 20–40 mEq/hr when K⁺ <3.3 mEq/L." },
  { d: "Endocrine & Renal", cite: "6:1:2", q: "Lab profile of prerenal AKI:", opts: ["FeNa <1%, BUN:SCr >20:1", "FeNa >2%, BUN:SCr 10:1", "FeNa 5%, UNa 60", "Normal SCr"], a: 0, r: "Prerenal kidneys aggressively retain sodium (FeNa <1%)." },
  { d: "Endocrine & Renal", cite: "6:2:2", q: "FIRST drug pushed in hyperkalemia with peaked T waves:", opts: ["Insulin IV", "Calcium gluconate IV", "Lokelma", "Furosemide"], a: 1, r: "Stabilizes cardiac membrane in 1–3 minutes." },
  { d: "Endocrine & Renal", cite: "6:2:3", q: "Agents that SHIFT K⁺ into cells:", opts: ["Insulin + D50W and albuterol", "Furosemide", "Patiromer", "Calcium"], a: 0, r: "Onset 15–30 min; does not eliminate K⁺ from body." },

  // Neuro & Psych
  { d: "Neuro & Psych", cite: "4:1:3", q: "First-line ASM for absence seizures:", opts: ["Carbamazepine", "Ethosuximide", "Phenytoin", "Gabapentin"], a: 1, r: "Ethosuximide blocks T-type Ca²⁺ channels." },
  { d: "Neuro & Psych", cite: "4:1:5", q: "Key reason lamotrigine requires slow titration:", opts: ["Nephrotoxicity", "SJS/TEN rash risk", "Hyperkalemia", "Thyroid storm"], a: 1, r: "Slow titration prevents SJS/TEN; valproate doubles levels." },
  { d: "Neuro & Psych", cite: "4:1:6", q: "Safest ASM in pregnancy:", opts: ["Valproic acid", "Levetiracetam", "Phenobarbital", "Topiramate"], a: 1, r: "Levetiracetam is preferred; valproate is highly teratogenic." },
  { d: "Neuro & Psych", cite: "4:1:7", q: "Test required in Asian patients before carbamazepine:", opts: ["HLA-B*5701", "HLA-B*1502", "HLA-B*5801", "CYP2C9"], a: 1, r: "HLA-B*1502 predicts CBZ/PHT SJS/TEN." },
  { d: "Neuro & Psych", cite: "4:2:1", q: "Alteplase window and BP cutoff for ischemic stroke:", opts: ["≤4.5h, <185/110", "≤12h, <220/120", "≤24h, <140/90", "≤3h, <160/100"], a: 0, r: "0.9 mg/kg (max 90 mg) within 4.5h; BP <185/110; hold ASA 24h." },
  { d: "Neuro & Psych", cite: "4:2:4", q: "Nimodipine Black Box Warning in SAH:", opts: ["Never give PO", "Never give IV (fatalities)", "Check ANC", "Avoid sunlight"], a: 1, r: "Oral/NG only (60 mg q4h × 21d)." },
  { d: "Neuro & Psych", cite: "5:1:4", q: "Major contraindications to bupropion:", opts: ["HTN & diabetes", "Seizures & eating disorders", "Asthma & COPD", "Gout"], a: 1, r: "Bupropion lowers the seizure threshold." },
  { d: "Neuro & Psych", cite: "5:2:1", q: "Lithium target level & toxicity-precipitating drugs:", opts: ["0.6–1.2; NSAIDs/ACEi/thiazides", "5–10; acetaminophen", "50–100; beta-blockers", "0.1–0.3; caffeine"], a: 0, r: "Monitor TSH & SCr q6–12mo; dialysis if >4.0." },
  { d: "Neuro & Psych", cite: "5:3:3", q: "REMS monitoring lab for clozapine:", opts: ["INR", "ANC", "TSH", "Lipase"], a: 1, r: "Agranulocytosis risk requires ANC monitoring." },
  { d: "Neuro & Psych", cite: "5:4:2", q: "Give BEFORE glucose in alcohol withdrawal:", opts: ["Naloxone", "Thiamine 100 mg IV/IM", "Flumazenil", "Diazepam PO"], a: 1, r: "Prevents Wernicke's encephalopathy." },

  // Rheum, Heme & Onc
  { d: "Rheum, Heme & Onc", cite: "7:1:1", q: "Dosing frequency for methotrexate in RA:", opts: ["Daily", "Once weekly", "BID", "Monthly"], a: 1, r: "Weekly dosing + daily folic acid prevents fatal toxicity." },
  { d: "Rheum, Heme & Onc", cite: "7:2:2", q: "HLA screen before allopurinol & uric acid goal:", opts: ["HLA-B*5801 / <6 mg/dL", "HLA-B*1502 / <9", "HLA-B*5701 / <4", "None / <10"], a: 0, r: "Reduces hypersensitivity syndrome risk." },
  { d: "Rheum, Heme & Onc", cite: "7:3:1", q: "Alendronate upright duration to prevent esophagitis:", opts: ["5 min", "15 min", "30 min", "Lie down immediately"], a: 2, r: "Empty stomach, plain water, upright ≥30 min." },
  { d: "Rheum, Heme & Onc", cite: "8:1:2", q: "Macrocytic anemia with elevated MMA + neuropathy:", opts: ["Iron deficiency", "B12 deficiency", "Folate deficiency", "Sickle cell"], a: 1, r: "B12 elevates MMA and causes neurologic deficits." },
  { d: "Rheum, Heme & Onc", cite: "8:2:1", q: "Drug reducing sickle cell crises by raising HbF:", opts: ["Hydroxyurea", "Warfarin", "Allopurinol", "MTX"], a: 0, r: "Hydroxyurea ↑ fetal hemoglobin (HbF)." },
  { d: "Rheum, Heme & Onc", cite: "9:2:1", q: "First-line empiric antibiotic for neutropenic fever (ANC <500):", opts: ["Amoxicillin PO", "Cefepime IV", "Azithromycin", "Nitrofurantoin"], a: 1, r: "Prompt anti-pseudomonal β-lactam required." },
  { d: "Rheum, Heme & Onc", cite: "9:3:1", q: "Electrolyte that DECREASES in Tumor Lysis Syndrome:", opts: ["K⁺", "PO₄", "Uric acid", "Ca²⁺"], a: 3, r: "TLS: ↑ K, ↑ PO₄, ↑ Uric acid, ↓ Ca. Rasburicase CI in G6PD." },

  // Calculations & Tox
  { d: "Calculations & Tox", cite: "10:1:3", q: "Benzodiazepine antidote contraindicated in chronic users:", opts: ["Naloxone", "Flumazenil", "Atropine", "NAC"], a: 1, r: "Seizure risk in dependent patients." },
  { d: "Calculations & Tox", cite: "10:1:6", q: "Antidote for beta-blocker overdose:", opts: ["Glucagon", "Fomepizole", "Atropine", "Flumazenil"], a: 0, r: "Glucagon bypasses β-receptors to ↑ cAMP." },
  { d: "Calculations & Tox", cite: "10:1:8", q: "Preferred cyanide antidote:", opts: ["Hydroxocobalamin", "Naloxone", "Fomepizole", "Pralidoxime"], a: 0, r: "5 g IV binds cyanide into nontoxic vitamin B12." },
  { d: "Calculations & Tox", cite: "10:1:9", q: "Methanol/ethylene glycol antidote:", opts: ["Fomepizole", "Flumazenil", "Glucagon", "NAC"], a: 0, r: "Blocks alcohol dehydrogenase." },
  { d: "Calculations & Tox", cite: "10:2:1", q: "Bedside clue separating anticholinergic vs sympathomimetic:", opts: ["Dry skin (anticholinergic) vs sweaty (sympatho)", "Pupil size", "Heart rate", "BP"], a: 0, r: "Both cause mydriasis & tachycardia; skin moisture differentiates." },
  { d: "Calculations & Tox", cite: "11:1:2", q: "Male IBW for height 66 inches:", opts: ["50.0 kg", "63.8 kg", "70.0 kg", "45.5 kg"], a: 1, r: "50 + 2.3 × (66 − 60) = 63.8 kg." },
  { d: "Calculations & Tox", cite: "11:2:1", q: "Corrected Ca for measured Ca 7.6 and albumin 2.0:", opts: ["8.4", "9.2", "10.0", "6.8"], a: 1, r: "7.6 + 0.8 × (4 − 2) = 9.2 mg/dL." },
  { d: "Calculations & Tox", cite: "11:2:2", q: "Corrected Na for Na 130 and glucose 600:", opts: ["134", "138", "142", "122"], a: 1, r: "130 + 1.6 × 5 = 138 mEq/L." },
  { d: "Calculations & Tox", cite: "11:3:1", q: "Anion gap for Na 140, Cl 100, HCO₃ 16:", opts: ["12", "18", "24", "30"], a: 2, r: "140 − (100 + 16) = 24 (high AG acidosis — MUDPILES)." },
  { d: "Calculations & Tox", cite: "Calc:SG", q: "Weight of 250 mL of glycerin (SG = 1.25):", opts: ["200 g", "250 g", "312.5 g", "375 g"], a: 2, r: "g = mL × SG = 250 × 1.25 = 312.5 g." },
  { d: "Calculations & Tox", cite: "Calc:Allig", q: "Using alligation to make 100 mL of 10% from 20% and 5%, how much 20% is needed?", opts: ["25 mL", "33.3 mL", "50 mL", "66.7 mL"], a: 1, r: "Parts: 20% = 10−5 = 5; 5% = 20−10 = 10; total 15. (5/15)×100 = 33.3 mL." },
  { d: "Calculations & Tox", cite: "Calc:Conc", q: "How many mg of lidocaine are in 30 mL of 2% lidocaine?", opts: ["60 mg", "300 mg", "600 mg", "1200 mg"], a: 2, r: "2% = 20 mg/mL × 30 mL = 600 mg." }
];
