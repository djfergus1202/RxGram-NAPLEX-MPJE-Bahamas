// Shared exam engine: the browser and the web service build identical exams from the same key.
(function (w) {
  const NAPLEX_LENGTH = 220, MPJE_LENGTH = 100, OTHER_LENGTH = 10;

  function seededRng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffle(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const sample = (list, n, rng) => shuffle(list, rng).slice(0, n);

  // Shuffle answer order so position never gives the answer away.
  function reorder(q, rng) {
    if (q.type || q.fixed || q.opts.some(o => /above|Both A|^All /i.test(o))) return q;
    const order = shuffle(q.opts.map((_, i) => i), rng);
    return { ...q, opts: order.map(i => q.opts[i]), a: order.indexOf(q.a) };
  }

  function drugItem(f, all, rng) {
    const kind = Math.floor(rng() * 3);
    const field = ["g", "c", "g"][kind];
    const pool = [...new Set(all.filter(x => x[field] !== f[field]).map(x => x[field]))];
    const same = [...new Set(all.filter(x => x.d === f.d && x[field] !== f[field]).map(x => x[field]))];
    const wrong = sample(same.length >= 3 ? same : pool, 3, rng);
    const q = kind === 0 ? `What is the generic name of ${f.b}?`
      : kind === 1 ? `${f.g} (${f.b}) belongs to which drug class?`
      : `Which medication matches this safety or counseling point: ${f.p}?`;
    return { d: f.d, cite: "Drug facts", q, opts: [f[field], ...wrong], a: 0, r: `${f.g} (${f.b}): ${f.c}. Key point: ${f.p}.` };
  }

  function buildNaplex(exam) {
    const rng = seededRng(hashStr(exam.key));
    const calcTarget = exam.domain === "Calculations & Tox" ? 110 : 88;
    const clinicalTarget = NAPLEX_LENGTH - calcTarget;
    const rank = list => shuffle(list, rng).sort((x, y) => (y.d === exam.domain) - (x.d === exam.domain));
    const bank = rank([...w.NAPLEX_BANK, ...w.NAPLEX_SUITE]).slice(0, 108);
    const drugs = rank(w.DRUG_FACTS).slice(0, clinicalTarget - bank.length).map(f => drugItem(f, w.DRUG_FACTS, rng));
    const calcs = [], seen = new Set();
    const order = shuffle([...Array(w.RxCalc.count).keys()], rng);
    for (let i = 0; calcs.length < calcTarget && i < calcTarget * 20; i++) {
      const q = w.RxCalc.generate(order[i % order.length], rng);
      if (!seen.has(q.q)) { seen.add(q.q); calcs.push(q); }
    }
    return shuffle([...bank, ...drugs, ...calcs], rng).map(q => reorder(q, rng));
  }

  function buildMpje(exam) {
    const rng = seededRng(hashStr(exam.key));
    const pool = [...(w.STATE_MPJE_SPECIFIC[exam.state] || []), ...(w.LAW_SUITE[exam.state] || [])];
    const state = sample([...new Map(pool.map(q => [q.q, q])).values()], MPJE_LENGTH / 2, rng);
    const federal = sample([...w.FEDERAL_MPJE_BANK, ...w.FEDERAL_MPJE_EXTRA], MPJE_LENGTH - state.length, rng);
    return shuffle([...state, ...federal], rng).map(q => reorder(q, rng));
  }

  function buildBahamas(exam) {
    const rng = seededRng(hashStr(exam.key));
    const primary = sample(w.BAHAMAS_BANK.filter(q => q.p === exam.domain), 4, rng);
    const rest = sample(w.BAHAMAS_BANK.filter(q => q.p !== exam.domain), OTHER_LENGTH - primary.length, rng);
    return [...primary, ...rest].map(q => reorder(q, rng));
  }

  function catalog() {
    const naplex = Array.from({ length: 200 }, (_, i) => {
      const domain = w.NAPLEX_DOMAINS[i % w.NAPLEX_DOMAINS.length];
      return { key: `NAPLEX-${i + 1}`, track: "naplex", num: i + 1, domain, length: NAPLEX_LENGTH, title: `NAPLEX Exam #${i + 1}`,
        sub: `${domain} Focus • ${NAPLEX_LENGTH} Qs`, tag: `NAPLEX • ${domain}`, grad: "g-naplex" };
    });
    const mpje = {};
    w.MPJE_STATES.forEach(st => {
      mpje[st.code] = Array.from({ length: 100 }, (_, i) => ({ key: `MPJE-${st.code}-${i + 1}`, track: "mpje", state: st.code, num: i + 1,
        length: MPJE_LENGTH, title: `${st.code} MPJE #${i + 1}`, sub: `${st.style} • ${MPJE_LENGTH} Qs`, tag: `${st.code} MPJE • Exam #${i + 1}`, grad: st.grad }));
    });
    const bahamas = Array.from({ length: 100 }, (_, i) => {
      const domain = w.BAHAMAS_PARTS[i % w.BAHAMAS_PARTS.length];
      return { key: `BS-${i + 1}`, track: "bahamas", num: i + 1, domain, length: OTHER_LENGTH, title: `Bahamas Exam #${i + 1}`,
        sub: `Ch. 227: ${domain} • ${OTHER_LENGTH} Qs`, tag: `Bahamas Ch. 227 • ${domain}`, grad: "g-bs" };
    });
    return { naplex, mpje, bahamas };
  }

  const build = exam => ({ naplex: buildNaplex, mpje: buildMpje, bahamas: buildBahamas })[exam.track](exam);
  const isCorrect = (q, ans) => ans === undefined || ans === "" ? false
    : q.type === "num" ? Math.abs(Number(String(ans).replace(/,/g, "")) - q.ans) < 0.5 * 10 ** -q.dp + 1e-9 : q.type === "multi" ? Array.isArray(ans) && [...ans].sort().join() === [...q.a].sort().join() : ans === q.a;

  w.RxEngine = { NAPLEX_LENGTH, MPJE_LENGTH, catalog, build, isCorrect };
})(typeof window !== "undefined" ? window : globalThis);
