// Multi-State MPJE Library — Exact 8 Listed Jurisdictions from PharmacyNAPLEXandLaw
// Each state generates 100 distinct MPJE exams (8 × 100 = 800 MPJE Exams)
window.MPJE_STATES = [
  { code: "DC", name: "District of Columbia", emoji: "🏛️", grad: "g-dc", style: "D.C. Official Code • K-Type & MC", focus: "DC Board of Pharmacy, Controlled Substances, Collaborative Practice" },
  { code: "UMPJE", name: "Universal MPJE (UMPJE)", emoji: "🇺🇸", grad: "g-umpje", style: "Uniform 3-Option Linear Format", focus: "Federal Core + Model State Pharmacy Act Standards" },
  { code: "CPJE", name: "California (CPJE)", emoji: "🌴", grad: "g-cpje", style: "PSI Forward-Only 4-Option Format", focus: "CA Board, CURES PDMP, Clinical-Law Integration" },
  { code: "MA", name: "Massachusetts", emoji: "🦞", grad: "g-ma", style: "247 CMR • Compounding & PMP", focus: "MA Board, Sterile Compounding, 7-day Opioid Initial Cap" },
  { code: "GA", name: "Georgia", emoji: "🍑", grad: "g-ga", style: "OCGA Title 26 • Rule 480", focus: "GA Board, GDNA Inspections, Tech Ratios" },
  { code: "NM", name: "New Mexico", emoji: "🌶️", grad: "g-nm", style: "NMAC 16.19 • Pharmacist Clinician", focus: "NM Board, PhC Prescriptive Authority, PMP" },
  { code: "FL", name: "Florida", emoji: "☀️", grad: "g-fl", style: "FS 465 / 893 • E-FORCSE", focus: "FL Board, 3-Day Acute Opioid Limit, Consultant RPh" },
  { code: "IL", name: "Illinois", emoji: "🌆", grad: "g-il", style: "225 ILCS 85 • IL PMP", focus: "IDFPR, Tech Registration, Controlled Substance Act" }
];

