// Rx Coach — one disclaimer per feature. Edit the wording here.
(function (w) {
  "use strict";
  const STUDY = "Study practice only, not clinical advice. Questions have not been reviewed by a licensed pharmacist and may contain errors or be out of date; check current guidelines and labeling.";
  const LAW = "Study practice only, not legal advice. Questions have not been reviewed by a lawyer; check the current law and your board or council.";
  const AFFIL = "Not affiliated with or endorsed by NABP®, any board of pharmacy, PSI or The Bahamas Pharmacy Council.";

  const TEXT = {
    home: `Rx Coach is an independent study tool. Scores do not predict exam results. ${AFFIL}`,
    naplex: `${STUDY} Scores do not predict NAPLEX results. ${AFFIL}`,
    mpje: `${LAW} ${AFFIL}`,
    bahamas: `${LAW} Based on the Pharmacy Act, Ch. 227 (LRO 1/2017); later amendments may not be included. ${AFFIL}`,
    saved: "Bookmarks, progress and highlights stay in this browser. Clearing browser data erases them.",
    voice: "Scoring only matches keywords, so it can mark a right answer wrong or a wrong one right. Speech recognition may send your audio to your browser's provider. Do not say patient information.",
    calc: "Study aids only. Never use these results to prepare or dose a medicine; verify independently with an approved reference and a pharmacist.",
    calculator: "Practice tool, not the official exam calculator. Check results, especially units and rounding. Not for patient dosing. Graph zeros and intersections are approximate and can be missed.",
    highlight: "Highlights are saved only in this browser.",
    tutor: "Automated rule-based tutor, not an AI and not a pharmacist. It can be wrong. Not for patient care or medical advice.",
    chat: "Do not share patient information. Messages pass through the Rx Coach server and are not end-to-end encrypted; history is stored on this device. Anyone who opens the invite link first can join.",
    call: "Not for emergencies. Calls may drop or fail to connect, and the other person may see your network (IP) address. Do not discuss identifiable patients.",
    tutoring: "Peer study only, not professional supervision or advice. Shared questions have not been pharmacist-reviewed.",
    record: "Record only with everyone's permission and follow the recording laws where each person is. The file is saved on the recorder's device, who is responsible for it.",
    alerts: "Call alerts are not guaranteed and may arrive late or not at all. They go through your browser maker's notification service. Never rely on them for anything urgent.",
    phone: "Not for emergency calls. Use your phone directly in an emergency. Your carrier's charges apply."
  };

  const note = key => `<p class="feature-note" data-note="${key}">⚠️ ${TEXT[key]}</p>`;
  w.RxNotes = { TEXT, note };
  if (typeof document === "undefined") return;
  // Page sections that do not redraw themselves
  for (const key of ["home", "naplex", "mpje", "bahamas", "saved", "voice", "calc"]) {
    document.getElementById("view-" + key)?.insertAdjacentHTML("beforeend", note(key));
  }
})(typeof window !== "undefined" ? window : globalThis);
