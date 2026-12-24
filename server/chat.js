// One-to-one chat and call relay. Nothing is written to disk; undelivered messages wait in memory.
"use strict";
const crypto = require("crypto");

const MAX_BODY = 5 * 1024 * 1024, MAX_ROOMS = 500, MAX_QUEUE = 40, MAX_QUEUED_BYTES = 40 * 1024 * 1024;
const ROOM_TTL = 7 * 24 * 3600 * 1000;
const KEPT = new Set(["text", "media", "push-key"]); // worth holding while the other person is offline
const RELAYED = new Set([...KEPT, "hello", "ring", "accept", "decline", "hangup", "offer", "answer", "ice", "rec-ask", "rec-ok", "rec-no", "rec-stop", "board", "push-key"]);
const rooms = new Map();
let queuedBytes = 0;

const valid = v => typeof v === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(v);

function drop(id) {
  for (const s of rooms.get(id).slots) { for (const m of s.queue) queuedBytes -= m.length; if (s.res) s.res.end(); }
  rooms.delete(id);
}
// A room holds exactly two people: the first two device tokens to use its invite link.
function member(room, token) {
  if (!valid(room) || !valid(token)) return { error: 400 };
  let r = rooms.get(room);
  if (!r) {
    const now = Date.now();
    for (const [id, x] of rooms) if (now - x.seen > ROOM_TTL && !x.slots.some(s => s.res)) drop(id);
    if (rooms.size >= MAX_ROOMS) return { error: 503 };
    rooms.set(room, r = { slots: [], seen: now });
  }
  r.seen = Date.now();
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  let me = r.slots.find(s => s.hash === hash);
  if (!me) {
    if (r.slots.length >= 2) return { error: 403 };
    r.slots.push(me = { hash, res: null, queue: [] });
  }
  return { me, peer: r.slots.find(s => s !== me) };
}
const write = (slot, line) => slot.res.write(line + "\n");

function stream(res, me, peer) {
  if (me.res) me.res.end(); // a newer tab replaces the older one
  res.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store", "X-Accel-Buffering": "no" });
  me.res = res;
  write(me, JSON.stringify({ type: "presence", online: !!peer?.res }));
  for (const line of me.queue.splice(0)) { queuedBytes -= line.length; write(me, line); }
  if (peer?.res) write(peer, JSON.stringify({ type: "presence", online: true }));
  const beat = setInterval(() => res.write("\n"), 20000);
  res.on("close", () => {
    clearInterval(beat);
    if (me.res !== res) return;
    me.res = null;
    if (peer?.res) write(peer, JSON.stringify({ type: "presence", online: false }));
  });
}

function relay(me, peer, msg) {
  if (!msg || !RELAYED.has(msg.type)) return [400, { error: "unknown message" }];
  const line = JSON.stringify(msg);
  if (peer?.res) { write(peer, line); return [200, { delivered: true }]; }
  if (!KEPT.has(msg.type)) return [200, { delivered: false }];
  if (!peer) return [200, { delivered: false }]; // nobody has joined yet
  if (peer.queue.length >= MAX_QUEUE || queuedBytes + line.length > MAX_QUEUED_BYTES) return [507, { error: "mailbox full" }];
  peer.queue.push(line); queuedBytes += line.length;
  return [200, { delivered: false, queued: true }];
}

// Only real browser push services, so this cannot be used to make the server call other hosts.
const PUSH_HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
async function ringDevice(me, body) {
  let url;
  try { url = new URL(body.endpoint); } catch { return [400, { error: "bad endpoint" }]; }
  if (url.protocol !== "https:" || url.port || !PUSH_HOSTS.test(url.hostname)) return [400, { error: "bad endpoint" }];
  if (!/^vapid t=[\w.-]+, k=[\w-]+$/.test(body.authorization || "")) return [400, { error: "bad authorization" }];
  if (Date.now() - (me.rang || 0) < 10000) return [429, { error: "wait before ringing again" }];
  me.rang = Date.now();
  try {
    const r = await fetch(url, { method: "POST", headers: { Authorization: body.authorization, TTL: "60", Urgency: "high" }, redirect: "error", signal: AbortSignal.timeout(8000) });
    return r.ok ? [200, { sent: true }] : [502, { error: "push refused", status: r.status }];
  } catch { return [502, { error: "push failed" }]; }
}

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

module.exports = function chat(req, res, pathname) {
  // Requiring JSON makes browsers preflight cross-site requests, which we never approve.
  if (!/^application\/json/.test(req.headers["content-type"] || "")) return json(res, 415, { error: "json only" });
  if (pathname === "/api/chat/ice") {
    const ice = [{ urls: "stun:stun.l.google.com:19302" }];
    const { TURN_URL, TURN_USER, TURN_PASS } = process.env; // optional relay for strict networks
    if (TURN_URL) ice.push({ urls: TURN_URL, username: TURN_USER, credential: TURN_PASS });
    return json(res, 200, { iceServers: ice });
  }
  if (!["/api/chat/stream", "/api/chat/send", "/api/chat/push"].includes(pathname)) return json(res, 404, { error: "not found" });
  let size = 0, parts = [];
  req.on("data", c => {
    size += c.length;
    if (size <= MAX_BODY) parts.push(c); else parts = [];
  });
  req.on("end", async () => {
    if (size > MAX_BODY) return json(res, 413, { error: "too large" });
    let body;
    try { body = JSON.parse(Buffer.concat(parts)); } catch { return json(res, 400, { error: "bad json" }); }
    const { me, peer, error } = member(body?.room, body?.token);
    if (error) return json(res, error, { error: error === 403 ? "this chat already has two people" : "cannot open chat" });
    if (pathname === "/api/chat/stream") return stream(res, me, peer);
    if (pathname === "/api/chat/push") return json(res, ...(await ringDevice(me, body)));
    json(res, ...relay(me, peer, body.msg));
  });
};
