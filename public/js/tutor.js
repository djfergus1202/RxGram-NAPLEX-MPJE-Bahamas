// Rx Coach — free guided NAPLEX tutor. No AI service: it teaches from the question bank's own rationales.
(function (w) {
  "use strict";
  const LETTERS = "ABCDE";
  const TOPICS = ["Cardiovascular", "Infectious Disease", "Endocrine & Renal", "Neuro & Psych", "Rheum, Heme & Onc", "Calculations & Tox", "Math practice"];
  const HELP = "I can:\n• quiz you by topic (type a topic, or tap one)\n• quiz you on a drug or word, e.g. \"warfarin\"\n• \"drug metformin\" for key facts\n• \"hint\", \"explain\", \"next\" or \"score\"\nI'm a guided tutor, not an AI: my answers come from the Rx Coach question bank.";

  const create = (saved, rng = Math.random) => ({ stats: {}, seen: [], current: null, topic: null, hinted: [], ...saved, rng });
  const pickFrom = (s, list) => list[Math.floor(s.rng() * list.length)];
  const bank = () => [...w.NAPLEX_BANK, ...w.NAPLEX_SUITE].filter(q => !q.type);

  function ask(s, topic, word) {
    s.topic = topic; s.word = word; s.hinted = [];
    let q;
    if (topic === "Math practice") {
      q = w.RxCalc.generate(Math.floor(s.rng() * w.RxCalc.count), s.rng);
    } else {
      let pool = bank().filter(x => (!topic || x.d === topic) && (!word || (x.q + " " + x.opts.join(" ") + " " + x.r).toLowerCase().includes(word)));
      if (!pool.length) return reply(s, `I have no questions mentioning "${word}". Try a generic drug name or pick a topic.`);
      const fresh = pool.filter(x => !s.seen.includes(x.q.slice(0, 60)));
      q = { ...pickFrom(s, fresh.length ? fresh : pool) };
      s.seen = [...s.seen, q.q.slice(0, 60)].slice(-300);
      const order = q.opts.map((_, i) => i).sort(() => s.rng() - 0.5);
      if (!q.opts.some(o => /above|Both A|^All /i.test(o))) { q.opts = order.map(i => q.opts[i]); q.a = order.indexOf(q.a); }
    }
    s.current = { ...q, topic: topic || q.d || "Mixed", done: false };
    const body = q.type === "num" ? `${q.q}\n\nType your number (${q.unit}).` : `${q.q}\n\n${q.opts.map((o, i) => `${LETTERS[i]}. ${o}`).join("\n")}`;
    return reply(s, body, q.type === "num" ? ["Hint", "Explain"] : [...q.opts.map((_, i) => LETTERS[i]), "Hint"]);
  }
  const reply = (s, text, chips) => ({ text, chips: chips || ["Next", "Score", "Help"] });

  function grade(s, answer) {
    const q = s.current;
    const ok = w.RxEngine.isCorrect(q, answer);
    q.done = true;
    const t = (s.stats[q.topic] = s.stats[q.topic] || { right: 0, total: 0 });
    t.total++; if (ok) t.right++;
    const key = q.type === "num" ? `${q.ans} ${q.unit}` : `${LETTERS[q.a]}. ${q.opts[q.a]}`;
    return reply(s, `${ok ? "✅ Correct!" : `❌ Not quite. The answer is ${key}.`}\n\nWhy: ${q.r}`);
  }

  function hint(s) {
    const q = s.current;
    if (!q || q.done) return reply(s, "Ask for a question first, then I can give a hint.", TOPICS);
    if (q.type === "num") return reply(s, "Write the units next to every number and cancel them step by step until only the answer's unit is left.", ["Explain"]);
    const wrong = q.opts.map((_, i) => i).filter(i => i !== q.a && !s.hinted.includes(i));
    if (s.hinted.length >= q.opts.length - 2 || !wrong.length) return reply(s, "You're down to two. Re-read the last sentence of the case, then choose.", LETTERS.slice(0, q.opts.length).split(""));
    const out = pickFrom(s, wrong); s.hinted.push(out);
    return reply(s, `You can rule out ${LETTERS[out]}.`, q.opts.map((_, i) => LETTERS[i]).filter((_, i) => !s.hinted.includes(i)).concat("Hint"));
  }

  function score(s) {
    const rows = Object.entries(s.stats);
    if (!rows.length) return reply(s, "No answers yet. Pick a topic to start.", TOPICS);
    const weakest = rows.slice().sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)[0][0];
    return reply(s, rows.map(([t, v]) => `${t}: ${v.right}/${v.total} (${Math.round(100 * v.right / v.total)}%)`).join("\n") + `\n\nPractice next: ${weakest}.`, [weakest, "Next"]);
  }

  function drug(s, name) {
    const f = w.DRUG_FACTS.find(x => name.length > 2 && (x.g.toLowerCase().includes(name) || x.b.toLowerCase().includes(name)));
    if (!f) return reply(s, `I don't have a drug card for "${name}".`);
    return reply(s, `${f.g} (${f.b})\nClass: ${f.c}\nKey point: ${f.p}`, [`Quiz ${f.g}`, "Next"]);
  }

  function respond(s, input) {
    const text = String(input).trim(), low = text.toLowerCase();
    const q = s.current;
    if (q && !q.done) {
      if (q.type === "num" && /^-?[\d,]*\.?\d+$/.test(low)) return grade(s, low);
      const i = /^[a-e]$/.test(low) ? LETTERS.toLowerCase().indexOf(low) : -1;
      if (q.type !== "num" && i >= 0 && i < q.opts.length) return grade(s, i);
    }
    if (/^(help|hi|hello|menu|start)$/.test(low) || !low) return reply(s, HELP, TOPICS);
    if (low === "hint") return hint(s);
    if (low === "score") return score(s);
    if (low === "explain") {
      if (!q) return reply(s, "Ask for a question first.", TOPICS);
      if (!q.done) { q.done = true; return reply(s, `The answer is ${q.type === "num" ? `${q.ans} ${q.unit}` : `${LETTERS[q.a]}. ${q.opts[q.a]}`}.\n\nWhy: ${q.r}`); }
      return reply(s, q.r);
    }
    if (low === "next" || low === "quiz" || low === "quiz me") return ask(s, s.topic, s.word);
    const topic = TOPICS.find(t => t.toLowerCase() === low || (low.length > 3 && t.toLowerCase().startsWith(low)));
    if (topic) return ask(s, topic);
    let m = low.match(/^drug\s+(.+)/);
    if (m) return drug(s, m[1]);
    m = low.match(/^(?:quiz(?: me)?(?: on| about)?\s+)?([a-z0-9][a-z0-9 \/\-]{2,40})$/);
    if (m) return ask(s, null, m[1]);
    return reply(s, HELP, TOPICS);
  }

  w.RxTutor = { create, respond, TOPICS };
})(typeof window !== "undefined" ? window : globalThis);
