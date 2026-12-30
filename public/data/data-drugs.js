// Drug facts used to build NAPLEX items: [generic, brand, class, domain, key safety/counseling point]
(function (w) {
  const CV = "Cardiovascular", ID = "Infectious Disease", ER = "Endocrine & Renal", NP = "Neuro & Psych", RH = "Rheum, Heme & Onc", CT = "Calculations & Tox";
  const t = `
lisinopril|Zestril|ACE inhibitor|CV|contraindicated in pregnancy and with a history of angioedema
losartan|Cozaar|Angiotensin II receptor blocker|CV|fetal toxicity boxed warning; has a mild uricosuric effect
sacubitril/valsartan|Entresto|Neprilysin inhibitor plus ARB|CV|requires a 36-hour washout after an ACE inhibitor
amlodipine|Norvasc|Dihydropyridine calcium channel blocker|CV|dose-related peripheral edema
diltiazem|Cardizem|Non-dihydropyridine calcium channel blocker|CV|avoid in heart failure with reduced ejection fraction
metoprolol succinate|Toprol XL|Beta-1 selective blocker|CV|do not stop abruptly; extended-release form used in HFrEF
carvedilol|Coreg|Non-selective beta blocker with alpha-1 blockade|CV|take with food
spironolactone|Aldactone|Mineralocorticoid receptor antagonist|CV|hyperkalemia and gynecomastia
furosemide|Lasix|Loop diuretic|CV|ototoxicity with rapid high-dose IV administration
chlorthalidone|Thalitone|Thiazide-like diuretic|CV|hypokalemia, hyperuricemia and photosensitivity
hydralazine|Apresoline|Direct arteriolar vasodilator|CV|drug-induced lupus erythematosus
clonidine|Catapres|Central alpha-2 agonist|CV|rebound hypertension if stopped suddenly
amiodarone|Pacerone|Class III antiarrhythmic|CV|pulmonary, thyroid and hepatic toxicity
dofetilide|Tikosyn|Class III antiarrhythmic (IKr blocker)|CV|must be started inpatient with QTc and CrCl monitoring
digoxin|Lanoxin|Cardiac glycoside|CV|visual disturbances and nausea signal toxicity; hypokalemia raises risk
atorvastatin|Lipitor|HMG-CoA reductase inhibitor|CV|report unexplained muscle pain or weakness
ezetimibe|Zetia|Cholesterol absorption inhibitor|CV|acts at the intestinal NPC1L1 transporter
evolocumab|Repatha|PCSK9 monoclonal antibody|CV|subcutaneous injection every 2 weeks or monthly
apixaban|Eliquis|Direct factor Xa inhibitor|CV|boxed warning for spinal or epidural hematoma; taken twice daily
dabigatran|Pradaxa|Direct thrombin inhibitor|CV|keep capsules in the original bottle and swallow them whole
warfarin|Jantoven|Vitamin K antagonist|CV|INR monitoring and consistent vitamin K intake
clopidogrel|Plavix|P2Y12 inhibitor prodrug|CV|reduced activation in CYP2C19 poor metabolizers
prasugrel|Effient|Thienopyridine P2Y12 inhibitor|CV|contraindicated with prior stroke or TIA
ticagrelor|Brilinta|Reversible P2Y12 inhibitor|CV|dyspnea; keep aspirin maintenance at 100 mg or less
ranolazine|Ranexa|Late sodium current inhibitor|CV|QT prolongation; contraindicated in liver cirrhosis
amoxicillin|Amoxil|Aminopenicillin|ID|preferred for dental endocarditis prophylaxis
cefazolin|Ancef|First-generation cephalosporin|ID|usual surgical prophylaxis agent for clean procedures
ceftriaxone|Rocephin|Third-generation cephalosporin|ID|avoid with IV calcium in neonates
cefepime|Maxipime|Fourth-generation cephalosporin|ID|neurotoxicity if not renally adjusted
meropenem|Merrem|Carbapenem|ID|lowers valproic acid concentrations
vancomycin|Vancocin|Glycopeptide|ID|infusion reaction with rapid infusion; AUC-guided dosing
daptomycin|Cubicin|Cyclic lipopeptide|ID|monitor CPK; inactivated by lung surfactant
linezolid|Zyvox|Oxazolidinone|ID|serotonin syndrome risk and myelosuppression
azithromycin|Zithromax|Macrolide|ID|QT prolongation
doxycycline|Vibramycin|Tetracycline|ID|sit upright after the dose and separate from divalent cations
levofloxacin|Levaquin|Fluoroquinolone|ID|tendon rupture, neuropathy and dysglycemia warnings
gentamicin|Garamycin|Aminoglycoside|ID|nephrotoxicity and ototoxicity
metronidazole|Flagyl|Nitroimidazole|ID|metallic taste; strong warfarin interaction
nitrofurantoin|Macrobid|Nitrofuran urinary antiseptic|ID|not for pyelonephritis; pulmonary toxicity with long use
sulfamethoxazole/trimethoprim|Bactrim|Folate synthesis inhibitor combination|ID|hyperkalemia, rash and warfarin interaction
fluconazole|Diflucan|Triazole antifungal|ID|CYP inhibition and QT prolongation
voriconazole|Vfend|Broad-spectrum triazole|ID|visual disturbances and photosensitivity
micafungin|Mycamine|Echinocandin|ID|inhibits beta-1,3-glucan synthesis
amphotericin B|AmBisome|Polyene antifungal|ID|infusion reactions, nephrotoxicity and electrolyte wasting
acyclovir|Zovirax|Nucleoside analog antiviral|ID|hydrate to avoid crystal nephropathy
oseltamivir|Tamiflu|Neuraminidase inhibitor|ID|start within 48 hours of influenza symptoms
dolutegravir|Tivicay|HIV integrase inhibitor|ID|separate from polyvalent cations; raises metformin levels
efavirenz|Sustiva|Non-nucleoside reverse transcriptase inhibitor|ID|vivid dreams and CNS effects; take at bedtime on an empty stomach
rifampin|Rifadin|Rifamycin|ID|orange body fluids and potent CYP induction
isoniazid|Nydrazid|Antitubercular hydrazide|ID|give pyridoxine to prevent neuropathy; hepatotoxicity
ethambutol|Myambutol|Antitubercular agent|ID|optic neuritis; check visual acuity and color vision
metformin|Glucophage|Biguanide|ER|hold around iodinated contrast; boxed warning for lactic acidosis
empagliflozin|Jardiance|SGLT2 inhibitor|ER|genital mycotic infections and volume depletion
semaglutide|Ozempic|GLP-1 receptor agonist|ER|boxed warning for thyroid C-cell tumors
sitagliptin|Januvia|DPP-4 inhibitor|ER|pancreatitis and severe joint pain
glipizide|Glucotrol|Sulfonylurea|ER|hypoglycemia and weight gain
pioglitazone|Actos|Thiazolidinedione|ER|boxed warning for heart failure
insulin glargine|Lantus|Long-acting basal insulin|ER|do not mix with other insulins in one syringe
insulin lispro|Humalog|Rapid-acting insulin|ER|inject within 15 minutes before a meal
levothyroxine|Synthroid|Synthetic T4|ER|take on an empty stomach, apart from calcium and iron
methimazole|Tapazole|Thionamide|ER|agranulocytosis; avoid in the first trimester
sevelamer|Renvela|Non-calcium phosphate binder|ER|take with meals; separate interacting drugs
cinacalcet|Sensipar|Calcimimetic|ER|hypocalcemia
patiromer|Veltassa|Potassium binder|ER|separate other oral drugs by 3 hours
epoetin alfa|Epogen|Erythropoiesis-stimulating agent|ER|thrombosis risk when hemoglobin is pushed above 11 g/dL
sertraline|Zoloft|Selective serotonin reuptake inhibitor|NP|boxed warning for suicidality in young people
venlafaxine|Effexor XR|Serotonin-norepinephrine reuptake inhibitor|NP|dose-related blood pressure increase
bupropion|Wellbutrin|Norepinephrine-dopamine reuptake inhibitor|NP|contraindicated in seizure disorders
mirtazapine|Remeron|Alpha-2 antagonist antidepressant|NP|sedation and increased appetite
trazodone|Desyrel|Serotonin antagonist and reuptake inhibitor|NP|priapism
lithium|Lithobid|Mood stabilizer|NP|NSAIDs, ACE inhibitors and thiazides raise levels
lamotrigine|Lamictal|Sodium channel blocking antiseizure drug|NP|boxed warning for serious skin rash
valproic acid|Depakene|Broad-spectrum antiseizure drug|NP|hepatotoxicity, pancreatitis and fetal harm
carbamazepine|Tegretol|Sodium channel blocker and enzyme autoinducer|NP|SIADH and HLA-B*1502 screening
phenytoin|Dilantin|Hydantoin antiseizure drug|NP|gingival hyperplasia and nonlinear kinetics
levetiracetam|Keppra|SV2A-binding antiseizure drug|NP|irritability and mood changes
topiramate|Topamax|Antiseizure drug with carbonic anhydrase inhibition|NP|kidney stones and word-finding difficulty
clozapine|Clozaril|Second-generation antipsychotic|NP|agranulocytosis and myocarditis
olanzapine|Zyprexa|Thienobenzodiazepine antipsychotic|NP|marked weight gain and metabolic effects
haloperidol|Haldol|First-generation antipsychotic|NP|extrapyramidal symptoms
donepezil|Aricept|Acetylcholinesterase inhibitor|NP|bradycardia and GI upset
memantine|Namenda|NMDA receptor antagonist|NP|used in moderate to severe Alzheimer disease
carbidopa/levodopa|Sinemet|Dopamine precursor with decarboxylase inhibitor|NP|do not stop abruptly; high-protein meals reduce absorption
sumatriptan|Imitrex|5-HT1B/1D agonist|NP|contraindicated in coronary artery disease
buprenorphine/naloxone|Suboxone|Partial opioid agonist plus antagonist|NP|precipitated withdrawal if started too early
disulfiram|Antabuse|Aldehyde dehydrogenase inhibitor|NP|avoid all alcohol-containing products
varenicline|Chantix|Nicotinic partial agonist|NP|nausea and abnormal dreams
methotrexate|Trexall|Folate antimetabolite|RH|weekly dosing for autoimmune disease; hepatotoxicity
hydroxychloroquine|Plaquenil|Antimalarial DMARD|RH|retinal toxicity
adalimumab|Humira|TNF-alpha inhibitor|RH|test for latent TB before starting
allopurinol|Zyloprim|Xanthine oxidase inhibitor|RH|severe hypersensitivity; reduce azathioprine dose
colchicine|Colcrys|Antimitotic anti-gout agent|RH|dangerous with strong CYP3A4 or P-gp inhibitors
alendronate|Fosamax|Oral bisphosphonate|RH|esophagitis; take with plain water and stay upright
raloxifene|Evista|Selective estrogen receptor modulator|RH|boxed warning for thromboembolism and stroke
tamoxifen|Soltamox|Selective estrogen receptor modulator|RH|endometrial cancer risk
anastrozole|Arimidex|Aromatase inhibitor|RH|bone loss in postmenopausal patients
doxorubicin|Adriamycin|Anthracycline|RH|cumulative dose-related cardiotoxicity
cisplatin|Platinol|Platinum compound|RH|nephrotoxicity, ototoxicity and severe emesis
vincristine|Vincasar|Vinca alkaloid|RH|neuropathy; fatal if given intrathecally
cyclophosphamide|Cytoxan|Nitrogen mustard alkylator|RH|hemorrhagic cystitis
bleomycin|Blenoxane|Antitumor antibiotic|RH|pulmonary fibrosis
trastuzumab|Herceptin|HER2 monoclonal antibody|RH|cardiomyopathy
ondansetron|Zofran|5-HT3 antagonist|RH|QT prolongation and constipation
pancrelipase|Viokace|Pancreatic enzyme replacement|CT|this non-enteric-coated tablet needs a proton pump inhibitor
naloxone|Narcan|Opioid antagonist|CT|may need repeat doses for long-acting opioids
acetylcysteine|Acetadote|Glutathione precursor antidote|CT|antidote for acetaminophen overdose
digoxin immune fab|DigiFab|Antibody fragment antidote|CT|antidote for life-threatening digoxin toxicity
fomepizole|Antizol|Alcohol dehydrogenase inhibitor|CT|antidote for methanol or ethylene glycol poisoning
idarucizumab|Praxbind|Monoclonal antibody fragment reversal agent|CT|reverses dabigatran
andexanet alfa|Andexxa|Modified factor Xa decoy|CT|developed to reverse apixaban and rivaroxaban
flumazenil|Romazicon|Benzodiazepine receptor antagonist|CT|seizure risk in benzodiazepine dependence
deferoxamine|Desferal|Iron chelator|CT|antidote for iron toxicity
pralidoxime|Protopam|Cholinesterase reactivator|CT|used with atropine for organophosphate poisoning`;
  const d = { CV, ID, ER, NP, RH, CT };
  w.DRUG_FACTS = t.trim().split("\n").map(l => { const [g, b, c, dom, p] = l.split("|"); return { g, b, c, d: d[dom], p }; });
})(typeof window !== "undefined" ? window : globalThis);
