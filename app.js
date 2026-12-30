// Rx Coach — Purple Webservice Frontend: NAPLEX (200×220 Qs) • MPJE (8×100) • Bahamas Ch. 227 (100)
(function () {
  const STORE_KEY = "rxcoach_suite_v2";
  const PER_PAGE = 24;
  let apiOnline = false;

  const defaultState = {
    theme: "light",
    streak: 1,
    lastDate: new Date().toISOString().slice(0, 10),
    completed: {}, // { [examKey]: { score, total, pct, date } }
    saved: [],     // [examKey]
    srs: {}        // { [cardId]: { reps, interval, ease, due } }
  };

  let state = loadState();
  let activeView = "home";
  let searchQ = "";
  let naplexDomain = "All";
  let naplexPage = 1;
  let mpjeState = "DC";
  let mpjePage = 1;
  let bsPart = "All";
  let bsPage = 1;

  // Active Exam Runner
  let curExam = null; // { key, title, tag, grad, questions, idx, answers, paused, secs }
  let timerHandle = null;

  // Voice + SM-2
  let curCRId = null;
  let crShown = false;
  let recognition = null;
  let recording = false;

  function loadState() {
    try {
      const r = localStorage.getItem(STORE_KEY);
      return r ? Object.assign(structuredClone(defaultState), JSON.parse(r)) : structuredClone(defaultState);
    } catch { return structuredClone(defaultState); }
  }
  function saveState() {
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastDate !== today) {
      state.streak = (new Date(today) - new Date(state.lastDate)) / 86400000 === 1 ? state.streak + 1 : 1;
      state.lastDate = today;
    }
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
    if (apiOnline) {
      fetch("/api/v1/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state)
      }).catch(() => {});
    }
    updateStats();
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9./+\-\s]/g, "").replace(/\s+/g, " ").trim();
  }

  // Deterministic seeded PRNG so every exam # is unique & reproducible
  function seededRng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function pickDeterministic(pool, count, seedKey) {
    const rng = seededRng(hashStr(seedKey));
    const arr = pool.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, Math.min(count, arr.length));
  }

  // =========================================================================
  // BUILD ALL 1,100 EXAM METADATA OBJECTS
  // =========================================================================
  const NAPLEX_EXAMS = Array.from({ length: 200 }, (_, i) => {
    const n = i + 1;
    const dom = window.NAPLEX_DOMAINS[i % window.NAPLEX_DOMAINS.length];
    return {
      key: `NAPLEX-${n}`,
      track: "naplex",
      num: n,
      domain: dom,
      title: `NAPLEX Exam #${n}`,
      sub: `${dom} Focus • 220 Qs`,
      tag: `NAPLEX 220-Q • ${dom}`,
      grad: "g-naplex"
    };
  });

  const MPJE_EXAMS_BY_STATE = {};
  window.MPJE_STATES.forEach(st => {
    MPJE_EXAMS_BY_STATE[st.code] = Array.from({ length: 100 }, (_, i) => {
      const n = i + 1;
      return {
        key: `MPJE-${st.code}-${n}`,
        track: "mpje",
        state: st.code,
        num: n,
        title: `${st.code} MPJE #${n}`,
        sub: `${st.style} • 10 Qs`,
        tag: `${st.code} MPJE • Exam #${n}`,
        grad: st.grad
      };
    });
  });

  const BAHAMAS_EXAMS = Array.from({ length: 100 }, (_, i) => {
    const n = i + 1;
    const part = window.BAHAMAS_PARTS[i % window.BAHAMAS_PARTS.length];
    return {
      key: `BS-${n}`,
      track: "bahamas",
      num: n,
      domain: part,
      title: `Bahamas Exam #${n}`,
      sub: `Ch. 227: ${part} • 10 Qs`,
      tag: `Bahamas Ch. 227 • ${part}`,
      grad: "g-bs"
    };
  });

  function findExamByKey(key) {
    if (key.startsWith("NAPLEX-")) return NAPLEX_EXAMS.find(e => e.key === key);
    if (key.startsWith("BS-")) return BAHAMAS_EXAMS.find(e => e.key === key);
    if (key.startsWith("MPJE-")) {
      const st = key.split("-")[1];
      return (MPJE_EXAMS_BY_STATE[st] || []).find(e => e.key === key);
    }
    return null;
  }

  function assembleQuestions(exam) {
    if (window.RX_GEN) {
      if (exam.track === "naplex") return window.RX_GEN.buildNaplex220(exam.key, exam.domain);
      if (exam.track === "bahamas") return window.RX_GEN.buildBahamas(exam.key, exam.domain, 10);
      if (exam.track === "mpje") return window.RX_GEN.buildMpje(exam.key, exam.state, 10);
    }
    return [];
  }

  function gradeQ(q, ans) {
    if (window.RX_GEN && typeof window.RX_GEN.gradeAnswer === "function") {
      return window.RX_GEN.gradeAnswer(q, ans);
    }
    return Number(ans) === Number(q.a);
  }

  // Theme
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const b = document.getElementById("themeBtn");
    if (b) b.textContent = state.theme === "dark" ? "☀️" : "🌙";
  }
  window.toggleTheme = function () {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
  };

  // Global stats
  function updateStats() {
    const keys = Object.keys(state.completed);
    const napDone = keys.filter(k => k.startsWith("NAPLEX-")).length;
    const mpjeDone = keys.filter(k => k.startsWith("MPJE-")).length;
    const bsDone = keys.filter(k => k.startsWith("BS-")).length;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("streakStat", state.streak);
    set("doneStat", keys.length);
    set("statNaplexDone", napDone);
    set("statMpjeDone", mpjeDone);
    set("statBsDone", bsDone);
    set("statSaved", state.saved.length);
  }

  // Views
  window.switchView = function (view, opts) {
    activeView = view;
    if (opts && opts.mpjeState) { mpjeState = opts.mpjeState; mpjePage = 1; }
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === "view-" + view));
    document.querySelectorAll(".ig-tab, .bnav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    if (view === "home") renderHome();
    if (view === "naplex") renderNaplex();
    if (view === "mpje") renderMpje();
    if (view === "bahamas") renderBahamas();
    if (view === "saved") renderSaved();
    if (view === "voice") renderCR();
    if (view === "calc") renderCalc();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.onGlobalSearch = function (v) {
    searchQ = v.trim().toLowerCase();
    if (activeView === "naplex") { naplexPage = 1; renderNaplex(); }
    else if (activeView === "mpje") { mpjePage = 1; renderMpje(); }
    else if (activeView === "bahamas") { bsPage = 1; renderBahamas(); }
    else renderHome();
  };

  // Stories Bar
  function renderStories() {
    const items = [
      { label: "NAPLEX", emoji: "💊", cls: "", fn: "switchView('naplex')" },
      { label: "Bahamas", emoji: "🇧🇸", cls: "bahamas", fn: "switchView('bahamas')" },
      ...window.MPJE_STATES.map(s => ({ label: s.code, emoji: s.emoji, cls: "", fn: `switchView('mpje', {mpjeState:'${s.code}'})` })),
      { label: "Voice", emoji: "🎙️", cls: "", fn: "switchView('voice')" },
      { label: "Calcs", emoji: "🧮", cls: "", fn: "switchView('calc')" },
      { label: "Concepts", emoji: "📚", cls: "", fn: "location.href='concepts.html'" }
    ];
    document.getElementById("storiesRow").innerHTML = items.map(it => `
      <div class="story-item" onclick="${it.fn}">
        <div class="story-ring ${it.cls}"><div class="story-avatar">${it.emoji}</div></div>
        <span class="story-label">${esc(it.label)}</span>
      </div>
    `).join("");
  }

  // Home Feed Tiles
  function renderHome() {
    const done = Object.keys(state.completed);
    const tracks = [
      { grad: "g-naplex", pill: "200 × 220 Qs", emoji: "💊", title: "NAPLEX 2025/2026", sub: "220 questions per exam • Numeric, EHR, TPN & Rx cards", foot: `${done.filter(k => k.startsWith("NAPLEX-")).length}/200 done`, fn: "switchView('naplex')" },
      { grad: "g-concepts", pill: "MASTER OUTLINE", emoji: "📚", title: "Concepts Outline", sub: "Molecule → Receptor → SOAP → Treatment & HBV/HCV tables", foot: "12 modules", fn: "location.href='concepts.html'" },
      { grad: "g-bs", pill: "100 EXAMS", emoji: "🇧🇸", title: "Bahamas Pharmacy Act", sub: "Ch. 227 (LRO 1/2017) • Parts I–XIII & Schedules", foot: `${done.filter(k => k.startsWith("BS-")).length}/100 done`, fn: "switchView('bahamas')" },
      ...window.MPJE_STATES.map(st => ({
        grad: st.grad, pill: "100 EXAMS", emoji: st.emoji, title: `${st.code} MPJE`, sub: `${st.name} • ${st.style}`,
        foot: `${done.filter(k => k.startsWith("MPJE-" + st.code + "-")).length}/100 done`,
        fn: `switchView('mpje', {mpjeState:'${st.code}'})`
      })),
      { grad: "g-voice", pill: "SM-2 VOICE", emoji: "🎙️", title: "Voice Coach + Call/Respond", sub: "Spoken recall + keyword scoring across all tracks", foot: `${window.CR_CARDS.length} cards`, fn: "switchView('voice')" },
      { grad: "g-calc", pill: "SOLVERS", emoji: "🧮", title: "Calc Memory Tricks", sub: "Alligation X-method, SG, %, Ratio, C₁V₁", foot: `${window.CALC_TRICKS.length} tricks`, fn: "switchView('calc')" }
    ].filter(t => !searchQ || (t.title + " " + t.sub).toLowerCase().includes(searchQ));

    document.getElementById("homeGrid").innerHTML = tracks.map(t => `
      <button class="tile ${t.grad}" onclick="${t.fn}">
        <div class="tile-top"><span class="tile-pill">${esc(t.pill)}</span><span class="tile-emoji">${t.emoji}</span></div>
        <div class="tile-mid"><h3>${esc(t.title)}</h3><p>${esc(t.sub)}</p></div>
        <div class="tile-foot"><span>${esc(t.foot)}</span><span>Open →</span></div>
      </button>
    `).join("");
  }

  // Tile renderer helper
  function examTileHTML(e) {
    const rec = state.completed[e.key];
    const saved = state.saved.includes(e.key);
    return `
      <button class="tile tile-compact ${e.grad}" onclick="startExam('${e.key}')">
        <div class="tile-top">
          <span class="tile-pill">#${e.num}</span>
          <span>${saved ? "🔖" : ""} ${rec ? `<span class="tile-done-badge">${rec.pct}%</span>` : ""}</span>
        </div>
        <div class="tile-mid">
          <h3>${esc(e.title)}</h3>
          <p>${esc(e.sub)}</p>
        </div>
        <div class="tile-foot">
          <span>${rec ? "Retake" : "Start Exam"}</span>
          <span>→</span>
        </div>
      </button>
    `;
  }

  function renderPager(elId, page, totalPages, fnName) {
    const el = document.getElementById(elId);
    if (totalPages <= 1) { el.innerHTML = ""; return; }
    el.innerHTML = `
      <button class="btn btn-soft" ${page <= 1 ? "disabled" : ""} onclick="${fnName}(${page - 1})">← Prev</button>
      <span class="small muted">Page <strong>${page}</strong> of ${totalPages}</span>
      <button class="btn btn-soft" ${page >= totalPages ? "disabled" : ""} onclick="${fnName}(${page + 1})">Next →</button>
    `;
  }

  // NAPLEX (200)
  window.setNaplexDomain = d => { naplexDomain = d; naplexPage = 1; renderNaplex(); };
  window.setNaplexPage = p => { naplexPage = p; renderNaplex(); window.scrollTo({ top: 0, behavior: "smooth" }); };
  function renderNaplex() {
    const done = Object.keys(state.completed).filter(k => k.startsWith("NAPLEX-")).length;
    document.getElementById("naplexDoneBadge").textContent = `${done}/200`;
    document.getElementById("naplexProg").style.width = `${(done / 200) * 100}%`;
    const chips = ["All", ...window.NAPLEX_DOMAINS];
    document.getElementById("naplexChips").innerHTML = chips.map(d =>
      `<button class="chip ${naplexDomain === d ? "active" : ""}" onclick="setNaplexDomain('${esc(d)}')">${esc(d)}</button>`
    ).join("");
    const filtered = NAPLEX_EXAMS.filter(e =>
      (naplexDomain === "All" || e.domain === naplexDomain) &&
      (!searchQ || (e.title + " " + e.sub).toLowerCase().includes(searchQ))
    );
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    naplexPage = Math.min(naplexPage, totalPages);
    const slice = filtered.slice((naplexPage - 1) * PER_PAGE, naplexPage * PER_PAGE);
    document.getElementById("naplexGrid").innerHTML = slice.map(examTileHTML).join("");
    renderPager("naplexPager", naplexPage, totalPages, "setNaplexPage");
  }

  // MPJE (8 × 100)
  window.setMpjeState = code => { mpjeState = code; mpjePage = 1; renderMpje(); };
  window.setMpjePage = p => { mpjePage = p; renderMpje(); window.scrollTo({ top: 0, behavior: "smooth" }); };
  function renderMpje() {
    document.getElementById("mpjeStateChips").innerHTML = window.MPJE_STATES.map(s =>
      `<button class="chip ${mpjeState === s.code ? "active" : ""}" onclick="setMpjeState('${s.code}')">${s.emoji} ${s.code} (100)</button>`
    ).join("");
    const st = window.MPJE_STATES.find(s => s.code === mpjeState);
    const done = Object.keys(state.completed).filter(k => k.startsWith(`MPJE-${mpjeState}-`)).length;
    document.getElementById("mpjeStateDoneBadge").textContent = `${done}/100`;
    document.getElementById("mpjeProg").style.width = `${done}%`;
    document.getElementById("mpjeStateMeta").textContent = `${st.name} • ${st.style} • Focus: ${st.focus}`;
    const filtered = (MPJE_EXAMS_BY_STATE[mpjeState] || []).filter(e => !searchQ || (e.title + " " + e.sub).toLowerCase().includes(searchQ));
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    mpjePage = Math.min(mpjePage, totalPages);
    const slice = filtered.slice((mpjePage - 1) * PER_PAGE, mpjePage * PER_PAGE);
    document.getElementById("mpjeGrid").innerHTML = slice.map(examTileHTML).join("");
    renderPager("mpjePager", mpjePage, totalPages, "setMpjePage");
  }

  // Bahamas (100)
  window.setBsPart = p => { bsPart = p; bsPage = 1; renderBahamas(); };
  window.setBsPage = p => { bsPage = p; renderBahamas(); window.scrollTo({ top: 0, behavior: "smooth" }); };
  function renderBahamas() {
    const done = Object.keys(state.completed).filter(k => k.startsWith("BS-")).length;
    document.getElementById("bsDoneBadge").textContent = `${done}/100`;
    document.getElementById("bsProg").style.width = `${done}%`;
    const chips = ["All", ...window.BAHAMAS_PARTS];
    document.getElementById("bsChips").innerHTML = chips.map(p =>
      `<button class="chip ${bsPart === p ? "active" : ""}" onclick="setBsPart('${esc(p)}')">${esc(p)}</button>`
    ).join("");
    const filtered = BAHAMAS_EXAMS.filter(e =>
      (bsPart === "All" || e.domain === bsPart) &&
      (!searchQ || (e.title + " " + e.sub).toLowerCase().includes(searchQ))
    );
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    bsPage = Math.min(bsPage, totalPages);
    const slice = filtered.slice((bsPage - 1) * PER_PAGE, bsPage * PER_PAGE);
    document.getElementById("bsGrid").innerHTML = slice.map(examTileHTML).join("");
    renderPager("bsPager", bsPage, totalPages, "setBsPage");
  }

  // Saved
  function renderSaved() {
    const items = state.saved.map(findExamByKey).filter(Boolean);
    document.getElementById("savedGrid").innerHTML = items.length
      ? items.map(examTileHTML).join("")
      : `<div class="panel" style="grid-column:1/-1;text-align:center;">No saved exams yet. Open any exam and tap 🔖 to bookmark it!</div>`;
  }

  // =========================================================================
  // EXAM PLAYER MODAL (WITH PAUSE/RESUME TIMER)
  // =========================================================================
  window.startExam = async function (key) {
    const meta = findExamByKey(key);
    if (!meta) return;
    let questions = null;
    if (apiOnline) {
      try {
        const res = await fetch("/api/v1/exams/" + encodeURIComponent(key));
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.questions)) questions = data.questions;
        }
      } catch {}
    }
    if (!questions) questions = assembleQuestions(meta);
    const isNaplex = meta.track === "naplex";
    curExam = {
      key: meta.key, title: meta.title, tag: meta.tag, grad: meta.grad, track: meta.track,
      questions, idx: 0, answers: {}, submitted: {}, paused: false,
      secs: isNaplex ? 6 * 3600 : 0, countdown: isNaplex, finished: false
    };
    document.getElementById("examModal").classList.add("open");
    updateTimerDisplay();
    startTimer();
    renderExam();
  };
  function updateTimerDisplay() {
    const el = document.getElementById("examTimer");
    if (!el || !curExam) return;
    const t = Math.max(0, curExam.secs);
    const h = Math.floor(t / 3600);
    const m = String(Math.floor((t % 3600) / 60)).padStart(2, "0");
    const s = String(t % 60).padStart(2, "0");
    el.textContent = curExam.countdown ? `${String(h).padStart(2, "0")}:${m}:${s}` : `${m}:${s}`;
  }
  window.closeExam = function () {
    stopTimer();
    curExam = null;
    document.getElementById("examModal").classList.remove("open");
    if (activeView === "naplex") renderNaplex();
    if (activeView === "mpje") renderMpje();
    if (activeView === "bahamas") renderBahamas();
    if (activeView === "saved") renderSaved();
    if (activeView === "home") renderHome();
  };
  function startTimer() {
    stopTimer();
    timerHandle = setInterval(() => {
      if (curExam && !curExam.paused && !curExam.finished) {
        if (curExam.countdown) curExam.secs = Math.max(0, curExam.secs - 1);
        else curExam.secs++;
        updateTimerDisplay();
      }
    }, 1000);
  }
  function stopTimer() { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } }
  window.togglePause = function () {
    if (!curExam || curExam.finished) return;
    curExam.paused = !curExam.paused;
    document.getElementById("pauseBtn").textContent = curExam.paused ? "▶ Resume" : "⏸ Pause";
    renderExam();
  };
  window.toggleBookmarkCurrent = function () {
    if (!curExam) return;
    const i = state.saved.indexOf(curExam.key);
    if (i >= 0) state.saved.splice(i, 1); else state.saved.push(curExam.key);
    saveState();
    document.getElementById("bookmarkBtn").textContent = i >= 0 ? "🔖" : "🔖 Saved";
  };

  function renderExam() {
    if (!curExam) return;
    document.getElementById("examHead").className = "modal-head " + curExam.grad;
    document.getElementById("examTag").textContent = curExam.tag;
    document.getElementById("examTitle").textContent = curExam.title;
    document.getElementById("bookmarkBtn").textContent = state.saved.includes(curExam.key) ? "🔖 Saved" : "🔖";
    const body = document.getElementById("examBody");
    const foot = document.getElementById("examFoot");

    if (curExam.paused) {
      body.innerHTML = `<div class="pause-overlay"><div style="font-size:2.5rem;">⏸</div><h3 class="mt-2">Exam Paused</h3><p class="muted small mt-2">Timer is frozen and question stem is hidden.</p><button class="btn btn-primary mt-3" onclick="togglePause()">▶ Resume Exam</button></div>`;
      foot.innerHTML = "";
      return;
    }

    if (curExam.finished) {
      const total = curExam.questions.length;
      const correct = curExam.questions.filter((q, idx) => gradeQ(q, curExam.answers[idx])).length;
      const pct = Math.round((correct / total) * 100);
      body.innerHTML = `
        <div class="pause-overlay">
          <div style="font-size:3rem;">${pct >= 75 ? "🎉" : "📚"}</div>
          <h2 class="mt-2">${pct}% (${correct}/${total})</h2>
          <p class="muted small mt-2">${pct >= 75 ? "Strong pass! Ready for the next exam tile." : "Review the rationales and retake for mastery."}</p>
          <div class="flex-gap mt-3" style="justify-content:center;">
            <button class="btn btn-soft" onclick="startExam('${curExam.key}')">↻ Retake Exam</button>
            <button class="btn btn-primary" onclick="closeExam()">Done</button>
          </div>
        </div>`;
      foot.innerHTML = `<span class="small muted">Saved to your profile progress</span>`;
      return;
    }

    const q = curExam.questions[curExam.idx];
    const chosen = curExam.answers[curExam.idx];
    const isNumeric = q.type === "numeric";
    const hasAns = isNumeric ? !!curExam.submitted[curExam.idx] : chosen !== undefined;
    const isRight = hasAns && gradeQ(q, chosen);
    const letters = ["A", "B", "C", "D", "E"];

    const pills = curExam.questions.map((qq, i) => {
      const a = curExam.answers[i];
      const sub = qq.type === "numeric" ? !!curExam.submitted[i] : a !== undefined;
      const cls = i === curExam.idx ? "cur" : "";
      const st = !sub ? "" : (gradeQ(qq, a) ? "ok" : "bad");
      return `<button class="q-pill ${cls} ${st}" onclick="jumpQ(${i})">${i + 1}</button>`;
    }).join("");

    // Visual artifacts: TPN form, Rx card, Renal table
    let visualHTML = "";
    if (q.tpnForm) {
      visualHTML += `
        <div class="tpn-card">
          <div class="tpn-title">🧾 ${esc(q.tpnForm.facility)} — TPN Order Form</div>
          <div class="tpn-grid">
            <div>
              <p><strong>Amino Acids:</strong> ${esc(q.tpnForm.aa)}</p>
              <p><strong>Dextrose:</strong> ${esc(q.tpnForm.dex)}</p>
              <p><strong>Final Volume:</strong> ${esc(q.tpnForm.finalVol)}</p>
              <p class="small muted mt-2">${esc(q.tpnForm.additives)}</p>
            </div>
            <div>
              <table class="tpn-table">
                <thead><tr><th>Electrolyte / Additive</th><th>Amount</th></tr></thead>
                <tbody>${q.tpnForm.electrolytes.map(([k, v]) => `<tr><td>${esc(k)}</td><td><strong>${esc(v)}</strong></td></tr>`).join("")}</tbody>
              </table>
            </div>
          </div>
        </div>`;
    }
    if (q.rxCard) {
      visualHTML += `
        <div class="rx-card">
          <div class="rx-head"><span>${esc(q.rxCard.clinic)}</span><span>${esc(q.rxCard.patient)}</span></div>
          <div><span class="rx-symbol">℞</span><strong>${esc(q.rxCard.rx)}</strong></div>
          <div class="mt-2"><strong>Sig:</strong> ${esc(q.rxCard.sig)}</div>
          <div class="small muted mt-2">Disp: ${esc(q.rxCard.disp)}</div>
        </div>`;
    }
    if (q.renalTable) {
      visualHTML += `
        <div class="mb-2">
          <div class="small" style="font-weight:800;color:var(--accent);">${esc(q.renalTable.title)}</div>
          <div class="small muted">${esc(q.renalTable.labs)}</div>
          <table class="dosing-table">
            <thead><tr>${q.renalTable.headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
            <tbody>${q.renalTable.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
          </table>
        </div>`;
    }

    const answerBlock = isNumeric
      ? `<div class="numeric-wrap">
          <label class="small" style="font-weight:800;">Answer:</label>
          <input id="numAnsInput" class="numeric-input" type="text" inputmode="decimal" placeholder="Enter number…" value="${chosen !== undefined ? esc(chosen) : ""}" ${hasAns ? "disabled" : ""} onkeydown="if(event.key==='Enter') submitNumeric()" />
          ${q.unit ? `<span class="numeric-unit">${esc(q.unit)}</span>` : ""}
          ${!hasAns ? `<button class="btn btn-primary" onclick="submitNumeric()">Submit Answer</button>` : ""}
        </div>`
      : `<div>
          ${q.opts.map((o, idx) => {
            let cls = "";
            if (hasAns) {
              if (idx === q.a) cls = "correct";
              else if (idx === chosen && chosen !== q.a) cls = "wrong";
            }
            return `<button class="opt-btn ${cls}" ${hasAns ? "disabled" : ""} onclick="pickOpt(${idx})"><span class="opt-letter">${letters[idx] || idx + 1}</span><span>${esc(o)}</span></button>`;
          }).join("")}
        </div>`;

    const rationaleBlock = hasAns
      ? `<div class="rationale-box"><strong>${isRight ? "✅ Correct!" : `❌ Incorrect.${isNumeric ? ` Expected: ${q.numAns} ${q.unit || ""}` : ""}`}</strong> ${esc(q.r)}</div>`
      : "";

    const promptHTML = `
      ${visualHTML}
      <p class="mb-3" style="font-size:1.01rem;font-weight:700;">${esc(q.q)}</p>
      ${answerBlock}
      ${rationaleBlock}
    `;

    const mainContent = q.ehrCase
      ? `<div class="split-pane">
          <div class="ehr-panel">
            <div class="ehr-header">📋 ${esc(q.ehrCase.header)}</div>
            ${q.ehrCase.sections.map(([label, text]) => `<div class="ehr-sec"><strong>${esc(label)}</strong><span>${esc(text)}</span></div>`).join("")}
          </div>
          <div>${promptHTML}</div>
        </div>`
      : promptHTML;

    body.innerHTML = `
      <div class="q-pills">${pills}</div>
      <div class="flex-between mb-2">
        <span class="small muted">Question <strong>${curExam.idx + 1}</strong> of ${curExam.questions.length} ${isNumeric ? "• Numeric Entry" : ""}</span>
        <span class="cite-tag">${esc(q.cite)}</span>
      </div>
      ${mainContent}
    `;

    const answeredAll = Object.keys(curExam.answers).length === curExam.questions.length;
    foot.innerHTML = `
      <button class="btn btn-soft" ${curExam.idx <= 0 ? "disabled" : ""} onclick="jumpQ(${curExam.idx - 1})">← Prev</button>
      <div class="flex-gap">
        ${curExam.idx < curExam.questions.length - 1
          ? `<button class="btn btn-primary" onclick="jumpQ(${curExam.idx + 1})">Next →</button>`
          : `<button class="btn btn-ig" onclick="finishExam()">${answeredAll ? "Finish Exam ✓" : "Submit & Score"}</button>`}
      </div>
    `;
  }

  window.jumpQ = i => { if (!curExam) return; curExam.idx = i; renderExam(); };
  window.pickOpt = idx => {
    if (!curExam) return;
    curExam.answers[curExam.idx] = idx;
    renderExam();
  };
  window.submitNumeric = () => {
    if (!curExam) return;
    const el = document.getElementById("numAnsInput");
    const val = el ? el.value.trim() : "";
    if (val === "") return;
    curExam.answers[curExam.idx] = val;
    curExam.submitted[curExam.idx] = true;
    renderExam();
  };
  window.finishExam = () => {
    if (!curExam) return;
    const total = curExam.questions.length;
    const correct = curExam.questions.filter((q, i) => gradeQ(q, curExam.answers[i])).length;
    const pct = Math.round((correct / total) * 100);
    state.completed[curExam.key] = { score: correct, total, pct, date: new Date().toISOString().slice(0, 10) };
    saveState();
    curExam.finished = true;
    renderExam();
  };

  // =========================================================================
  // VOICE COACH + SM-2
  // =========================================================================
  function getDueCR() {
    const now = Date.now();
    return window.CR_CARDS.filter(c => !state.srs[c.id] || state.srs[c.id].due <= now);
  }
  function renderCR() {
    const due = getDueCR();
    const mastered = window.CR_CARDS.filter(c => state.srs[c.id] && state.srs[c.id].interval >= 6).length;
    document.getElementById("crMastered").textContent = `${mastered}/${window.CR_CARDS.length}`;
    document.getElementById("crDue").textContent = due.length;
    document.getElementById("crProg").style.width = `${(mastered / window.CR_CARDS.length) * 100}%`;
    const pool = due.length ? due : window.CR_CARDS;
    const card = pool.find(c => c.id === curCRId) || pool[0];
    curCRId = card.id;
    document.getElementById("crStage").innerHTML = `
      <div class="cr-card">
        <div class="flex-between small muted">
          <span>${esc(card.ch)} • <span class="cite-tag">${esc(card.cite)}</span></span>
          <span>#${card.id}/${window.CR_CARDS.length}</span>
        </div>
        <div class="cr-prompt">${esc(card.p)}</div>
        <div class="flex-gap" style="justify-content:center;">
          <button class="btn btn-soft" onclick='speakPrompt(${JSON.stringify(card.p)})'>🔊 Listen</button>
          <button class="btn btn-primary" onclick="crShown=!crShown; renderCR();">${crShown ? "Hide Answer" : "Reveal Answer"}</button>
        </div>
        <div class="voice-box">
          <div class="flex-gap">
            <button id="micBtn" class="mic-btn ${recording ? "recording" : ""}" onclick="toggleVoice()">${recording ? "⏹ Stop" : "🎙️ Speak Answer"}</button>
            <button class="btn btn-soft" onclick="analyzeVoice(${card.id})">🧠 Analyze</button>
          </div>
          <textarea id="voiceTx" class="voice-textarea" placeholder="Speak or type your answer for instant keyword coaching…"></textarea>
          <div id="voiceFb" class="mt-2"></div>
        </div>
        ${crShown ? `
          <div class="cr-answer"><p>${esc(card.a)}</p><div class="cr-mnemonic">💡 ${esc(card.m)}</div></div>
          <div class="srs-row">
            <button class="srs-btn btn-danger" onclick="rateCR(${card.id},1)">Again<span>10m</span></button>
            <button class="srs-btn btn-warn" onclick="rateCR(${card.id},2)">Hard<span>1d</span></button>
            <button class="srs-btn btn-success" onclick="rateCR(${card.id},3)">Good<span>1–6d</span></button>
            <button class="srs-btn btn-purple" onclick="rateCR(${card.id},4)">Easy<span>4d+</span></button>
          </div>` : ""}
      </div>`;
  }
  window.rateCR = function (id, q) {
    const prev = state.srs[id] || { reps: 0, interval: 0, ease: 2.5, due: 0 };
    let { reps, interval, ease } = prev;
    if (q === 1) { reps = 0; interval = 0; ease = Math.max(1.3, ease - 0.2); prev.due = Date.now() + 600000; }
    else {
      if (q === 2) { interval = Math.max(1, Math.round((interval || 1) * 1.2)); ease = Math.max(1.3, ease - 0.15); }
      if (q === 3) { interval = reps === 0 ? 1 : reps === 1 ? 6 : Math.round(interval * ease); reps++; }
      if (q === 4) { interval = reps === 0 ? 4 : Math.round((interval || 3) * ease * 1.3); reps++; ease += 0.15; }
      prev.due = Date.now() + interval * 86400000;
    }
    state.srs[id] = { reps, interval, ease, due: prev.due };
    saveState(); curCRId = null; crShown = false; stopVoice(); renderCR();
  };
  window.resetSRS = () => { state.srs = {}; saveState(); curCRId = null; crShown = false; renderCR(); };
  window.speakPrompt = txt => { if ("speechSynthesis" in window) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(txt)); } };
  window.toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Use the text box below if your browser lacks SpeechRecognition."); return; }
    if (recording) { stopVoice(); return; }
    recognition = new SR(); recognition.lang = "en-US"; recognition.continuous = true; recognition.interimResults = true;
    let base = (document.getElementById("voiceTx")?.value || "").trim();
    if (base) base += " ";
    recognition.onresult = e => {
      let txt = base;
      for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript + " ";
      const el = document.getElementById("voiceTx"); if (el) el.value = txt.trim();
    };
    recognition.onerror = stopVoice;
    recognition.onend = () => { recording = false; renderCR(); };
    recognition.start(); recording = true;
    const b = document.getElementById("micBtn"); if (b) { b.classList.add("recording"); b.textContent = "⏹ Stop"; }
  };
  function stopVoice() { if (recognition) { try { recognition.stop(); } catch {} recognition = null; } recording = false; }
  window.analyzeVoice = id => {
    const card = window.CR_CARDS.find(c => c.id === id);
    const tx = norm(document.getElementById("voiceTx")?.value || "");
    const out = document.getElementById("voiceFb");
    if (!tx || !card) return;
    const hits = card.kw.filter(k => tx.includes(norm(k)));
    const misses = card.kw.filter(k => !tx.includes(norm(k)));
    const pct = Math.round((hits.length / card.kw.length) * 100);
    out.innerHTML = `<div class="mb-2"><strong>Match: ${pct}%</strong> (${hits.length}/${card.kw.length})</div><div>${hits.map(h => `<span class="kw-tag kw-hit">✓ ${esc(h)}</span>`).join("")}${misses.map(m => `<span class="kw-tag kw-miss">✗ ${esc(m)}</span>`).join("")}</div>`;
  };

  // =========================================================================
  // CALC TRICKS + LIVE SOLVERS
  // =========================================================================
  function renderCalc() {
    document.getElementById("calcSolvers").innerHTML = `
      <div class="calc-grid">
        <div class="trick-card" style="box-shadow:none;background:var(--surface-2);">
          <span class="trick-badge">Alligation X-Method</span>
          <div class="solver-row">
            <div><label>High %</label><input id="alH" type="number" value="20" oninput="sAllig()"></div>
            <div><label>Low %</label><input id="alL" type="number" value="5" oninput="sAllig()"></div>
            <div><label>Target %</label><input id="alT" type="number" value="10" oninput="sAllig()"></div>
            <div><label>Total Qty</label><input id="alQ" type="number" value="100" oninput="sAllig()"></div>
          </div>
          <div id="alOut" class="formula-box"></div>
        </div>
        <div class="trick-card" style="box-shadow:none;background:var(--surface-2);">
          <span class="trick-badge">SG &amp; C₁V₁ = C₂V₂</span>
          <div class="solver-row">
            <div><label>mL</label><input id="sgV" type="number" value="250" oninput="sSG()"></div>
            <div><label>SG</label><input id="sgG" type="number" step="any" value="1.25" oninput="sSG()"></div>
          </div>
          <div id="sgO" class="formula-box"></div>
          <div class="solver-row">
            <div><label>C₁%</label><input id="c1" type="number" value="70" oninput="sDil()"></div>
            <div><label>C₂%</label><input id="c2" type="number" value="35" oninput="sDil()"></div>
            <div><label>V₂ mL</label><input id="v2" type="number" value="500" oninput="sDil()"></div>
          </div>
          <div id="dilO" class="formula-box"></div>
        </div>
      </div>`;
    sAllig(); sSG(); sDil();
    document.getElementById("calcGrid").innerHTML = window.CALC_TRICKS.map(t => `
      <div class="trick-card">
        <span class="trick-badge">${esc(t.badge)}</span>
        <h3 class="mb-2">${esc(t.title)}</h3>
        <p class="small">${esc(t.trick)}</p>
        <div class="formula-box">${esc(t.formula)}</div>
        <p class="small" style="white-space:pre-line;"><strong>Example:</strong>\n${esc(t.example)}</p>
      </div>`).join("");
  }
  window.sAllig = () => {
    const H = +document.getElementById("alH").value, L = +document.getElementById("alL").value, T = +document.getElementById("alT").value, Q = +document.getElementById("alQ").value;
    const o = document.getElementById("alOut");
    if (!(T > L && T < H) || Q <= 0) { o.textContent = "Target must be between Low % and High %."; return; }
    const pH = T - L, pL = H - T, tot = pH + pL;
    o.textContent = `${H}%: ${pH} parts (${((pH/tot)*Q).toFixed(1)})  |  ${L}%: ${pL} parts (${((pL/tot)*Q).toFixed(1)})`;
  };
  window.sSG = () => {
    const v = +document.getElementById("sgV").value, g = +document.getElementById("sgG").value;
    document.getElementById("sgO").textContent = `${v} mL × ${g} SG = ${(v * g).toFixed(2)} g`;
  };
  window.sDil = () => {
    const c1 = +document.getElementById("c1").value, c2 = +document.getElementById("c2").value, v2 = +document.getElementById("v2").value;
    const v1 = (c2 * v2) / c1;
    document.getElementById("dilO").textContent = v1 > v2 ? "C₁ must be ≥ C₂" : `${v1.toFixed(1)} mL of ${c1}% + ${(v2 - v1).toFixed(1)} mL diluent`;
  };

  // Boot + Detect Webservice API
  applyTheme();
  renderStories();
  renderHome();
  updateStats();
  if (location.protocol.startsWith("http")) {
    fetch("/api/v1/health")
      .then(r => r.ok ? r.json() : null)
      .then(h => {
        if (!h) return;
        apiOnline = true;
        const badge = document.getElementById("wsBadge");
        if (badge) badge.textContent = "🟢 Webservice Live";
        return fetch("/api/v1/state").then(r => r.ok ? r.json() : null);
      })
      .then(remote => {
        if (remote && remote.completed) {
          state = Object.assign(structuredClone(defaultState), state, remote);
          applyTheme();
          updateStats();
          renderHome();
        }
      })
      .catch(() => {});
  }
})();
