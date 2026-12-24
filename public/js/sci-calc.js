// Rx Coach — scientific + graphing calculator. Math lives in tools.js (no eval).
(function (w) {
  "use strict";

  // [label, text to insert]; a missing second item inserts the label
  const KEYS = [
    ["sin", "sin("], ["cos", "cos("], ["tan", "tan("], ["π"], ["e"],
    ["sin⁻¹", "asin("], ["cos⁻¹", "acos("], ["tan⁻¹", "atan("], ["ln", "ln("], ["log", "log("],
    ["x²", "^2"], ["^"], ["√", "√("], ["∛", "∛("], ["n!", "!"],
    ["("], [")"], ["%"], ["EE", "E"], ["⌫"],
    ["7"], ["8"], ["9"], ["÷"], ["C"],
    ["4"], ["5"], ["6"], ["×"], ["Ans"],
    ["1"], ["2"], ["3"], ["−"], ["eˣ", "exp("],
    ["0"], ["."], ["x"], ["+"], ["="]
  ];
  const COLORS = ["#7c3aed", "#e11d48", "#0891b2"];
  const HOME = { x0: -10, x1: 10, y0: -10, y1: 10 };
  const short = v => String(Number(v.toPrecision(6))).replace("e", "E");

  function mount(root, opts = {}) {
    let deg = true, ans = 0, view = { ...HOME }, trace = null, drag = null;
    root.classList.add("sci");
    root.innerHTML = `
      <div class="sci-tabs">
        <button type="button" class="sci-tab active" data-tab="sci">Scientific</button>
        <button type="button" class="sci-tab" data-tab="graph">Graph</button>
        <button type="button" class="sci-tab sci-angle" data-do="angle" title="Angle unit">DEG</button>
      </div>
      <div class="sci-pane" data-pane="sci">
        <input class="calc-display" inputmode="none" autocomplete="off" spellcheck="false" aria-label="Calculator entry">
        <output class="calc-result" aria-live="polite"></output>
      </div>
      <div class="sci-pane" data-pane="graph" hidden>
        ${COLORS.map((c, i) => `<label class="sci-fn" style="color:${c}">y${i + 1}=<input autocomplete="off" spellcheck="false" aria-label="Function y${i + 1}" placeholder="${["x^2-4", "2x+1", "100e^(-0.2x)"][i]}"></label>`).join("")}
        <div class="sci-row">
          <button type="button" data-do="plot">Plot</button><button type="button" data-do="in">Zoom +</button><button type="button" data-do="out">Zoom −</button>
          <button type="button" data-do="fit">Fit y</button><button type="button" data-do="home">Reset</button>
        </div>
        <canvas class="sci-canvas" role="img" aria-label="Graph"></canvas>
        <output class="sci-trace" aria-live="polite">Drag to move. Point at the graph to trace.</output>
        <div class="sci-row sci-window">${["x0:x min", "x1:x max", "y0:y min", "y1:y max"].map(p => { const [k, l] = p.split(":"); return `<label>${l}<input data-win="${k}" inputmode="decimal"></label>`; }).join("")}</div>
        <div class="sci-row"><button type="button" data-do="zeros">Zeros &amp; intersections</button><button type="button" data-do="table">Table</button></div>
        <div class="sci-out" aria-live="polite"></div>
      </div>
      <div class="calc-keys">${KEYS.map(([label, ins]) => `<button type="button" class="calc-key${label === "=" ? " eq" : /^[0-9.]$/.test(label) ? " num" : ""}" data-key="${label}" data-ins="${ins ?? label}">${label}</button>`).join("")}</div>${w.RxNotes.note("calculator")}`;

    const q = s => root.querySelector(s);
    const display = q(".calc-display"), result = q(".calc-result"), canvas = q(".sci-canvas"), out = q(".sci-out");
    const fnInputs = [...root.querySelectorAll(".sci-fn input")];
    let target = display;
    const graphing = () => !q('[data-pane="graph"]').hidden;

    function run() {
      if (!display.value.trim()) return;
      try {
        ans = w.RxTools.evaluate(display.value, { deg, ans });
        display.value = String(ans).replace("e", "E");
        result.textContent = "= " + display.value;
      } catch {
        result.textContent = /(^|[^e])x(?!p)/.test(display.value) ? "Use x on the Graph tab" : "Check the expression";
      }
    }
    // Compiled functions; null for empty or invalid rows
    function fns() {
      return fnInputs.map(input => {
        input.classList.remove("bad");
        if (!input.value.trim()) return null;
        try { const f = w.RxTools.compile(input.value, { deg }); return x => f(x, ans); }
        catch { input.classList.add("bad"); return null; }
      });
    }
    function draw() {
      if (!graphing() || !canvas.clientWidth) return;
      const dpr = w.devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      const g = canvas.getContext("2d");
      g.scale(dpr, dpr);
      const css = getComputedStyle(root), { x0, x1, y0, y1 } = view;
      const px = x => ((x - x0) / (x1 - x0)) * W, py = y => H - ((y - y0) / (y1 - y0)) * H;
      const line = (ax, ay, bx, by) => { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); };
      const step = span => { const raw = span / 6, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].find(m => m * p >= raw) * p; };
      g.font = "10px sans-serif"; g.lineWidth = 1;
      g.strokeStyle = css.getPropertyValue("--border"); g.fillStyle = css.getPropertyValue("--text-muted");
      const sx = step(x1 - x0), sy = step(y1 - y0);
      for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) { line(px(x), 0, px(x), H); g.fillText(short(x), px(x) + 2, Math.min(H - 3, Math.max(10, py(0) + 11))); }
      for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) { line(0, py(y), W, py(y)); if (Math.abs(y) > sy / 2) g.fillText(short(y), Math.min(W - 30, Math.max(2, px(0) + 3)), py(y) - 2); }
      g.strokeStyle = css.getPropertyValue("--text-muted");
      line(0, py(0), W, py(0)); line(px(0), 0, px(0), H);
      const list = fns();
      list.forEach((f, i) => {
        if (!f) return;
        g.strokeStyle = COLORS[i]; g.lineWidth = 2; g.beginPath();
        let prev = null;
        for (let col = 0; col <= W; col++) {
          const y = f(x0 + (col / W) * (x1 - x0));
          if (!Number.isFinite(y)) { prev = null; continue; }
          const jump = prev !== null && Math.abs(y - prev) > y1 - y0; // do not join across asymptotes
          const cy = Math.max(-H, Math.min(2 * H, py(y)));
          if (prev === null || jump) g.moveTo(col, cy); else g.lineTo(col, cy);
          prev = y;
        }
        g.stroke();
      });
      if (trace !== null) {
        const values = [];
        list.forEach((f, i) => {
          const y = f ? f(trace) : NaN;
          if (!Number.isFinite(y)) return;
          values.push(`y${i + 1}=${short(y)}`);
          g.fillStyle = COLORS[i]; g.beginPath(); g.arc(px(trace), py(y), 4, 0, 7); g.fill();
        });
        q(".sci-trace").textContent = `x=${short(trace)}  ${values.join("  ")}`;
      }
      root.querySelectorAll("[data-win]").forEach(i => { if (i !== document.activeElement) i.value = short(view[i.dataset.win]); });
    }
    function zoom(k) {
      const cx = (view.x0 + view.x1) / 2, cy = (view.y0 + view.y1) / 2, hw = ((view.x1 - view.x0) / 2) * k, hh = ((view.y1 - view.y0) / 2) * k;
      if (hw > 1e-6 && hw < 1e9) view = { x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh };
    }
    function fit() {
      const ys = [];
      fns().forEach(f => { if (f) for (let i = 0; i <= 200; i++) { const y = f(view.x0 + ((view.x1 - view.x0) * i) / 200); if (Number.isFinite(y)) ys.push(y); } });
      if (!ys.length) return;
      const lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.08 || 1;
      view = { ...view, y0: lo - pad, y1: hi + pad };
    }
    function zeros() {
      const list = fns(), lines = [];
      list.forEach((f, i) => {
        if (!f) return;
        const r = w.RxTools.roots(f, view.x0, view.x1);
        lines.push(`y${i + 1} zeros: ${r.length ? r.slice(0, 8).map(short).join(", ") : "none in view"}`);
        list.slice(i + 1).forEach((h, j) => {
          if (!h) return;
          const hits = w.RxTools.roots(x => f(x) - h(x), view.x0, view.x1);
          lines.push(`y${i + 1} = y${i + j + 2}: ${hits.length ? hits.slice(0, 8).map(x => `(${short(x)}, ${short(f(x))})`).join(", ") : "none in view"}`);
        });
      });
      out.textContent = lines.join("\n") || "Enter a function first.";
    }
    function table() {
      const list = fns(), used = list.map((f, i) => [f, i]).filter(([f]) => f);
      if (!used.length) { out.textContent = "Enter a function first."; return; }
      const step = (view.x1 - view.x0) / 10;
      out.innerHTML = `<table><tr><th>x</th>${used.map(([, i]) => `<th>y${i + 1}</th>`).join("")}</tr>${Array.from({ length: 11 }, (_, n) => {
        const x = view.x0 + n * step;
        return `<tr><td>${short(x)}</td>${used.map(([f]) => { const y = f(x); return `<td>${Number.isFinite(y) ? short(y) : "—"}</td>`; }).join("")}</tr>`;
      }).join("")}</table>`;
    }
    function insert(text) {
      const a = target.selectionStart ?? target.value.length, b = target.selectionEnd ?? a;
      target.value = target.value.slice(0, a) + text + target.value.slice(b);
      target.setSelectionRange(a + text.length, a + text.length);
    }
    function press(key, text) {
      if (key === "=") { if (graphing()) draw(); else run(); return; }
      if (key === "C") { target.value = ""; if (target === display) result.textContent = ""; else draw(); return; }
      if (key === "⌫") {
        const a = target.selectionStart ?? target.value.length, b = target.selectionEnd ?? a;
        const from = a === b ? Math.max(0, a - 1) : a;
        target.value = target.value.slice(0, from) + target.value.slice(b);
        target.setSelectionRange(from, from);
        return;
      }
      insert(text);
    }
    function tab(name) {
      root.querySelectorAll("[data-pane]").forEach(p => { p.hidden = p.dataset.pane !== name; });
      root.querySelectorAll("[data-tab]").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
      target = name === "graph" ? fnInputs[0] : display;
      draw();
    }

    // Keep the caret in the entry box when a key is pressed
    q(".calc-keys").addEventListener("mousedown", e => e.preventDefault());
    root.addEventListener("focusin", e => { if (e.target === display || fnInputs.includes(e.target)) target = e.target; });
    root.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      const { key, ins, tab: t, do: act } = b.dataset;
      if (key) return press(key, ins);
      if (t) return tab(t);
      if (act === "angle") { deg = !deg; b.textContent = deg ? "DEG" : "RAD"; }
      if (act === "in") zoom(0.5);
      if (act === "out") zoom(2);
      if (act === "home") { view = { ...HOME }; trace = null; }
      if (act === "fit") fit();
      if (act === "zeros") zeros();
      if (act === "table") table();
      draw();
    });
    root.addEventListener("keydown", e => {
      e.stopPropagation(); // exam shortcuts must not fire while typing
      if (e.key === "Enter" || (e.key === "=" && e.target === display)) { e.preventDefault(); if (graphing()) draw(); else run(); }
      else if (e.key === "Escape") opts.onClose?.();
    });
    fnInputs.forEach(i => i.addEventListener("input", draw));
    root.querySelectorAll("[data-win]").forEach(i => i.addEventListener("change", () => {
      const next = { ...view, [i.dataset.win]: Number(i.value) };
      if (Number.isFinite(next[i.dataset.win]) && next.x1 > next.x0 && next.y1 > next.y0) view = next;
      i.blur(); draw();
    }));
    const xAt = e => view.x0 + ((e.clientX - canvas.getBoundingClientRect().left) / canvas.clientWidth) * (view.x1 - view.x0);
    canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, view: { ...view } }; canvas.setPointerCapture(e.pointerId); trace = xAt(e); draw(); });
    canvas.addEventListener("pointermove", e => {
      if (drag) {
        const dx = ((e.clientX - drag.x) / canvas.clientWidth) * (drag.view.x1 - drag.view.x0);
        const dy = ((e.clientY - drag.y) / canvas.clientHeight) * (drag.view.y1 - drag.view.y0);
        view = { x0: drag.view.x0 - dx, x1: drag.view.x1 - dx, y0: drag.view.y0 + dy, y1: drag.view.y1 + dy };
      }
      trace = xAt(e); draw();
    });
    ["pointerup", "pointercancel"].forEach(type => canvas.addEventListener(type, () => { drag = null; }));
    new ResizeObserver(draw).observe(canvas);

    return {
      reset() {
        display.value = ""; result.textContent = ""; ans = 0; trace = null; view = { ...HOME };
        fnInputs.forEach(i => { i.value = ""; }); out.textContent = "";
        tab("sci");
      }
    };
  }

  // One persistent copy on the Calcs tab
  const mounted = new WeakSet();
  function page(el) { if (el && !mounted.has(el)) { mounted.add(el); mount(el); } }

  w.RxSci = { mount, page };
})(window);
