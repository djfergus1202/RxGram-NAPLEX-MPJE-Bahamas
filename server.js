// Rx Coach — Zero-Dependency Node.js REST Webservice + Static Asset Server
const http = require("http");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Load shared question banks into an isolated VM context so server & browser stay 100% in sync
const bankCtx = { window: {} };
for (const f of ["data-bahamas.js", "data-naplex-bank.js", "data-mpje-states.js", "data-extras.js", "data-generator.js"]) {
  const full = path.join(ROOT, f);
  if (fs.existsSync(full)) {
    vm.runInNewContext(fs.readFileSync(full, "utf8"), bankCtx, { filename: f });
  }
}
const W = bankCtx.window;

function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) return { theme: "light", streak: 1, lastDate: new Date().toISOString().slice(0, 10), completed: {}, saved: [], srs: {} };
    return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
  } catch {
    return { theme: "light", streak: 1, lastDate: new Date().toISOString().slice(0, 10), completed: {}, saved: [], srs: {} };
  }
}
function writeDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

function sendJSON(res, status, obj) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", chunk => { data += chunk; if (data.length > 5e6) req.destroy(); });
    req.on("end", () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon"
};

function assembleExamServer(key) {
  if (key.startsWith("NAPLEX-")) {
    const num = Number(key.split("-")[1]);
    if (!num || num < 1 || num > 200) return null;
    const dom = W.NAPLEX_DOMAINS[(num - 1) % W.NAPLEX_DOMAINS.length];
    return {
      key, track: "naplex", num, domain: dom,
      title: `NAPLEX Exam #${num}`, tag: `NAPLEX 220-Q • ${dom}`, grad: "g-naplex",
      questionCount: 220,
      questions: W.RX_GEN.buildNaplex220(key, dom)
    };
  }
  if (key.startsWith("BS-")) {
    const num = Number(key.split("-")[1]);
    if (!num || num < 1 || num > 100) return null;
    const part = W.BAHAMAS_PARTS[(num - 1) % W.BAHAMAS_PARTS.length];
    return {
      key, track: "bahamas", num, domain: part,
      title: `Bahamas Exam #${num}`, tag: `Bahamas Ch. 227 • ${part}`, grad: "g-bs",
      questionCount: 10,
      questions: W.RX_GEN.buildBahamas(key, part, 10)
    };
  }
  if (key.startsWith("MPJE-")) {
    const [, code, nStr] = key.split("-");
    const num = Number(nStr);
    const st = W.MPJE_STATES.find(s => s.code === code);
    if (!st || !num || num < 1 || num > 100) return null;
    return {
      key, track: "mpje", state: code, num,
      title: `${code} MPJE #${num}`, tag: `${code} MPJE • Exam #${num}`, grad: st.grad,
      questionCount: 10,
      questions: W.RX_GEN.buildMpje(key, code, 10)
    };
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const p = url.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    return res.end();
  }

  // REST API Routes
  if (p === "/api/v1/health") {
    return sendJSON(res, 200, {
      service: "Rx Coach Webservice",
      status: "ok",
      timestamp: new Date().toISOString(),
      exams: { naplex: 200, naplexQuestionsPerExam: 220, mpjeStates: W.MPJE_STATES.length, mpjePerState: 100, bahamas: 100, total: 1100 }
    });
  }

  if (p === "/api/v1/catalog") {
    return sendJSON(res, 200, {
      naplexCount: 200,
      naplexQuestionsPerExam: 220,
      naplexDomains: W.NAPLEX_DOMAINS,
      mpjeStates: W.MPJE_STATES,
      mpjePerState: 100,
      bahamasCount: 100,
      bahamasParts: W.BAHAMAS_PARTS
    });
  }

  if (p.startsWith("/api/v1/exams/")) {
    const key = decodeURIComponent(p.replace("/api/v1/exams/", ""));
    const exam = assembleExamServer(key);
    if (!exam) return sendJSON(res, 404, { error: "Exam not found", key });
    return sendJSON(res, 200, exam);
  }

  if (p === "/api/v1/state" && req.method === "GET") {
    return sendJSON(res, 200, readDB());
  }
  if (p === "/api/v1/state" && req.method === "POST") {
    try {
      const body = await readBody(req);
      writeDB(body);
      return sendJSON(res, 200, { ok: true });
    } catch {
      return sendJSON(res, 400, { error: "Invalid JSON" });
    }
  }

  if (p === "/api/v1/grade" && req.method === "POST") {
    try {
      const { question, answer } = await readBody(req);
      if (!question) return sendJSON(res, 400, { error: "Missing question" });
      const ok = W.RX_GEN.gradeAnswer(question, answer);
      return sendJSON(res, 200, { correct: ok, rationale: question.r, expected: question.type === "numeric" ? question.numAns : question.a });
    } catch {
      return sendJSON(res, 400, { error: "Invalid request" });
    }
  }

  if (p === "/api/v1/voice/cards") {
    return sendJSON(res, 200, { cards: W.CR_CARDS });
  }

  if (p === "/api/v1/voice/analyze" && req.method === "POST") {
    try {
      const { cardId, transcript } = await readBody(req);
      const card = W.CR_CARDS.find(c => c.id === Number(cardId));
      if (!card) return sendJSON(res, 404, { error: "Card not found" });
      const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9./+\-\s]/g, "").replace(/\s+/g, " ").trim();
      const tx = norm(transcript);
      const hits = card.kw.filter(k => tx.includes(norm(k)));
      const misses = card.kw.filter(k => !tx.includes(norm(k)));
      return sendJSON(res, 200, { pct: Math.round((hits.length / card.kw.length) * 100), hits, misses });
    } catch {
      return sendJSON(res, 400, { error: "Invalid request" });
    }
  }

  // Static files
  let relPath = p === "/" ? "/index.html" : p;
  if (relPath === "/concepts") relPath = "/concepts.html";
  const filePath = path.join(ROOT, path.normalize(relPath).replace(/^(\.\.[/\\])+/, ""));
  if (filePath.startsWith(ROOT) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`Rx Coach Webservice running at http://localhost:${PORT}`);
  console.log(`  API Health:   http://localhost:${PORT}/api/v1/health`);
  console.log(`  Concepts Page: http://localhost:${PORT}/concepts.html`);
});
