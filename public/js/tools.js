// Rx Coach — exam tools: calculator evaluator and highlight ranges (shared with tests)
(function (w) {
  "use strict";

  // Arithmetic parser: + - * / ^ %, parentheses, sqrt(). No eval.
  function evaluate(input) {
    const src = String(input).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/√/g, "sqrt").replace(/[\s,]/g, "");
    const tokens = src.match(/sqrt|\d+\.?\d*|\.\d+|./g) || [];
    let pos = 0;
    const peek = () => tokens[pos];
    const fail = () => { throw new Error("syntax"); };
    function sum() {
      let v = product();
      while (peek() === "+" || peek() === "-") v = tokens[pos++] === "+" ? v + product() : v - product();
      return v;
    }
    function product() {
      let v = unary();
      for (;;) {
        if (peek() === "*") { pos++; v *= unary(); }
        else if (peek() === "/") { pos++; v /= unary(); }
        else if (peek() === "(" || peek() === "sqrt") v *= unary(); // 2(3+4)
        else return v;
      }
    }
    function unary() {
      if (peek() === "-") { pos++; return -unary(); }
      if (peek() === "+") { pos++; return unary(); }
      return power();
    }
    function power() {
      const base = postfix();
      if (peek() !== "^") return base;
      pos++;
      return Math.pow(base, unary());
    }
    function postfix() {
      let v = atom();
      while (peek() === "%") { pos++; v /= 100; }
      return v;
    }
    function atom() {
      const t = tokens[pos++];
      if (t === "(" || t === "sqrt") {
        if (t === "sqrt" && tokens[pos++] !== "(") fail();
        const v = sum();
        if (peek() === ")") pos++; else if (pos < tokens.length) fail(); // trailing ")" may be omitted
        return t === "sqrt" ? Math.sqrt(v) : v;
      }
      if (t === undefined || !/^(\d|\.\d)/.test(t)) fail();
      return Number(t);
    }
    const result = sum();
    if (pos < tokens.length || !Number.isFinite(result)) fail();
    return Number(result.toPrecision(12));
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

  w.RxTools = { evaluate, addRange, markHTML };
})(typeof window !== "undefined" ? window : globalThis);