window.FEDERAL_MPJE_BANK = [
  { cite: "CSA C-II", q: "Maximum number of refills permitted on a Schedule II controlled substance prescription federally:", opts: ["0 refills", "1 refill", "3 refills", "5 refills"], a: 0, r: "21 CFR 1306.12 prohibits refills on Schedule II prescriptions." },
  { cite: "CSA C-III–V", q: "Schedule III–V prescriptions may be refilled up to:", opts: ["3 times in 90 days", "5 times in 6 months", "Unlimited for 1 year", "0 refills"], a: 1, r: "Up to 5 refills within 6 months of the date of issue." },
  { cite: "DEA 222", q: "Which DEA form is used to order or transfer Schedule II controlled substances?", opts: ["DEA Form 41", "DEA Form 106", "DEA Form 222", "DEA Form 224"], a: 2, r: "DEA Form 222 (or CSOS) is required for C-II transfers/orders." },
  { cite: "DEA 106", q: "Which DEA form reports theft or significant loss of controlled substances?", opts: ["DEA Form 41", "DEA Form 106", "DEA Form 222", "DEA Form 225"], a: 1, r: "Report theft/significant loss in writing within 1 business day using DEA Form 106." },
  { cite: "DEA 41", q: "Which DEA form documents destruction/wastage of controlled substances?", opts: ["DEA Form 41", "DEA Form 106", "DEA Form 222", "DEA Form 224a"], a: 0, r: "DEA Form 41 records registrant destruction of controlled substances." },
  { cite: "CSA Inv.", q: "Under federal law, how often must a pharmacy conduct a complete controlled substance inventory?", opts: ["Every 6 months", "Annually", "At least every 2 years", "Every 5 years"], a: 2, r: "Biennial inventory required every 2 years (exact count C-II; estimate C-III–V unless >1000 count bottle)." },
  { cite: "OBRA-90", q: "Which three components are mandated by federal OBRA-90?", opts: ["Pro-DUR, Offer to Counsel, Patient Profile", "Inventory, Recall, Pricing", "Vaccines, MTM, DEA 222", "Audit, Billing, Labeling"], a: 0, r: "Prospective DUR, offer to counsel, and patient profile maintenance." },
  { cite: "PPPA", q: "Which medication is federally EXEMPT from child-resistant packaging under the Poison Prevention Packaging Act?", opts: ["Ibuprofen", "Sublingual nitroglycerin", "Oxycodone", "Lisinopril"], a: 1, r: "SL nitroglycerin, oral contraceptives (in manufacturer packs), and cholestyramine powder are exempt." },
  { cite: "FD&C Act", q: "Dispensing an expired or contaminated drug renders it:", opts: ["Misbranded", "Adulterated", "Generically equivalent", "Exempt"], a: 1, r: "Contamination, filth, or poor strength/quality (including cGMP failure) = adulteration." },
  { cite: "FD&C Act", q: "Dispensing a prescription drug without an 'Rx only' label or with false labeling renders it:", opts: ["Adulterated", "Misbranded", "Schedule II", "Compounded"], a: 1, r: "Labeling deficiencies = misbranding." },
  { cite: "HIPAA", q: "Under HIPAA, disclosing PHI for Treatment, Payment, or Healthcare Operations (TPO):", opts: ["Requires written authorization", "Is permitted without written authorization", "Requires a court subpoena", "Is always illegal"], a: 1, r: "TPO disclosures are permitted without individual written authorization." },
  { cite: "CMEA", q: "Federal daily and 30-day retail purchase limits for pseudoephedrine under the Combat Meth Epidemic Act:", opts: ["1 g/day, 5 g/30d", "3.6 g/day, 9 g/30d", "5 g/day, 15 g/30d", "7.5 g/day, 30 g/30d"], a: 1, r: "3.6 g/day and 9 g per 30 days (7.5 g/30d mail-order)." },
  { cite: "iPLEDGE", q: "What is the maximum days' supply that may be dispensed for isotretinoin under iPLEDGE?", opts: ["14 days", "30 days", "60 days", "90 days"], a: 1, r: "30-day supply limit; strict pregnancy testing & REMS window." },
  { cite: "CSA Transfer", q: "How many times may an original C-III–V prescription be transferred between non-shared databases?", opts: ["0 times", "1 time only", "5 times", "Unlimited"], a: 1, r: "Once only (unless pharmacies share a real-time online database)." },
  { cite: "DEA Reg.", q: "Which DEA registration form is used for a new retail pharmacy?", opts: ["Form 222", "Form 224", "Form 225", "Form 363"], a: 1, r: "DEA Form 224 = retail pharmacy (renews every 3 years via 224a)." },
  { cite: "Orange Book", q: "What Orange Book code indicates FDA considers two drug products therapeutically equivalent?", opts: ["AB", "BX", "NR", "XX"], a: 0, r: "'A' codes (like AB) denote therapeutic equivalence; 'B' codes do NOT." },
  { cite: "DSCSA", q: "Which federal law mandates drug track-and-trace interoperability (T3) across the supply chain?", opts: ["OBRA-90", "DSCSA", "PPPA", "Hatch-Waxman"], a: 1, r: "Drug Supply Chain Security Act (DSCSA) requires serialized product tracing." },
  { cite: "USP <797>", q: "Which USP chapter governs sterile compounding standards?", opts: ["USP <795>", "USP <797>", "USP <800>", "USP <1160>"], a: 1, r: "<795> non-sterile, <797> sterile, <800> hazardous drugs." },
  { cite: "USP <800>", q: "Handling antineoplastic hazardous drugs safely requires compliance with:", opts: ["USP <795>", "USP <797>", "USP <800>", "FDA Red Book"], a: 2, r: "USP <800> establishes containment, PPE, and negative-pressure room standards." },
  { cite: "CSA Partial", q: "A patient requests a partial fill of a Schedule II Rx (not terminally ill/LTC). Federally, the remainder must be filled within:", opts: ["72 hours", "7 days", "30 days", "60 days"], a: 2, r: "CARA permits patient/prescriber-requested C-II partial fills up to 30 days from date written." }
];

