"use strict";
const service = require("./examService");
const TRACKS = new Set(["naplex", "mpje", "bahamas"]);

// Returns [status, body] for an API path, so routes can be tested without a socket.
module.exports = function route(pathname, params) {
  if (pathname === "/healthz") return [200, { status: "ok", service: "rx-coach" }];
  if (pathname === "/api/tracks") return [200, service.tracks()];
  let m = pathname.match(/^\/api\/exams\/([A-Za-z0-9-]+)$/);
  if (m) {
    if (TRACKS.has(m[1])) {
      const list = service.list(m[1], params.get("state") || undefined);
      return list ? [200, { track: m[1], count: list.length, exams: list }] : [404, { error: "unknown state" }];
    }
    const exam = service.exam(m[1]);
    return exam ? [200, exam] : [404, { error: "unknown exam key" }];
  }
  return [404, { error: "not found" }];
};
