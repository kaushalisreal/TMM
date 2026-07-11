#!/usr/bin/env node
/* Tilchatta Mukti Morcha - local HQ server. No dependencies. Node 18+. */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 4225;
const ROOT = __dirname;
const DB_FILE = path.join(ROOT, "members.json");
const ASSET_DIR = path.join(ROOT, "assets");

/* Generated brand assets (Higgsfield). Cached locally on first run. */
const ASSETS = {
  "seal.png":          "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180003_02454ff7-565e-4970-939d-5c83f478138c.png",
  "seal-cut.png":      "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_182239_4cae2c66-f163-4aea-af98-69b0a82ad582.png",
  "hero-kitchen.png":  "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180436_9eeaf37c-1d98-4ddc-96d7-820f046ef3fb.png",
  "rally.png":         "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180010_d2181318-98a0-4e1c-a469-49c6448727e7.png",
  "leader-bhaiya.png": "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180007_58f4b4ff-dd64-4db8-9b7e-fbd711d3e9ad.png",
  "leader-tai.png":    "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180438_91ba8093-4307-415e-b56c-452e7c78c3c5.png",
  "leader-prasad.png": "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180441_ebea40a5-74be-4b57-a2c9-f504484bc595.png",
  "paper-plate.png":   "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_180443_1bdf7721-1553-447c-aa90-7ad3a4fc3278.png",
  "ig-poster.png":     "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_182604_09a67b80-034a-4e2a-b9a3-2bc7bd624567.png",
  "yt-banner.png":     "https://d8j0ntlcm91z4.cloudfront.net/user_33pwoit3Kj8LMgqiSE9jIH0Pjwf/hf_20260710_182608_b7e0ac4d-f240-4174-81d5-80f473bd1d68.png"
};

/* ---------- tiny JSON db ---------- */
function loadDb() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch { return { seq: 0, members: [] }; }
}
function saveDb(db) {
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, DB_FILE);
}
let db = loadDb();

/* ---------- helpers ---------- */
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".json": "application/json; charset=utf-8", ".ico": "image/x-icon" };

function send(res, code, body, type) {
  res.writeHead(code, {
    "Content-Type": type || "application/json; charset=utf-8",
    "Cache-Control": type && type.startsWith("image") ? "public, max-age=86400" : "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Sarkari-Level": "maximum"
  });
  res.end(body);
}
const json = (res, code, obj) => send(res, code, JSON.stringify(obj));

function memberNo(id) { return "TMM-" + String(id).padStart(7, "0"); }

const BAD_WORDS = /\b(chutiya|bhosdi|madarch|behench|randi|fuck|bitch|bastard|gaandu|gandu)\w*/i;
const HAS_LINK = /(https?:\/\/|www\.|\.com|\.in\b|\.xyz)/i;

function cleanText(s, max) {
  return String(s || "").replace(/\s+/g, " ").trim().slice(0, max);
}
function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 80; }

/* public shape: never expose emails */
function publicMember(m) {
  return { no: memberNo(m.id), name: m.name, city: m.city, story: m.story, ts: m.ts };
}

/* ---------- asset cache (first run, best effort) ---------- */
async function cacheAssets() {
  if (!fs.existsSync(ASSET_DIR)) fs.mkdirSync(ASSET_DIR, { recursive: true });
  if (typeof fetch !== "function") return;
  for (const [name, url] of Object.entries(ASSETS)) {
    const p = path.join(ASSET_DIR, name);
    if (fs.existsSync(p) && fs.statSync(p).size > 1000) continue;
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      fs.writeFileSync(p, Buffer.from(await r.arrayBuffer()));
      console.log("  asset cached:", name);
    } catch (e) {
      console.log("  asset offline (CDN fallback active):", name);
    }
  }
}

/* ---------- server ---------- */
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://localhost");
  const p = u.pathname;

  /* API */
  if (p === "/api/stats") {
    return json(res, 200, { count: db.members.length });
  }

  if (p === "/api/members") {
    const limit = Math.min(parseInt(u.searchParams.get("limit") || "60", 10) || 60, 200);
    const list = db.members.slice(-limit).reverse().map(publicMember);
    return json(res, 200, { count: db.members.length, members: list });
  }

  if (p === "/api/join" && req.method === "POST") {
    let raw = "";
    req.on("data", c => { raw += c; if (raw.length > 10000) req.destroy(); });
    req.on("end", () => {
      let b; try { b = JSON.parse(raw); } catch { return json(res, 400, { ok: false, error: "Form samajh nahi aaya. Dobara koshish karo." }); }
      const name = cleanText(b.name, 40);
      const email = cleanText(b.email, 80).toLowerCase();
      const city = cleanText(b.city, 30);
      const story = cleanText(b.story, 140);

      if (name.length < 2) return json(res, 400, { ok: false, error: "Naam to likho. Tilchatta bhi apna naam jaanta hai." });
      if (!validEmail(email)) return json(res, 400, { ok: false, error: "Email sahi nahi lag raha. Sarkari kaam mein galti nahi chalti." });
      if (BAD_WORDS.test(name + " " + city + " " + story)) return json(res, 400, { ok: false, error: "Bhasha! Yeh party family-friendly infestation hai." });
      if (HAS_LINK.test(story) || HAS_LINK.test(name)) return json(res, 400, { ok: false, error: "Deewar pe links allowed nahi. Sirf dard likho." });

      const existing = db.members.find(m => m.email === email);
      if (existing) {
        return json(res, 200, { ok: true, existing: true, member: publicMember(existing),
          message: "Aap pehle se sadasya ho. Obviously. Hum sab jagah hain." });
      }
      db.seq += 1;
      const m = { id: db.seq, name, email, city, story, ts: Date.now() };
      db.members.push(m);
      saveDb(db);
      return json(res, 201, { ok: true, existing: false, member: publicMember(m), count: db.members.length,
        message: "Swagat hai, comrade. Ab aap officially unkillable ho." });
    });
    return;
  }

  /* assets: local first, CDN redirect fallback */
  if (p.startsWith("/assets/")) {
    const name = path.basename(p);
    const f = path.join(ASSET_DIR, name);
    if (fs.existsSync(f)) return send(res, 200, fs.readFileSync(f), MIME[path.extname(name)] || "application/octet-stream");
    if (ASSETS[name]) { res.writeHead(302, { Location: ASSETS[name] }); return res.end(); }
    return send(res, 404, "not found", "text/plain");
  }

  /* static */
  const file = p === "/" ? "index.html" : p.slice(1);
  const safe = path.normalize(file).replace(/^(\.\.[\/\\])+/, "");
  const full = path.join(ROOT, safe);
  if (full.startsWith(ROOT) && fs.existsSync(full) && fs.statSync(full).isFile()) {
    return send(res, 200, fs.readFileSync(full), MIME[path.extname(full)] || "text/plain");
  }
  res.writeHead(302, { Location: "/" });
  res.end();
});

server.listen(PORT, () => {
  console.log("");
  console.log("  TILCHATTA MUKTI MORCHA :: HQ ONLINE");
  console.log("  http://localhost:" + PORT);
  console.log("  Members file: " + DB_FILE);
  console.log("");
  cacheAssets();
});
