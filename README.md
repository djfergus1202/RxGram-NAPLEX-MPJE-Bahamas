# Rx Coach — Purple Webservice Licensure Suite

Instagram-style, purple-themed **pharmacy licensure webservice** featuring:

- **200 NAPLEX Exams — 220 Questions Each (44,000 generated questions)** across all 6 NABP domains, including:
  - Numeric entry calculations (IV aminoglycoside volume, PN lipids, osmolarity, Aminosyn protein, IBW PN adjustment, NICU indomethacin, apothecary pints/SG, liquid SG)
  - Visual **TPN Order Form** (`Ca–Phos sum in mEq/L`)
  - Visual **Prescription Card** (`mg/kg/day` pediatric suspension)
  - **Split-Pane EHR Patient Cases** (5-option A–E)
  - **Labs + Renal Dosing Table** lookups
- **800 Multi-State MPJE Exams (100 per listed state):** `DC`, `UMPJE`, `CPJE`, `MA`, `GA`, `NM`, `FL`, `IL` (includes FL Statutes Ch. 465 & F.A.C. 64B16-25 through 64B16-32)
- **100 Bahamas Pharmacy Act Exams** (*Chapter 227, LRO 1/2017*, Parts I–XIII & Schedules)
- **📚 Master Concepts Outline (`concepts.html`):** 12-section clinical integration packet (*Molecule → Receptor → Pathophys → Symptoms → Diagnosis → SOAP → Treatment → Monitoring → Follow-Up*), including complete **HBV & HCV** diagnostic/DAA tables
- **🎙️ Voice Coach + SM-2 Spaced Repetition** & **🧮 Calculation Memory Tricks + Live Solvers**

## Quick Start (Webservice Mode)

Zero npm dependencies (Node.js ≥ 18):

```bash
npm start
# or
node server.js
```

Open `http://localhost:3000` (and `http://localhost:3000/concepts.html`).

Static hosting (e.g., GitHub Pages) also works out of the box with automatic `localStorage` fallback.

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Service status & exam counts |
| `GET` | `/api/v1/catalog` | Track metadata (NAPLEX, MPJE states, Bahamas parts) |
| `GET` | `/api/v1/exams/:key` | Returns assembled exam (`NAPLEX-1` = 220 Qs, `MPJE-FL-1`, `BS-1`) |
| `GET` / `POST` | `/api/v1/state` | Persists study progress in `data/db.json` |
| `POST` | `/api/v1/grade` | Grades MCQ or numeric entry answers with rounding tolerance |
| `GET` | `/api/v1/voice/cards` | Voice Coach SM-2 cards |
| `POST` | `/api/v1/voice/analyze` | Keyword analysis for spoken/typed answers |

## Docker / Render

- `Dockerfile` (`node:20-alpine`, exposes `3000`)
- `render.yaml` configured with `/api/v1/health` health check

---
*Independent educational study prototype — not affiliated with NABP®, any State Board of Pharmacy, PSI Services LLC, or The Bahamas Pharmacy Council.*
