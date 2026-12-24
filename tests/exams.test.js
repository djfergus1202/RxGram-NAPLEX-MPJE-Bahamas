"use strict";
const test = require("node:test");
const assert = require("node:assert");
const service = require("../server/examService");
const route = require("../server/routes");
const server = require("../server");

function check(exam, length) {
  assert.strictEqual(exam.questions.length, length, exam.key);
  assert.strictEqual(new Set(exam.questions.map(q => q.q)).size, length, `duplicate stems in ${exam.key}`);
  for (const q of exam.questions) {
    if (q.type === "num") {
      assert.ok(Number.isFinite(q.ans), q.q);
      assert.ok(globalThis.RxEngine.isCorrect(q, String(q.ans)), q.q);
    } else {
      const answers = [].concat(q.a);
      assert.ok(answers.length && answers.every(i => i >= 0 && i < q.opts.length), q.q);
      assert.ok(globalThis.RxEngine.isCorrect(q, q.a), q.q);
      assert.strictEqual(new Set(q.opts).size, q.opts.length, `repeated option: ${q.q}`);
    }
  }
}

test("every NAPLEX exam has 220 unique questions", () => {
  for (const e of service.list("naplex")) check(service.exam(e.key), 220);
});
test("every MPJE exam has 100 unique questions", () => {
  for (const e of service.list("mpje")) check(service.exam(e.key), 100);
});
test("every Bahamas exam has 10 questions", () => {
  for (const e of service.list("bahamas")) check(service.exam(e.key), 10);
});
test("exams are reproducible", () => assert.deepStrictEqual(service.exam("NAPLEX-7"), service.exam("NAPLEX-7")));
test("API routes", () => {
  assert.strictEqual(route("/api/exams/mpje", new URLSearchParams("state=FL"))[1].count, 100);
  assert.strictEqual(route("/api/exams/nope", new URLSearchParams())[0], 404);
});
test("server serves the app and hides source files", async t => {
  await new Promise(r => server.listen(0, r));
  t.after(() => server.close());
  const get = p => fetch(`http://127.0.0.1:${server.address().port}${p}`).then(r => r.status);
  assert.strictEqual(await get("/"), 200);
  assert.strictEqual(await get("/public/js/app.js"), 200);
  assert.strictEqual(await get("/healthz"), 200);
  assert.strictEqual(await get("/server.js"), 404);
  assert.strictEqual(await get("/public/..%2fserver.js"), 404);
});

test("every drug has a written case that does not name its answer", () => {
  for (const f of globalThis.DRUG_FACTS) {
    const [stem, wrong] = globalThis.DRUG_CASES[f.g];
    const words = stem.split(/\s+/).length;
    assert.ok(words >= 75 && words <= 130, `${f.g}: ${words} words`);
    for (const name of [f.g, f.b]) assert.ok(!new RegExp(`\\b${name}\\b`, "i").test(stem) || name === f.b, `${f.g} stem names the answer`);
    assert.equal(wrong.length, 3);
  }
});

test("calculator and highlight helpers", () => {
  require("../public/js/tools.js");
  const { evaluate, addRange, markHTML } = globalThis.RxTools;
  assert.strictEqual(evaluate("(140−60)×70÷(72×1.2)"), 64.8148148148);
  assert.strictEqual(evaluate("2+3*4"), 14);
  assert.strictEqual(evaluate("-2^2"), -4);
  assert.strictEqual(evaluate("√(16)+50%"), 4.5);
  assert.strictEqual(evaluate("0.1+0.2"), 0.3);
  for (const bad of ["1/0", "2+", "alert(1)", "√-1", ""]) assert.throws(() => evaluate(bad), bad);
  assert.deepStrictEqual(addRange([[0, 4], [10, 12]], 3, 11), [[0, 12]]);
  assert.strictEqual(markHTML("a<b c", [[0, 3]], s => s.replace("<", "&lt;")), '<mark class="hl" data-hl="0" title="Tap to remove">a&lt;b</mark> c');
});

test("scientific and graphing calculator math", () => {
  const { compile, evaluate, roots } = globalThis.RxTools;
  assert.strictEqual(evaluate("sin(30)+cos(60)"), 1);
  assert.strictEqual(evaluate("sin(π/2)", { deg: false }), 1);
  assert.strictEqual(evaluate("log(1000)+ln(e^2)"), 5);
  assert.strictEqual(evaluate("5!+∛(27)"), 123);
  assert.strictEqual(evaluate("6.022E23÷2"), 3.011e23);
  assert.strictEqual(evaluate("Ans×2", { ans: 21 }), 42);
  assert.strictEqual(evaluate("2^-1+abs(-3)+exp(0)"), 4.5);
  for (const bad of ["x+1", "tan(90)", "(-1)!", "ln(0)", "sin 30", "constructor(1)"]) assert.throws(() => evaluate(bad), bad);
  const f = compile("x^2-4");
  assert.strictEqual(f(3), 5);
  assert.deepStrictEqual(roots(f, -10, 10), [-2, 2]);
  assert.deepStrictEqual(roots(compile("1/x"), -10, 10.001), []); // a pole is not a zero
  assert.strictEqual(compile("2x")(4), 8);
});

test("every feature has a disclaimer", () => {
  require("../public/js/disclaimers.js");
  const { TEXT } = globalThis.RxNotes;
  for (const key of ["home", "naplex", "mpje", "bahamas", "saved", "voice", "calc", "calculator", "highlight", "tutor", "chat", "call", "tutoring", "record", "alerts", "phone"]) assert.ok(TEXT[key]?.length > 20, key);
});
