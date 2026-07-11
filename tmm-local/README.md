# TMM Local HQ

Run: double-click TMM-RUN-WEBSITE.bat (one folder up). Site: http://localhost:4225

- server.js: zero-dependency Node server (static + membership API)
- members.json: your real member database (created on first signup; back it up to keep members)
- assets/: brand images, auto-downloaded from the generation CDN on first run
- Community links: in app.js, COMMUNITY array; paste Discord/WhatsApp/IG/YT URLs when ready (or ask Claude)

API: GET /api/stats | GET /api/members?limit=60 | POST /api/join {name,email,city,story}
Emails are stored but never exposed by the API.
