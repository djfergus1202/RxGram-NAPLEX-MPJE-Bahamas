// Additional federal pharmacy law items (MPJE core). Verify against current CFR/USC before relying on them.
(function (w) {
  const bySchedule = {
    II: "oxycodone, hydrocodone/acetaminophen, hydromorphone, morphine, fentanyl, methadone, meperidine, oxymorphone, tapentadol, oliceridine, amphetamine mixed salts, lisdexamfetamine, methylphenidate, dexmethylphenidate, methamphetamine, cocaine, pentobarbital, secobarbital, remifentanil, sufentanil",
    III: "buprenorphine, ketamine, testosterone, nandrolone, acetaminophen with codeine 30 mg tablets, butalbital/aspirin/caffeine, perampanel, sodium oxybate (marketed product), dronabinol capsules, phendimetrazine, benzphetamine",
    IV: "alprazolam, lorazepam, diazepam, clonazepam, midazolam, temazepam, triazolam, zolpidem, zaleplon, eszopiclone, suvorexant, lemborexant, daridorexant, tramadol, carisoprodol, phentermine, modafinil, armodafinil, solriamfetol, phenobarbital, butorphanol, pentazocine, eluxadoline, remimazolam",
    V: "pregabalin, lacosamide, brivaracetam, cenobamate, diphenoxylate/atropine, lasmiditan, codeine cough syrup containing not more than 200 mg codeine per 100 mL"
  };
  const order = ["II", "III", "IV", "V"];
  const items = [];
  order.forEach((s, i) => bySchedule[s].split(/, (?![^()]*\))/).forEach(drug => items.push({
    cite: "21 CFR 1308", q: `Under federal law, ${drug} is classified in which controlled substance schedule?`,
    opts: order.map(x => "Schedule " + x), a: i, r: `${drug} is federally Schedule ${s}. A state may schedule it more strictly.`
  })));
  const law = `
21 CFR 1306.05|Which element is federally required on every controlled substance prescription?|The patient's full name and address|The patient's Social Security number|The diagnosis code|The insurer's name|Prescriptions must be dated and signed on the day issued and carry patient name and address plus drug and prescriber details.
21 CFR 1306.05|A controlled substance prescription must be dated as of:|The day it is signed|The day it is first filled|Any date within 7 days|The patient's next visit|Prescriptions are dated as of, and signed on, the day when issued.
21 CFR 1306.04|Who shares responsibility with the prescriber for ensuring a controlled substance prescription is for a legitimate medical purpose?|The pharmacist who fills it|The wholesaler|The patient's insurer|The manufacturer|This is the pharmacist's corresponding responsibility.
21 CFR 1306.11(d)|In an emergency, an oral Schedule II prescription must be followed by a written or electronic prescription delivered within:|7 days|24 hours|72 hours|30 days|The prescriber has 7 days; the pharmacist must notify DEA if it does not arrive.
21 CFR 1306.12(b)|Multiple Schedule II prescriptions issued on one day may authorize a total supply of up to:|90 days|30 days|60 days|180 days|Each must show the earliest date it may be filled.
21 CFR 1306.13(b)|For a terminally ill or long-term care patient, partial fills of a Schedule II prescription are valid for up to:|60 days from issue|72 hours|30 days from issue|6 months from issue|The record must note the LTCF or terminal status.
21 CFR 1306.13(a)|If a pharmacy cannot supply the full Schedule II quantity, the remainder must generally be filled within:|72 hours|24 hours|7 days|30 days|Otherwise the prescriber is notified and no further quantity is supplied without a new prescription.
21 CFR 1301.74(c)|Upon discovering theft or significant loss of controlled substances, the registrant must notify the DEA Field Division in writing within:|1 business day|7 days|30 days|45 days|Written notice is due within 1 business day; DEA Form 106 is completed within 45 days.
21 CFR 1301.76(b)|After discovering a theft, DEA Form 106 must be submitted within:|45 days|1 business day|15 days|90 days|Form 106 is filed electronically within 45 days of discovery.
21 CFR 1304.04|Federal law requires controlled substance records to be kept for at least:|2 years|1 year|5 years|7 years|States may require longer retention.
21 CFR 1304.04(h)|How must Schedule II dispensing records be filed?|Separately from all other records|Mixed with non-controlled prescriptions|Only at the wholesaler|Only with the patient chart|Schedule II records are kept separately; III–V must be readily retrievable.
21 CFR 1304.11|When must a newly registered pharmacy take its initial controlled substance inventory?|On the first day it engages in business|Within 30 days|Within 6 months|At the first biennial date|An initial inventory is required even if there is zero stock.
21 CFR 1305.12|A single line on a DEA Form 222 may order:|One item|Any two strengths|Up to five drugs|An unlimited list|Each line lists one item.
21 CFR 1305.13|A DEA Form 222 is no longer valid for filling after:|60 days from execution|30 days from execution|90 days from execution|1 year from execution|Orders may be filled within 60 days.
21 CFR 1305.17|Executed DEA Form 222 records must be retained for:|2 years|6 months|1 year|10 years|They are filed separately from other records.
21 CFR 1301.13|A retail pharmacy DEA registration is renewed every:|3 years|1 year|2 years|5 years|Renewal uses DEA Form 224a.
21 CFR 1306.25|A one-time transfer of a III–V prescription for refill between pharmacies must be communicated between:|Two licensed pharmacists|Two technicians|The patient and a clerk|Any two employees|Federal rules require direct pharmacist-to-pharmacist communication (electronic transfers follow specific rules).
21 CFR 1306.07|A practitioner treating acute withdrawal without a narcotic treatment program registration may dispense narcotics for up to:|3 days|1 day|7 days|30 days|The three-day rule allows up to a 3-day supply while arranging referral.
21 U.S.C. 844 / CMEA|Sellers of scheduled listed chemical products must keep the sales logbook for at least:|2 years|6 months|1 year|5 years|The logbook records purchaser identity and product sold.
CMEA|Where must nonliquid pseudoephedrine products be kept for retail sale?|Behind the counter or in a locked cabinet|On open shelves|Only in the DEA cage|In the front window|Access must be restricted.
21 CFR 310.515|A patient package insert is required by federal regulation when dispensing:|Estrogen-containing products|Amoxicillin|Lisinopril|Acetaminophen|Estrogens and oral contraceptives require PPIs.
21 CFR 208|Medication Guides must be provided when:|FDA requires one for that product|The patient asks only|The drug is a generic|The cost exceeds a limit|FDA designates products whose use needs patient information.
FD&C Act 505-1|A program FDA may require to manage serious drug risks is called:|REMS|OBRA|PDUFA|HITECH|Risk Evaluation and Mitigation Strategies.
FDA Recalls|A recall where use may cause serious harm or death is:|Class I|Class II|Class III|Market withdrawal|Class I is the most serious.
FDA Recalls|A recall of a product unlikely to cause adverse health consequences is:|Class III|Class I|Class II|Safety alert only|Class III products are unlikely to cause harm.
21 CFR 201.57|Where does a boxed warning appear?|In prescribing information, at the beginning|Only on the carton|Only in the Orange Book|Only in the Purple Book|It highlights the most serious risks.
FDA Purple Book|Which reference lists licensed biological products, including biosimilars?|Purple Book|Orange Book|Green Book|Red Book|The Green Book covers animal drugs.
FDA Green Book|Which reference lists approved animal drug products?|Green Book|Orange Book|Purple Book|Pink Book|The Green Book is FDA's animal drug list.
BPCIA|A biologic that may be substituted for its reference product under federal designation is:|Interchangeable|Merely biosimilar|A BX generic|Any follow-on protein|Interchangeability is a designation beyond biosimilarity; state law governs substitution.
Durham-Humphrey 1951|Which amendment established the prescription versus OTC distinction?|Durham-Humphrey|Kefauver-Harris|Hatch-Waxman|Orphan Drug Act|It created the legend drug category.
Kefauver-Harris 1962|Which amendment required proof of efficacy before drug approval?|Kefauver-Harris|Durham-Humphrey|PPPA|DSCSA|It followed the thalidomide tragedy.
Hatch-Waxman 1984|Which law created the abbreviated new drug application pathway for generics?|Hatch-Waxman|OBRA-90|PDUFA|BPCIA|It established the modern ANDA process.
HIPAA 45 CFR 164.502(b)|The minimum necessary standard does NOT apply to:|Disclosures to a provider for treatment|Disclosures to marketers|Workforce snooping|Routine billing reports|Treatment disclosures are exempt from minimum necessary.
HIPAA 45 CFR 164.524|A covered entity generally must act on a patient's request for access to records within:|30 days|3 days|90 days|1 year|One 30-day extension is allowed.
HIPAA 45 CFR 164.404|Affected individuals must be notified of a breach of unsecured PHI without unreasonable delay and no later than:|60 days|10 days|90 days|180 days|The outer limit is 60 calendar days after discovery.
Drug Addiction Treatment|Since the 2023 change in federal law, prescribing buprenorphine for opioid use disorder requires:|A DEA registration with Schedule III authority, no X-waiver|A separate X-waiver|A narcotic treatment program registration|A DEA Form 222|The DATA waiver requirement was eliminated.`;
  law.trim().split("\n").forEach((l, i) => {
    const [cite, q, right, ...rest] = l.split("|");
    const r = rest.pop(), opts = rest.slice(), a = i % 4;
    opts.splice(a, 0, right);
    items.push({ cite, q, opts, a, r });
  });
  w.FEDERAL_MPJE_EXTRA = items;
})(typeof window !== "undefined" ? window : globalThis);
