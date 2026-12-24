# Rx Coach

NAPLEX, MPJE and Bahamas pharmacy law exam practice.

| Track | Exams | Questions per exam |
|---|---|---|
| NAPLEX | 200 | 220 |
| MPJE (DC, UMPJE, CPJE, MA, GA, NM, FL, IL) | 100 each | 100 |
| Bahamas Pharmacy Act, Ch. 227 | 100 | 10 |

Exams are assembled from shared banks and seeded generators, so questions recur across exams.
Each MPJE exam takes up to 50 state items and fills the rest from federal law; some jurisdictions have far fewer than 50.
Florida fill-ins are built from F.A.C. 64B16-25 to -32. Other imported items come from the PharmacyNAPLEXandLaw suite.

## Layout
- `server.js`, `server/` — web service and API
- `public/data/` — question banks; `public/js/` — calculation generators, exam engine, UI
- `tests/` — builds every exam and checks counts, duplicates and answer keys

## Run
    npm start      # http://localhost:3000
    npm test

API: `GET /healthz`, `/api/tracks`, `/api/exams/{naplex|mpje|bahamas}` (`?state=FL`), `/api/exams/{key}`.

## Deploy
`index.html` still works as a static site. To get the API, create a Render **web service** from `render.yaml`
(Render cannot convert an existing static site into a web service).

## Disclaimer
Independent study prototype, not affiliated with NABP, any board of pharmacy, PSI or The Bahamas Pharmacy Council.
Questions have not been reviewed by a licensed pharmacist. Verify against current law and guidelines.

## Chats, calls and the tutor bot

Run as a web service (`npm start`; see `render.yaml`). On a static host only the tutor bot and dial pad work.

- Private chats hold two people: whoever first opens the invite link. Messages are not stored on the server; ones sent while the other person is offline wait in memory and are lost if the server restarts.
- Calls are direct browser-to-browser (WebRTC) with a public STUN server. Set `TURN_URL`, `TURN_USER` and `TURN_PASS` if calls fail on strict networks.
- Recording needs the other person's permission and saves a file on the recorder's device.
- Call alerts: each person taps **Turn on call alerts**, then opens the chat once. Alerts are standard web notifications, not a full-screen ringing call, and the caller must stay on the line while you open the app (60 seconds). On iPhone and iPad, add the site to the Home Screen first and join chats from inside that app.
- The dial pad opens the device's own phone dialer.
- The tutor bot is rule-based, using the question bank; it is not an AI model.

## Disclaimers

Every feature shows its own disclaimer. The wording is in `public/js/disclaimers.js`.
