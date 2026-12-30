// Rx Coach — call alerts when the app is closed (Web Push, no payload).
// Each device makes its own signing key and gives it to the people it chats with, so the
// server stores nothing and alerts keep working after a free-tier restart.
(function (w) {
  "use strict";
  const ALG = { name: "ECDSA", namedCurve: "P-256" };
  const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const json = o => b64(new TextEncoder().encode(JSON.stringify(o)));

  // The VAPID header a push service requires (RFC 8292)
  async function authorization(push, subject) {
    const key = await crypto.subtle.importKey("jwk", push.jwk, ALG, false, ["sign"]);
    const head = json({ typ: "JWT", alg: "ES256" }) + "." + json({ aud: new URL(push.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 3600, sub: subject });
    const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(head));
    return `vapid t=${head}.${b64(sig)}, k=${push.publicKey}`;
  }

  const supported = () => !!(w.navigator?.serviceWorker && w.PushManager && w.Notification);

  // Must be called from a tap. Returns what a contact needs to ring this device.
  async function subscribe(previous) {
    if ((await Notification.requestPermission()) !== "granted") throw new Error("denied");
    await navigator.serviceWorker.register("/sw.js");
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub && previous?.endpoint === sub.endpoint) return previous;
    if (sub) await sub.unsubscribe();
    const pair = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]);
    const publicKey = b64(await crypto.subtle.exportKey("raw", pair.publicKey));
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64(publicKey) });
    return { endpoint: sub.endpoint, publicKey, jwk: await crypto.subtle.exportKey("jwk", pair.privateKey) };
  }

  const valid = p => !!p && typeof p.endpoint === "string" && p.endpoint.startsWith("https://") && typeof p.publicKey === "string" && p.jwk?.crv === "P-256" && typeof p.jwk.d === "string";

  w.RxPush = { authorization, subscribe, supported, valid };
})(typeof window !== "undefined" ? window : globalThis);
