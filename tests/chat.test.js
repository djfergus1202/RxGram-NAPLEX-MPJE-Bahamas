"use strict";
const test = require("node:test");
const assert = require("node:assert");
const server = require("../server");
require("../server/examService"); // loads the banks and engine
require("../public/js/tutor.js");

const id = c => c.repeat(32);
test("chat relay: two people only, queued delivery, no cross-site form posts", async () => {
  await new Promise(f => server.listen(0, f));
  const base = `http://127.0.0.1:${server.address().port}/api/chat/`;
  const post = (path, body, type = "application/json", signal) => fetch(base + path, { method: "POST", headers: { "Content-Type": type }, body: JSON.stringify(body), signal });
  const room = id("r"), a = id("a"), b = id("b"), abort = new AbortController();
  const lines = async res => { const reader = res.body.getReader(); let text = ""; return async want => { while (!text.includes(want)) { const { value, done } = await reader.read(); assert.ok(!done); text += Buffer.from(value); } return text; }; };
  try {
    assert.strictEqual((await post("send", { room, token: a, msg: { type: "text", text: "x" } }, "text/plain")).status, 415);
    const streamB = await lines(await post("stream", { room, token: b }, undefined, abort.signal));
    await streamB("presence");
    assert.deepStrictEqual(await (await post("send", { room, token: a, msg: { type: "text", text: "hello B" } })).json(), { delivered: true });
    await streamB("hello B");
    assert.deepStrictEqual(await (await post("send", { room, token: b, msg: { type: "text", text: "for later" } })).json(), { delivered: false, queued: true });
    const streamA = await lines(await post("stream", { room, token: a }, undefined, abort.signal));
    await streamA("for later");
    assert.strictEqual((await post("stream", { room, token: id("c") })).status, 403);
    assert.strictEqual((await post("send", { room, token: a, msg: { type: "evil" } })).status, 400);
    assert.strictEqual((await post("send", { room: "short", token: a })).status, 400);
    assert.strictEqual((await post("send", { room, token: a, msg: { type: "text", text: "x".repeat(6 * 1024 * 1024) } })).status, 413);
  } finally {
    abort.abort(); server.closeAllConnections(); server.close();
  }
});

test("guided tutor asks, hints, grades and keeps score", () => {
  const T = globalThis.RxTutor;
  let n = 1;
  const s = T.create({}, () => (n = (n * 48271) % 2147483647) / 2147483647);
  T.respond(s, "cardio");
  assert.strictEqual(s.current.topic, "Cardiovascular");
  assert.match(T.respond(s, "hint").text, /rule out/);
  assert.match(T.respond(s, "abcd"[s.current.a]).text, /Correct/);
  assert.match(T.respond(s, "score").text, /Cardiovascular: 1\/1/);
  T.respond(s, "Math practice");
  assert.match(T.respond(s, String(s.current.ans)).text, /Correct/);
  assert.match(T.respond(s, "drug metformin").text, /Class:/);
  assert.match(T.respond(s, "warfarin").text, /warfarin/i);
  assert.match(T.respond(s, "zzzzqqq").text, /no questions/);
});
