"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const route = require("./server/routes");
const chat = require("./server/chat");

const PUBLIC = path.join(__dirname, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };

function send(res, status, type, body) {
  res.writeHead(status, { "Content-Type": type, "X-Content-Type-Options": "nosniff" });
  res.end(body);
}
function handler(req, res) {
  if (req.method === "POST" && req.url.startsWith("/api/chat/")) return chat(req, res, req.url.split("?")[0]);
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "text/plain", "Method not allowed");
  let url, pathname;
  try { url = new URL(req.url, "http://localhost"); pathname = decodeURIComponent(url.pathname); }
  catch { return send(res, 400, "text/plain", "Bad request"); }
  if (pathname === "/healthz" || pathname.startsWith("/api/")) {
    const [status, body] = route(pathname, url.searchParams);
    return send(res, status, "application/json; charset=utf-8", JSON.stringify(body));
  }
  // Only index.html and files under public/ are ever served.
  const file = pathname === "/" || pathname === "/index.html" ? path.join(__dirname, "index.html") : path.join(__dirname, pathname);
  if (file !== path.join(__dirname, "index.html") && !file.startsWith(PUBLIC + path.sep)) return send(res, 404, "text/plain", "Not found");
  fs.readFile(file, (err, data) => err ? send(res, 404, "text/plain", "Not found") : send(res, 200, TYPES[path.extname(file)] || "application/octet-stream", data));
}

const server = http.createServer(handler);
if (require.main === module) {
  const port = process.env.PORT || 3000;
  server.listen(port, () => console.log(`Rx Coach listening on ${port}`));
}
module.exports = server;