window.STATE_MPJE_SPECIFIC = {
  DC: [
    { cite: "D.C. Code §48-903", q: "DC requires pharmacy records and controlled substance prescriptions to be maintained and retrievable for inspection by:", opts: ["DC Health / Board of Pharmacy", "FAA", "FDA only", "USPS"], a: 0, r: "DC Department of Health (DC Health) Board of Pharmacy regulates licensure and inspections." },
    { cite: "DC Reg 22-B", q: "When a federal law and District of Columbia pharmacy law differ on a controlled substance requirement, which governs?", opts: ["Whichever is more lenient", "Whichever is MORE stringent", "Always federal", "Always local"], a: 1, r: "Universal MPJE rule: always follow the stricter/more stringent law." },
    { cite: "DC PDMP", q: "Pharmacies dispensing Schedule II–V controlled substances in DC must report to the DC PDMP:", opts: ["Monthly", "Annually", "Within 24 hours / next business day", "Never"], a: 2, r: "DC PDMP requires timely next-business-day reporting of dispensed controlled substances." },
    { cite: "DC Immunization", q: "What is a core requirement for a DC pharmacist administering immunizations under protocol?", opts: ["Active immunization certification + CPR + protocol/standing order", "Medical school degree", "DEA Form 222", "No training required"], a: 0, r: "Pharmacists need immunization training, active CPR/BLS, and valid protocol/prescription." }
  ],
  UMPJE: [
    { cite: "Model Act", q: "Under the NABP Model State Pharmacy Act, a pharmacist's primary duty during prospective DUR is to evaluate:", opts: ["Drug interactions, duplication, allergies, and dosing", "Store rent", "Employee schedules", "Parking permits"], a: 0, r: "Pro-DUR checks therapeutic appropriateness before dispensing." },
    { cite: "UMPJE Core", q: "In a uniform multi-state exam setting, when a state allows C-III–V refills for 6 months and federal allows 6 months, what governs?", opts: ["Both align at max 5 refills in 6 months", "Unlimited refills", "0 refills", "2 years"], a: 0, r: "Max 5 refills within 6 months." },
    { cite: "UMPJE Core", q: "Emergency oral C-II authorization requires a written/electronic follow-up Rx from the prescriber within:", opts: ["24 hours", "72 hours", "7 days", "30 days"], a: 2, r: "21 CFR 1306.11(d) mandates follow-up written Rx within 7 days." },
    { cite: "UMPJE Core", q: "A valid prescription transferred electronically must be communicated directly between:", opts: ["Two licensed pharmacists (or authorized interns per state)", "Two cashiers", "Patient and driver", "Wholesaler and DEA"], a: 0, r: "Direct communication between authorized pharmacy personnel is required." }
  ],
  CPJE: [
    { cite: "CA H&S §11164", q: "California controlled substance prescriptions must be written on:", opts: ["Any notebook paper", "CA-approved tamper-resistant security prescription forms (or compliant e-Rx)", "Plain letterhead", "Sticky notes"], a: 1, r: "CA security forms require unique serialized numbers, latent 'void' features, and 15+ security elements." },
    { cite: "CA CURES", q: "California's prescription drug monitoring program is known as:", opts: ["E-FORCSE", "CURES", "AWARE", "PMP-X"], a: 1, r: "CURES (Controlled Substance Utilization Review and Evaluation System) tracks C-II–V." },
    { cite: "CA B&P §4076", q: "California patient-centered labeling emphasizes which four prominent elements?", opts: ["Name, drug/strength, directions, and condition/purpose (if requested)", "NDC only", "Wholesale price", "DEA number only"], a: 0, r: "12-pt font minimum for key patient-centered elements." },
    { cite: "CPJE Format", q: "What is unique about PSI navigation during the CPJE?", opts: ["Free backward review", "Forward-only (cannot return to previous questions)", "Open book", "Oral exam"], a: 1, r: "CPJE is linear/forward-only — commit carefully before advancing." }
  ],
  MA: [
    { cite: "247 CMR", q: "In Massachusetts, what is the initial opioid prescription days'-supply limit for most acute adult pain?", opts: ["30 days", "14 days", "7 days", "90 days"], a: 2, r: "MA limits first-time opioid prescriptions to a 7-day supply with specific exceptions." },
    { cite: "247 CMR 17", q: "Massachusetts sterile compounding oversight strictly enforces:", opts: ["USP <797> & board sterile compounding licensure", "No testing", "OTC labeling only", "Mail-order exemption"], a: 0, r: "Strict MA Board sterile compounding standards enacted post-NECC." },
    { cite: "MA PMP", q: "Massachusetts' prescription monitoring program is called:", opts: ["MassPAT", "CURES", "E-FORCSE", "K-TRACS"], a: 0, r: "MassPAT tracks controlled substances across MA." },
    { cite: "MA RPh", q: "Which pharmacy law rule applies to Schedule II prescriptions in MA?", opts: ["30 days max generally (90d for select conditions/exceptions)", "Refillable × 5", "Oral C-II refills allowed", "Never requires ID"], a: 0, r: "Check MA statute for 30-day fill window and exceptions." }
  ],
  GA: [
    { cite: "GA Title 26", q: "Which state agency handles controlled substance & pharmacy enforcement inspections in Georgia?", opts: ["GDNA (Georgia Drugs and Narcotics Agency)", "OSHA", "FAA", "SEC"], a: 0, r: "GDNA inspects pharmacies and enforces GA pharmacy laws alongside the GA Board." },
    { cite: "GA Rule 480", q: "Georgia controlled substance prescriptions are valid for how long from issue (C-II vs C-III–V)?", opts: ["C-III–V: 6 months (max 5 refills)", "Unlimited", "10 years", "3 days"], a: 0, r: "Follows federal 6-month / 5-refill ceiling for C-III–V." },
    { cite: "GA PDMP", q: "Georgia PDMP reporting frequency for dispensed controlled substances:", opts: ["Within 24 hours", "Once a year", "Never", "Every 90 days"], a: 0, r: "GA PDMP requires dispensing data within 24 hours." },
    { cite: "GA Tech", q: "Georgia pharmacy technicians must be registered with:", opts: ["The Georgia Board of Pharmacy", "The IRS", "Local DMV", "No registration required"], a: 0, r: "GA mandates Board registration and pharmacist supervision." }
  ],
  NM: [
    { cite: "NMAC 16.19", q: "What unique advanced pharmacist credential in New Mexico grants prescriptive authority under protocol?", opts: ["Pharmacist Clinician (PhC)", "Tech Lead", "Pharmacy Aide", "Inspector"], a: 0, r: "New Mexico pioneered Pharmacist Clinician (PhC) prescriptive authority." },
    { cite: "NM PMP", q: "New Mexico dispensers must report controlled substances to the NM PMP:", opts: ["Within 1 business day", "Annually", "Every 6 months", "Only C-II"], a: 0, r: "NM Board requires timely PMP reporting for controlled substances." },
    { cite: "NM Naloxone", q: "Under NM standing orders, pharmacists may dispense naloxone:", opts: ["With patient education/counseling under statewide standing order", "Only in hospitals", "Never", "Only to physicians"], a: 0, r: "Expanded access to opioid overdose rescue." },
    { cite: "NM Record", q: "New Mexico emphasizes pharmacist-in-charge accountability for:", opts: ["Security, recordkeeping, and C-II perpetual inventory", "Building exterior paint", "Cash register marketing", "Parking"], a: 0, r: "PIC oversees compliance with NMAC 16.19." }
  ],
  FL: [
    { cite: "FL HB 21", q: "In Florida, what is the standard maximum days' supply for an acute pain Schedule II opioid prescription?", opts: ["3 days (up to 7 days with 'ACUTE PAIN EXCEPTION')", "30 days", "14 days", "90 days"], a: 0, r: "FL limits acute opioid Rx to 3 days (7 days if documented acute pain exception)." },
    { cite: "FL E-FORCSE", q: "Florida's prescription drug monitoring program is named:", opts: ["E-FORCSE", "CURES", "MassPAT", "I-STOP"], a: 0, r: "Electronic-Florida Online Reporting of Controlled Substances Evaluation (E-FORCSE)." },
    { cite: "FL Ch. 465", q: "In Florida, a Consultant Pharmacist primarily serves:", opts: ["Institutional/long-term care facilities", "Grocery checkout", "Veterinary farms only", "Mail sorting"], a: 0, r: "FL Consultant RPh oversees institutional pharmacy quality & drug regimens." },
    { cite: "FL CE", q: "Florida requires pharmacist license renewal every:", opts: ["2 years (biennially) with mandatory CE hours", "6 months", "5 years", "Never expires"], a: 0, r: "Biennial renewal cycle under FL Board of Pharmacy." }
  ],
  IL: [
    { cite: "225 ILCS 85", q: "Which Illinois department licenses and regulates pharmacists and pharmacies?", opts: ["IDFPR (Dept. of Financial and Professional Regulation)", "IDOT", "FAA", "SEC"], a: 0, r: "IDFPR oversees Illinois Pharmacy Practice Act licensing." },
    { cite: "IL PMP", q: "When must Illinois pharmacies transmit dispensed controlled substance data to the IL PMP?", opts: ["By the end of the next business day", "Annually", "Every 30 days", "Never"], a: 0, r: "Next business day reporting to the Illinois PMP." },
    { cite: "IL Tech", q: "Pharmacy technicians in Illinois must maintain active licensure and complete certification within the required window unless grandfathered under:", opts: ["Illinois Pharmacy Practice Act", "Maritime Law", "FAA Code", "None"], a: 0, r: "Active IDFPR registration and continuing education required." },
    { cite: "IL C-II", q: "In Illinois, a Schedule II written prescription generally expires if not filled within:", opts: ["90 days", "1 year", "5 years", "Never expires"], a: 0, r: "IL places a 90-day fill limit on Schedule II prescriptions." }
  ]
};
