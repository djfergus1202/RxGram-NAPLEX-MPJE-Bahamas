"use strict";
["data-bahamas", "data-naplex-bank", "data-mpje-states", "data-extras", "data-drugs", "data-drug-cases", "data-federal-law", "data-naplex-suite", "data-law-suite"].forEach(name => {
  globalThis.window = globalThis;
  require(`../public/data/${name}.js`);
});
require("../public/js/calc.js");
require("../public/js/engine.js");

const catalog = globalThis.RxEngine.catalog();
const all = [...catalog.naplex, ...Object.values(catalog.mpje).flat(), ...catalog.bahamas];
const byKey = new Map(all.map(e => [e.key, e]));

module.exports = {
  tracks: () => ({
    naplex: { exams: catalog.naplex.length, questionsPerExam: globalThis.RxEngine.NAPLEX_LENGTH },
    mpje: { jurisdictions: Object.keys(catalog.mpje), examsPerJurisdiction: 100, questionsPerExam: globalThis.RxEngine.MPJE_LENGTH },
    bahamas: { exams: catalog.bahamas.length, questionsPerExam: 10 }
  }),
  list: (track, state) => track === "mpje" ? (state ? catalog.mpje[state] : Object.values(catalog.mpje).flat()) : catalog[track],
  exam: key => { const e = byKey.get(key); return e ? { ...e, questions: globalThis.RxEngine.build(e) } : null; }
};
