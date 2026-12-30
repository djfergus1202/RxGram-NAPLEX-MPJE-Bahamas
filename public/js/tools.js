// Rx Coach — exam tools: calculator evaluator and highlight ranges (shared with tests)
(function (w) {
  "use strict";

  // Scientific expression parser (no eval). compile() returns f(x, ans) so graphs parse only once.
  const TOKEN = /asin|acos|atan|sin|cos|tan|sqrt|cbrt|abs|exp|log|ln|[Aa]ns|pi|x|e|(?:\d+\.?\d*|\.\d+)(?:E[+-]?\d+)?|./g;

  function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
    let out = 1;
    for (let i = 2; i <= n; i++) out *= i;
    return out;
  }

  function compile(input, opts) {
    const k = opts && opts.deg === false ? 1 : Math.PI / 180;
    const zero = v => (Math.abs(v) < 1e-12 ? 0 : v); // sin(180°) is 0, not 1.2e-16
    const FN = {
      sin: v => zero(Math.sin(v * k)), cos: v => zero(Math.cos(v * k)),
      tan: v => (Math.abs(Math.cos(v * k)) < 1e-12 ? NaN : zero(Math.tan(v * k))),
      asin: v => Math.asin(v) / k, acos: v => Math.acos(v) / k, atan: v => Math.atan(v) / k,
      sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp, log: Math.log10, ln: Math.log
    };
    const src = String(input).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/∛/g, "cbrt").replace(/√/g, "sqrt").replace(/π/g, "pi").replace(/[\s,]/g, "");
    const tokens = src.match(TOKEN) || [];
    let pos = 0;
    const peek = () => tokens[pos];
    const fail = () => { throw new Error("syntax"); };
    const startsValue = t => t !== undefined && (t === "(" || t === "x" || t === "e" || t === "pi" || /^ans$/i.test(t) || Object.hasOwn(FN, t));
    function sum() {
      let v = product();
      while (peek() === "+" || peek() === "-") {
        const plus = tokens[pos++] === "+", a = v, b = product();
        v = plus ? (x, n) => a(x, n) + b(x, n) : (x, n) => a(x, n) - b(x, n);
      }
      return v;
    }
    function product() {
      let v = unary();
      for (;;) {
        const t = peek(), a = v;
        if (t === "*" || t === "/") {
          pos++;
          const b = unary();
          v = t === "*" ? (x, n) => a(x, n) * b(x, n) : (x, n) => a(x, n) / b(x, n);
        } else if (startsValue(t)) { // 2x, 2π, 3(4+1)
          const b = unary();
          v = (x, n) => a(x, n) * b(x, n);
        } else return v;
      }
    }
    function unary() {
      if (peek() === "-") { pos++; const a = unary(); return (x, n) => -a(x, n); }
      if (peek() === "+") { pos++; return unary(); }
      return power();
    }
    function power() {
      const base = postfix();
      if (peek() !== "^") return base;
      pos++;
      const exp = unary();
      return (x, n) => Math.pow(base(x, n), exp(x, n));
    }
    function postfix() {
      let v = atom();
      while (peek() === "%" || peek() === "!") {
        const a = v;
        v = tokens[pos++] === "%" ? (x, n) => a(x, n) / 100 : (x, n) => factorial(a(x, n));
      }
      return v;
    }
    function group() {
      const v = sum();
      if (peek() === ")") pos++; else if (pos < tokens.length) fail(); // trailing ")" may be omitted
      return v;
    }
    function atom() {
      const t = tokens[pos++];
      if (t === undefined) fail();
      if (t === "(") return group();
      if (Object.hasOwn(FN, t)) {
        if (tokens[pos++] !== "(") fail();
        const a = group(), fn = FN[t];
        return (x, n) => fn(a(x, n));
      }
      if (t === "x") return x => (x === undefined ? NaN : x);
      if (t === "e") return () => Math.E;
      if (t === "pi") return () => Math.PI;
      if (/^ans$/i.test(t)) return (x, n) => n || 0;
      if (!/^(\d|\.\d)/.test(t)) fail();
      const num = Number(t);
      return () => num;
    }
    const f = sum();
    if (pos < tokens.length) fail();
    return f;
  }

  function evaluate(input, opts) {
    const result = compile(input, opts)(undefined, opts && opts.ans);
    if (!Number.isFinite(result)) throw new Error("math");
    return Number(result.toPrecision(12));
  }

  // Zeros of f on [lo, hi], found by sign changes. Poles are rejected.
  function roots(f, lo, hi, steps = 600) {
    const found = [];
    const add = r => { const v = Number(r.toFixed(8)) || 0; if (!found.some(q => Math.abs(q - v) < (hi - lo) / steps)) found.push(v); };
    let a = lo, fa = f(lo);
    for (let i = 1; i <= steps; i++) {
      const b = lo + ((hi - lo) * i) / steps, fb = f(b);
      if (fa === 0) add(a);
      else if (Number.isFinite(fa) && Number.isFinite(fb) && fa * fb < 0) {
        let l = a, r = b, fl = fa;
        for (let j = 0; j < 60; j++) {
          const m = (l + r) / 2, fm = f(m);
          if (fl * fm <= 0) r = m; else { l = m; fl = fm; }
        }
        if (Math.abs(f((l + r) / 2)) < 1e-6) add((l + r) / 2);
      }
      a = b; fa = fb;
    }
    if (fa === 0) add(a);
    return found;
  }

  // Highlight ranges are [start, end) character offsets; overlapping ones merge.
  function addRange(ranges, start, end) {
    if (end <= start) return ranges || [];
    const all = [...(ranges || []), [start, end]].sort((a, b) => a[0] - b[0]);
    const out = [all[0].slice()];
    for (const [s, e] of all.slice(1)) {
      const last = out[out.length - 1];
      if (s <= last[1]) last[1] = Math.max(last[1], e); else out.push([s, e]);
    }
    return out;
  }

  function markHTML(text, ranges, esc) {
    let html = "", at = 0;
    (ranges || []).forEach(([s, e], i) => {
      html += esc(text.slice(at, s)) + `<mark class="hl" data-hl="${i}" title="Tap to remove">${esc(text.slice(s, e))}</mark>`;
      at = e;
    });
    return html + esc(text.slice(at));
  }

  w.RxTools = { compile, evaluate, roots, addRange, markHTML };
})(typeof window !== "undefined" ? window : globalThis);
