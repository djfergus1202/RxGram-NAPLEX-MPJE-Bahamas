// Rx Coach — WhatsApp-style chats: guided tutor, private one-to-one messages, calls, recording, dial pad.
(function () {
  "use strict";
  const KEY = "rxcoach_chat_v1", MAX_CLIP_SECS = 30;
  const $ = id => document.getElementById(id);
  const uid = () => { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, b => b.toString(16).padStart(2, "0")).join(""); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const time = t => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  let data = { token: uid(), name: "", chats: [], messages: { tutor: [] }, tutor: {} };
  try { Object.assign(data, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} };
  save();
  const tutor = window.RxTutor.create(data.tutor);

  let open = null;          // "tutor", "phone" or a room id
  const links = {};         // room id -> { abort, online, peer }
  let serverOk = null;

  // ---- media clips live in IndexedDB; localStorage only holds text ----
  const dbp = new Promise(done => {
    try {
      const r = indexedDB.open("rxcoach_media", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("clips");
      r.onsuccess = () => done(r.result); r.onerror = () => done(null);
    } catch { done(null); }
  });
  const memory = new Map(), urls = new Map();
  async function putClip(id, blob) { memory.set(id, blob); const db = await dbp; if (db) db.transaction("clips", "readwrite").objectStore("clips").put(blob, id); }
  async function getClip(id) {
    if (memory.has(id)) return memory.get(id);
    const db = await dbp;
    if (!db) return null;
    return new Promise(done => { const r = db.transaction("clips").objectStore("clips").get(id); r.onsuccess = () => done(r.result || null); r.onerror = () => done(null); });
  }

  // ---- server link (one streaming request per chat) ----
  const post = (path, body, signal) => fetch("/api/chat/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  async function send(room, msg) {
    try {
      const r = await post("send", { room, token: data.token, msg });
      return r.ok ? await r.json() : { failed: true };
    } catch { return { failed: true }; }
  }
  async function connect(room) {
    if (links[room]) return;
    const link = (links[room] = { abort: new AbortController(), online: false });
    while (links[room] === link) {
      try {
        const r = await post("stream", { room, token: data.token }, link.abort.signal);
        if (r.status === 403) { link.full = true; render(); return; }
        if (!r.ok) throw new Error(r.status);
        serverOk = true;
        const reader = r.body.getReader(), decoder = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let nl;
          while ((nl = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, nl); buf = buf.slice(nl + 1);
            if (line) await receive(room, JSON.parse(line)).catch(err => console.warn("Ignored a bad message", err));
          }
        }
      } catch (e) { if (["404", "405", "501"].includes(e.message)) { serverOk = false; render(); return; } }
      link.online = false; render();
      await new Promise(f => setTimeout(f, 3000));
    }
  }

  async function receive(room, m) {
    const link = links[room], chat = data.chats.find(c => c.id === room);
    if (!chat) return;
    if (m.type === "presence") {
      link.online = m.online;
      if (m.online) {
        send(room, { type: "hello", name: data.name });
        if (data.push) send(room, { type: "push-key", push: data.push });
        if (call?.room === room && call.caller && !call.pc) send(room, { type: "ring", mode: call.mode }); // they opened the app
      } else if (call?.room === room && call.pc) endCall("The other person disconnected.", false);
      return render();
    }
    if (m.type === "hello") { if (m.name) chat.name = String(m.name).slice(0, 40); save(); return render(); }
    if (m.type === "push-key") { if (window.RxPush.valid(m.push)) chat.push = m.push; save(); return; }
    if (m.type === "text") return add(room, { mine: false, text: String(m.text).slice(0, 4000) });
    if (m.type === "media") {
      const mime = String(m.mime);
      if (!/^(video|audio)\/[\w.+-]+(;.*)?$/.test(mime)) return;
      const id = uid();
      await putClip(id, await (await fetch(`data:${mime.split(";")[0]};base64,${m.data}`)).blob());
      return add(room, { mine: false, clip: id, kind: mime.startsWith("video") ? "video" : "audio" });
    }
    onSignal(room, m);
  }

  function add(id, msg) {
    const list = (data.messages[id] = data.messages[id] || []);
    list.push({ at: Date.now(), ...msg });
    if (list.length > 200) list.splice(0, list.length - 200);
    if (open !== id && !msg.mine) { const c = data.chats.find(c => c.id === id); if (c) c.unread = (c.unread || 0) + 1; }
    save(); render();
    return list[list.length - 1];
  }

  // ---- chat list and conversation ----
  function render() {
    const view = $("view-chats");
    if (!view) return;
    const last = id => { const m = (data.messages[id] || []).at(-1); return m ? (m.clip ? `${m.kind === "video" ? "📹 Video" : "🎤 Voice"} message` : m.text.split("\n")[0]) : ""; };
    const row = (id, icon, name, sub, unread) => `<button class="wa-row ${open === id ? "active" : ""}" data-open="${id}"><span class="wa-avatar">${icon}</span><span class="wa-row-text"><strong>${esc(name)}</strong><span>${esc(sub)}</span></span>${unread ? `<span class="wa-unread">${unread}</span>` : ""}</button>`;
    $("waList").innerHTML =
      row("tutor", "🤖", "NAPLEX Tutor Bot", last("tutor") || "Tap to start studying") +
      row("phone", "📞", "Phone a number", "Uses your phone's dialer") +
      (data.push ? "" : `<button class="wa-alerts" data-act="alerts">🔔 Turn on call alerts</button>`) +
      window.RxNotes.note("alerts") +
      data.chats.map(c => row(c.id, "👤", c.name || "Waiting for them to join", last(c.id) || "Private chat", c.unread)).join("");
    view.classList.toggle("in-chat", !!open);

    const head = $("waHead"), actions = $("waActions");
    const chat = data.chats.find(c => c.id === open);
    $("waPane").hidden = !open; $("waEmpty").hidden = !!open;
    if (!open) return;
    $("waNote").innerHTML = window.RxNotes.note(open === "tutor" || open === "phone" ? open : "chat");
    const link = links[open];
    head.innerHTML = open === "tutor" ? "<strong>NAPLEX Tutor Bot</strong><span>Guided tutor · answers from the question bank</span>"
      : open === "phone" ? "<strong>Phone a number</strong><span>Mobile and landline calls use your phone plan</span>"
      : `<strong>${esc(chat.name || "Waiting for them to join")}</strong><span>${link?.full ? "This invite already has two people" : serverOk === false ? "Chat server not available on this site" : link?.online ? "online" : "offline"}</span>`;
    actions.innerHTML = chat ? [["voice", "📞", "Voice call"], ["video", "🎥", "Video call"], ["tutoring", "🎓", "Tutoring session"], ["invite", "🔗", "Copy invite link"], ["delete", "🗑", "Delete chat"]]
      .map(([a, i, label]) => `<button class="wa-icon" data-act="${a}" title="${label}" aria-label="${label}">${i}</button>`).join("") : "";
    $("waDial").hidden = open !== "phone";
    $("waMsgs").hidden = open === "phone";
    $("waForm").hidden = open === "phone";
    $("waClipBtns").hidden = !chat;
    const box = $("waMsgs"), list = data.messages[open] || [];
    const lastChips = open === "tutor" ? list.at(-1)?.chips : null;
    box.innerHTML = list.map(m => `<div class="wa-msg ${m.mine ? "mine" : ""}">${m.clip ? `<${m.kind} controls playsinline data-clip="${m.clip}"></${m.kind}>` : esc(m.text)}<time>${time(m.at)}${m.mine && m.note ? " · " + esc(m.note) : ""}</time></div>`).join("")
      + (lastChips ? `<div class="wa-chips">${lastChips.map(c => `<button class="chip" data-say="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : "");
    box.querySelectorAll("[data-clip]").forEach(async el => {
      const id = el.dataset.clip;
      if (!urls.has(id)) { const b = await getClip(id); if (b) urls.set(id, URL.createObjectURL(b)); }
      if (urls.has(id)) el.src = urls.get(id);
    });
    box.scrollTop = box.scrollHeight;
  }

  function openChat(id) {
    open = id;
    const chat = data.chats.find(c => c.id === id);
    if (chat) { chat.unread = 0; save(); connect(id); }
    if (id === "tutor" && !data.messages.tutor.length) return botReply("help");
    render();
  }
  function botReply(text) {
    const r = window.RxTutor.respond(tutor, text);
    const { rng, ...keep } = tutor;
    data.tutor = keep;
    add("tutor", { mine: false, text: r.text, chips: r.chips });
  }
  async function say(text) {
    text = text.trim();
    if (!text || !open || open === "phone") return;
    const m = add(open, { mine: true, text: text.slice(0, 4000) });
    if (open === "tutor") return botReply(text);
    note(m, await send(open, { type: "text", text: m.text }));
  }
  function note(m, result) {
    m.note = result.failed ? "not sent" : result.delivered ? "delivered" : result.queued ? "waiting" : "not delivered: they haven't joined";
    save(); render();
  }

  function ensureName() {
    if (!data.name) data.name = (prompt("Your name (shown to people you chat with):") || "").trim().slice(0, 40);
    save();
    return data.name;
  }
  function newChat(id) {
    if (!ensureName()) return;
    if (!data.chats.some(c => c.id === id)) data.chats.unshift({ id, name: "" });
    save();
    openChat(id);
  }
  const inviteLink = id => `${location.origin}${location.pathname}#join=${id}`;
  async function invite(id) {
    const url = inviteLink(id);
    try { await navigator.clipboard.writeText(url); alert("Invite link copied. Send it to one person you trust: whoever opens it first can join."); }
    catch { prompt("Copy this invite link and send it to one person:", url); }
  }

  // ---- call alerts ----
  async function enableAlerts(quiet) {
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent);
    if (!window.RxPush.supported()) return quiet ? null : alert(ios ? "On iPhone or iPad: tap Share, then Add to Home Screen. Open Rx Coach from that icon, join your chat there, and turn on call alerts." : "This browser cannot show call alerts.");
    try { data.push = await window.RxPush.subscribe(data.push); }
    catch { return quiet ? null : alert("Notifications are blocked. Allow them for this site in your browser settings."); }
    save(); render();
    for (const c of data.chats) if (links[c.id]?.online) send(c.id, { type: "push-key", push: data.push });
    // Anyone offline gets it when they next connect
    if (!quiet) alert("Call alerts are on. Open each chat once so the other person's app learns how to ring you.");
  }
  function joinByLink() {
    const id = (prompt("Paste the invite link you were sent:") || "").match(/join=([a-f0-9]{32})/)?.[1];
    if (id) newChat(id);
  }

  // ---- voice and video messages ----
  let clip = null;
  const mimeFor = video => (video ? ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"] : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]).find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  async function toggleClip(video) {
    if (clip) return clip.recorder.stop();
    const room = open, mimeType = mimeFor(video);
    if (!mimeType) return alert("This browser cannot record messages.");
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: video && { width: 480, facingMode: "user" } }); }
    catch { return alert("Allow camera and microphone access to record."); }
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 500000, audioBitsPerSecond: 32000 });
    const parts = [];
    recorder.ondataavailable = e => parts.push(e.data);
    recorder.onstop = async () => {
      clearTimeout(clip.limit); clip = null;
      stream.getTracks().forEach(t => t.stop());
      $("waPreview").hidden = true; $("waPreview").srcObject = null;
      document.querySelectorAll("[data-record]").forEach(b => b.classList.remove("recording"));
      const blob = new Blob(parts, { type: mimeType.split(";")[0] });
      if (!confirm(`Send this ${video ? "video" : "voice"} message?\n\nDo not include patient information. It cannot be unsent.`)) return;
      const id = uid();
      await putClip(id, blob);
      const m = add(room, { mine: true, clip: id, kind: video ? "video" : "audio" });
      const url = await new Promise(f => { const r = new FileReader(); r.onload = () => f(r.result); r.readAsDataURL(blob); });
      note(m, await send(room, { type: "media", mime: blob.type, data: url.slice(url.indexOf(",") + 1) }));
    };
    clip = { recorder, limit: setTimeout(() => recorder.stop(), MAX_CLIP_SECS * 1000) };
    recorder.start();
    document.querySelector(`[data-record="${video ? "video" : "audio"}"]`).classList.add("recording");
    if (video) { $("waPreview").srcObject = stream; $("waPreview").hidden = false; }
  }

  // ---- calls, tutoring sessions, recording ----
  let call = null; // { room, mode, pc, local, remote, ice: [], caller, rec }
  const status = t => { $("callStatus").textContent = t; };
  function showCall(incoming) {
    $("callScreen").hidden = false;
    $("callScreen").className = `call-screen mode-${call.mode}`;
    $("callName").textContent = data.chats.find(c => c.id === call.room)?.name || "Call";
    $("callIncoming").hidden = !incoming;
    $("callNote").innerHTML = window.RxNotes.note("call") + (call.mode === "tutoring" ? window.RxNotes.note("tutoring") : "");
    $("callControls").hidden = incoming;
    $("callBoard").hidden = call.mode !== "tutoring" || incoming;
    if (!call.board) $("callBoard").innerHTML = `<button type="button" class="btn btn-primary" data-board="next">Share a NAPLEX question</button>`;
  }
  async function media(video) {
    try { return await navigator.mediaDevices.getUserMedia({ audio: true, video: video && { facingMode: "user" } }); }
    catch { alert("Allow camera and microphone access to make calls."); return null; }
  }
  async function startCall(mode) {
    if (call) return;
    const room = open, chat = data.chats.find(c => c.id === room);
    if (!links[room]?.online && !chat?.push) return alert("They need to have this chat open, or to have turned on call alerts, before you can call.");
    const local = await media(mode !== "voice");
    if (!local) return;
    call = { room, mode, local, caller: true, ice: [] };
    showCall(false); status("Ringing…"); $("localVideo").srcObject = local;
    const current = call;
    current.timeout = setTimeout(() => { if (call === current && !current.pc) endCall("No answer."); }, 60000);
    send(room, { type: "ring", mode });
    if (chat.push) ringDevice(current, chat.push);
  }
  // Also send a phone notification, in case their app is closed or in the background
  async function ringDevice(current, push) {
    let ok = false;
    try {
      const authorization = await window.RxPush.authorization(push, location.origin);
      ok = (await post("push", { room: current.room, token: data.token, endpoint: push.endpoint, authorization })).ok;
    } catch {}
    if (call === current && !current.pc && !links[current.room]?.online) status(ok ? "Alert sent. Waiting for them to open Rx Coach…" : "Could not send an alert. Waiting for them to open Rx Coach…");
  }
  async function peerConnection() {
    let config = {};
    try { config = await (await post("ice", {})).json(); } catch {}
    const pc = (call.pc = new RTCPeerConnection(config)), room = call.room;
    call.remote = new MediaStream();
    $("remoteVideo").srcObject = call.remote;
    pc.onicecandidate = e => { if (e.candidate) send(room, { type: "ice", candidate: e.candidate }); };
    pc.ontrack = e => { call.remote.addTrack(e.track); $("remoteVideo").play().catch(() => {}); };
    pc.onconnectionstatechange = () => {
      if (!call || call.pc !== pc) return;
      if (pc.connectionState === "connected") status("Connected");
      if (pc.connectionState === "failed") status("Could not connect. One of your networks may block direct calls.");
    };
    return pc;
  }
  async function onSignal(room, m) {
    if (m.type === "ring") {
      if (call) return call.room === room && !call.caller ? null : send(room, { type: "decline" }); // a repeat ring is not a second call
      call = { room, mode: ["voice", "video", "tutoring"].includes(m.mode) ? m.mode : "voice", caller: false, ice: [] };
      showCall(true); return status(`Incoming ${call.mode === "tutoring" ? "tutoring session" : call.mode + " call"}`);
    }
    if (!call || call.room !== room) return;
    const current = call;
    if (m.type === "decline") return endCall("Call declined or busy.", false);
    if (m.type === "hangup") return endCall("Call ended.", false);
    if (m.type === "accept" && current.caller) {
      const pc = await peerConnection();
      current.local.getAudioTracks().forEach(t => pc.addTrack(t, current.local));
      const cam = current.local.getVideoTracks()[0];
      // Always negotiate a video line so screen sharing works in voice calls too.
      current.video = pc.addTransceiver(cam || "video", { direction: "sendrecv", streams: [current.local] }).sender;
      await pc.setLocalDescription();
      return send(room, { type: "offer", sdp: pc.localDescription });
    }
    if (m.type === "offer" && !current.caller && current.pc) {
      const pc = current.pc;
      await pc.setRemoteDescription(m.sdp);
      for (const t of pc.getTransceivers()) {
        const kind = t.receiver.track.kind, track = current.local.getTracks().find(x => x.kind === kind);
        t.direction = "sendrecv";
        if (track) await t.sender.replaceTrack(track);
        if (kind === "video") current.video = t.sender;
      }
      await pc.setLocalDescription();
      send(room, { type: "answer", sdp: pc.localDescription });
    }
    if (m.type === "answer" && current.pc) await current.pc.setRemoteDescription(m.sdp);
    if (m.type === "offer" || m.type === "answer") {
      for (const c of current.ice.splice(0)) await current.pc?.addIceCandidate(c).catch(() => {});
      return;
    }
    if (m.type === "ice") return current.pc?.remoteDescription ? current.pc.addIceCandidate(m.candidate).catch(() => {}) : current.ice.push(m.candidate);
    if (m.type === "rec-ask") return send(room, { type: confirm(`The other person wants to record this call. Allow it?\n\n${window.RxNotes.TEXT.record}`) ? (current.peerRec = true, recBadge(), "rec-ok") : "rec-no" });
    if (m.type === "rec-ok" && current.asked) return record();
    if (m.type === "rec-no") { current.asked = false; return status("They did not allow recording."); }
    if (m.type === "rec-stop") { current.peerRec = false; return recBadge(); }
    if (m.type === "board") return showBoard(m.board);
  }
  async function accept() {
    const current = call;
    const local = await media(current.mode !== "voice");
    if (call !== current) return local?.getTracks().forEach(t => t.stop());
    if (!local) return endCall("", true, "decline");
    current.local = local; $("localVideo").srcObject = local;
    await peerConnection();
    showCall(false); status("Connecting…");
    send(current.room, { type: "accept" });
  }
  function endCall(message, tell = true, type = "hangup") {
    if (!call) return;
    const c = call;
    if (tell) send(c.room, { type });
    clearTimeout(c.timeout);
    if (c.caller && !c.pc) send(c.room, { type: "text", text: "📞 Missed call" });
    stopRecording();
    call = null;
    c.local?.getTracks().forEach(t => t.stop());
    c.screen?.getTracks().forEach(t => t.stop());
    c.pc?.close();
    $("localVideo").srcObject = $("remoteVideo").srcObject = null;
    $("callScreen").hidden = true;
    $("callBoard").innerHTML = "";
    recBadge();
    if (message) add(c.room, { mine: false, text: "ℹ️ " + message });
  }
  function toggleTrack(kind, button) {
    const t = call?.local?.getTracks().find(x => x.kind === kind);
    if (!t) return;
    t.enabled = !t.enabled;
    button.classList.toggle("off", !t.enabled);
  }
  async function shareScreen() {
    if (!call?.video) return;
    const current = call, camera = () => current.local.getVideoTracks()[0] || null;
    const stop = () => { current.screen?.getTracks().forEach(t => t.stop()); current.screen = null; current.video.replaceTrack(camera()); $("localVideo").srcObject = current.local; };
    if (current.screen) return stop();
    if (!navigator.mediaDevices.getDisplayMedia) return alert("Screen sharing is not available on this device.");
    try { current.screen = await navigator.mediaDevices.getDisplayMedia({ video: true }); } catch { return; }
    const track = current.screen.getVideoTracks()[0];
    track.onended = stop;
    await current.video.replaceTrack(track);
    $("localVideo").srcObject = current.screen;
  }

  // Tutoring board: both people see the same question; either can answer or reveal.
  function showBoard(b) {
    const el = $("callBoard");
    if (!b || !Array.isArray(b.opts)) return;
    call.board = b;
    el.innerHTML = `<p class="board-q">${esc(b.q)}</p>${b.opts.map((o, i) => `<button class="opt-btn ${b.shown && i === b.a ? "correct" : b.shown && i === b.pick ? "wrong" : b.pick === i ? "picked" : ""}" data-pick="${i}"><span class="opt-letter">${"ABCDE"[i]}</span><span>${esc(o)}</span></button>`).join("")}${b.shown ? `<div class="rationale-box">${esc(b.r)}</div>` : ""}<div class="flex-gap"><button class="btn btn-soft" data-board="reveal">Reveal answer</button><button class="btn btn-primary" data-board="next">New question</button></div>`;
  }
  function shareBoard(board) { showBoard(board); send(call.room, { type: "board", board }); }
  function newQuestion() {
    const pool = [...window.NAPLEX_BANK, ...window.NAPLEX_SUITE].filter(q => !q.type);
    const q = pool[Math.floor(Math.random() * pool.length)];
    shareBoard({ q: q.q, opts: q.opts, a: q.a, r: q.r, pick: null, shown: false });
  }

  // Recording: mixes both videos and both voices into one file saved on this device.
  function recBadge() {
    const on = !!(call && (call.rec || call.peerRec));
    $("recBadge").hidden = !on;
    $("recBtn")?.classList.toggle("recording", !!call?.rec);
  }
  function askRecord() {
    if (!call?.pc) return;
    if (call.rec) return stopRecording();
    if (!mimeFor(true)) return alert("This browser cannot record calls.");
    if (!confirm(`Ask to record this call?\n\n${window.RxNotes.TEXT.record}`)) return;
    call.asked = true; status("Asking permission to record…");
    send(call.room, { type: "rec-ask" });
  }
  function record() {
    const c = call, canvas = document.createElement("canvas");
    canvas.width = 960; canvas.height = 540;
    const g = canvas.getContext("2d"), audio = new AudioContext(), mix = audio.createMediaStreamDestination();
    for (const s of [c.local, c.remote]) if (s?.getAudioTracks().length) audio.createMediaStreamSource(s).connect(mix);
    const draw = (v, x, y, w, h) => {
      if (!v.videoWidth) return;
      const k = Math.min(w / v.videoWidth, h / v.videoHeight);
      g.drawImage(v, x + (w - v.videoWidth * k) / 2, y + (h - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k);
    };
    const paint = setInterval(() => {
      g.fillStyle = "#14101f"; g.fillRect(0, 0, 960, 540);
      draw($("remoteVideo"), 0, 0, 960, 540); draw($("localVideo"), 700, 380, 240, 140);
      g.fillStyle = "#fff"; g.font = "16px sans-serif"; g.fillText("Rx Coach recording", 16, 28);
    }, 66);
    const mimeType = mimeFor(true), parts = [];
    const recorder = new MediaRecorder(new MediaStream([...canvas.captureStream(15).getVideoTracks(), ...mix.stream.getAudioTracks()]), { mimeType, videoBitsPerSecond: 1200000 });
    recorder.ondataavailable = e => parts.push(e.data);
    recorder.onstop = () => {
      clearInterval(paint); audio.close();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(parts, { type: mimeType.split(";")[0] }));
      a.download = `rx-coach-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.${mimeType.includes("mp4") ? "mp4" : "webm"}`;
      a.click();
    };
    recorder.start(1000);
    c.rec = recorder; c.asked = false; recBadge(); status("Recording");
  }
  function stopRecording() {
    if (!call?.rec) return;
    call.rec.stop(); call.rec = null;
    send(call.room, { type: "rec-stop" }); recBadge();
  }

  // ---- events ----
  function init() {
    if (!$("view-chats")) return;
    document.addEventListener("click", e => {
      const b = e.target.closest("#view-chats button, #callScreen button");
      if (!b) return;
      const d = b.dataset;
      if (d.open) return openChat(d.open);
      if (d.say) return say(d.say);
      if (d.dial) { $("dialNumber").value += d.dial; return; }
      if (d.record) return toggleClip(d.record === "video");
      if (d.pick !== undefined && call?.board && !call.board.shown) return shareBoard({ ...call.board, pick: Number(d.pick) });
      if (d.board === "reveal" && call?.board) return shareBoard({ ...call.board, shown: true });
      if (d.board === "next") return newQuestion();
      switch (d.act) {
        case "new": return newChat(uid());
        case "alerts": return enableAlerts();
        case "join": return joinByLink();
        case "back": open = null; return render();
        case "voice": case "video": return startCall(d.act);
        case "tutoring": return startCall("tutoring");
        case "invite": return invite(open);
        case "delete":
          if (!confirm("Delete this chat from this device?")) return;
          links[open]?.abort.abort(); delete links[open];
          data.chats = data.chats.filter(c => c.id !== open); delete data.messages[open]; open = null; save(); return render();
        case "dial": {
          const n = $("dialNumber").value.replace(/[^\d+*#]/g, "");
          if (n) location.href = "tel:" + n.replace(/#/g, "%23");
          return;
        }
        case "erase": $("dialNumber").value = $("dialNumber").value.slice(0, -1); return;
        case "accept": return accept();
        case "decline": return endCall("You declined a call.", true, "decline");
        case "mute": return toggleTrack("audio", b);
        case "camera": return toggleTrack("video", b);
        case "screen": return shareScreen();
        case "record": return askRecord();
        case "hangup": return endCall("Call ended.");
      }
    });
    $("waForm").addEventListener("submit", e => { e.preventDefault(); const i = $("waInput"); say(i.value); i.value = ""; });
    $("dialKeys").innerHTML = "123456789*0#".split("").map(k => `<button type="button" class="dial-key" data-dial="${k}">${k}</button>`).join("");
    const join = () => {
      const m = location.hash.match(/^#join=([a-f0-9]{32})$/);
      if (!m) return;
      history.replaceState(null, "", location.pathname);
      window.switchView("chats");
      newChat(m[1]);
    };
    window.addEventListener("hashchange", join);
    data.chats.slice(0, 20).forEach(c => connect(c.id)); // receive messages and calls
    if (data.push && window.Notification?.permission === "granted") enableAlerts(true); // refresh if the browser dropped it
    window.switchView("chats"); // the app opens on Chats, like a messenger
    join();
  }
  window.RxChat = { render };
  init();
})();
