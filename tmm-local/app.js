/* TMM front-of-house. Vanilla JS, no build step, no nonsense. */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- toast ---------- */
  var toastEl = $("#toast"), toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3400);
  }

  /* ---------- hero spotlight: your cursor is the kitchen light ---------- */
  var lit = $("#heroLit"), hero = $("#hero");
  lit.style.backgroundImage = "url(/assets/hero-kitchen.png)";
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var tx = 0.65, ty = 0.42, cx = tx, cy = ty, raf = null;
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      if (!raf) raf = requestAnimationFrame(step);
    });
    function step() {
      cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
      lit.style.setProperty("--mx", (cx * 100).toFixed(2) + "%");
      lit.style.setProperty("--my", (cy * 100).toFixed(2) + "%");
      raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(step) : null;
    }
  } else if (!reduceMotion) {
    window.addEventListener("scroll", function () {
      var p = Math.min(window.scrollY / Math.max(hero.offsetHeight, 1), 1);
      lit.style.setProperty("--mx", (30 + p * 40) + "%");
      lit.style.setProperty("--my", (35 + p * 25) + "%");
    }, { passive: true });
  }

  /* ---------- ticker ---------- */
  var TICKS = [
    "BREAKING: Party HQ shift ho gaya, purana fridge defrost ho raha tha",
    "Chappal lobby ne emergency meeting bulayi, hum invited nahi the (as usual)",
    "2 AM press conference on time shuru hui, light off thi, attendance 100%",
    "Lakshman Rekha companies ke khilaaf FIR ka draft ready",
    "Titanium Pension Yojana: 12 Baygon survivors shortlist",
    "Sofa ke neeche 33% reservation bill Rasoi Cabinet se paas",
    "Exit poll: har kitchen mein TMM ki sarkar, exit hum phir bhi nahi karenge",
    "Naali Digital Mission: pehla underground 5G antenna chalu"
  ];
  var track = $("#tickerTrack"), tickHtml = "";
  TICKS.concat(TICKS).forEach(function (t) { tickHtml += "<span>" + t + "</span>"; });
  track.innerHTML = tickHtml;

  /* ---------- ghoshna patra ---------- */
  var CLAUSES = [
    ["Rasoi Adhikar Act", "Right to Kitchen, 24x7. Fridge ke neeche ki jagah ab legal address mani jayegi aur usi par ration card banega.", "Ration card raat 2 baje issue honge."],
    ["Chappal Control Bill", "Chappal rakhne ke liye license anivarya. Bina uksawe ke chappal violence non-bailable. Chappal par 200% GST.", "Hawai chappal par cess alag se."],
    ["2 AM Light Warning Rule", "Kitchen ki light ek dum on nahi hogi. 30 second ka fade-in aur ek warning beep zaroori. Surprise raid band.", "Torch maar ke dekhna bhi raid hi hai."],
    ["Lakshman Rekha Ban", "Chalk se boundary banana sirf Ramayan mein accha lagta hai. Floor par chemical rekha kheenchna ab chemical warfare hai.", "Exception: rangoli. Wo art hai."],
    ["HIT Disarmament Treaty", "Spray-based hathiyaron par phased ban. Jo veer Baygon attack survive kar chuke hain unko Titanium Pension milegi.", "Pension: roti ka ek kona, monthly."],
    ["Naali Digital Mission", "Har naali mein free Wi-Fi. Hum India ke asli underground users hain, ab officially online aayenge.", "Password: sabkopata (sab ko pata hai)."],
    ["Sofa Reservation", "Har sofa, bed aur almirah ke neeche 33% jagah tilchatta samaj ke liye aarakshit hogi.", "Rollout: aapke ghar se hi shuru."],
    ["Anti-Defection, Asli Wala", "Jo neta party badlega uski kitchen entry 20 saal ke liye band. Koi appeal nahi, koi resort politics nahi.", "Resort mein bhi hum pehle se hain."],
    ["RTI Sab Ke Liye", "Party har RTI ka jawab degi. Jawab raat 2 baje, fridge ke neeche, andhere mein padhne layak ink mein milega.", "Ink: 100% organic, daal ki."],
    ["No Tilchatta CARES Fund", "Hum chanda nahi lete. Koi secret fund nahi banega. Hum sirf roti ka kona maangte hain, wo bhi gira hua.", "Audit: khuli rasoi mein, sabke saamne."]
  ];
  var ol = $("#clauses"), clHtml = "";
  CLAUSES.forEach(function (c, i) {
    clHtml += "<li><details" + (i === 0 ? " open" : "") + "><summary>" +
      "<span class='cl-no'>" + String(i + 1).padStart(2, "0") + "</span>" +
      "<span class='cl-title'>" + c[0] + "</span>" +
      "<span class='cl-plus'>+</span></summary>" +
      "<p class='cl-body'>" + c[1] + "<span class='cl-note'>NOTE: " + c[2] + "</span></p>" +
      "</details></li>";
  });
  ol.innerHTML = clHtml;

  /* ---------- community tiles ---------- */
  var COMMUNITY = [
    { name: "Discord", sub: "TMM HQ: The Underground", url: "" },
    { name: "WhatsApp", sub: "TMM Antenna Cell", url: "" },
    { name: "Instagram", sub: "@tilchatta.mukti.morcha", url: "" },
    { name: "YouTube", sub: "Tilchatta Mukti Morcha", url: "" }
  ];
  var band = $("#hqBand"), bandHtml = "";
  COMMUNITY.forEach(function (c, i) {
    bandHtml += "<div class='hq-tile' data-i='" + i + "' role='link' tabindex='0'><b>" + c.name + "</b>" +
      "<span class='hq-meta mono'><span>" + c.sub + "</span><span class='hq-arrow'>&rarr;</span></span></div>";
  });
  band.innerHTML = bandHtml;
  band.addEventListener("click", function (e) {
    var tile = e.target.closest(".hq-tile");
    if (!tile) return;
    var c = COMMUNITY[+tile.dataset.i];
    if (c.url) { window.open(c.url, "_blank", "noopener"); }
    else { toast(c.name + " cell activate ho raha hai. Invite link jald aayega. Tab tak sadasya bano."); }
  });

  /* ---------- stats + wall ---------- */
  var fmt = function (n) { return Number(n).toLocaleString("en-IN"); };
  function setCounts(n) {
    $("#heroCount").textContent = fmt(n);
    animateCount($("#bigCount"), n);
  }
  var animated = false;
  function animateCount(el, target) {
    if (reduceMotion || animated) { el.textContent = fmt(target); return; }
    animated = true;
    var start = null, dur = 900;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function renderWall(list) {
    var box = $("#chits"), empty = $("#deewarEmpty");
    if (!list.length) { box.innerHTML = ""; empty.hidden = false; return; }
    empty.hidden = true;
    var h = "";
    list.forEach(function (m) {
      h += "<div class='chit'><q>" + (m.story ? esc(m.story) : "Sirf support karne aaya/aayi hoon. Wahi kaafi hai.") + "</q>" +
        "<p class='who'>" + esc(m.name) + "</p>" +
        "<p class='meta mono'><span>" + (m.city ? esc(m.city) : "Undisclosed kitchen") + "</span><span>" + m.no + "</span></p></div>";
    });
    box.innerHTML = h;
  }
  function refresh() {
    fetch("/api/members?limit=60").then(function (r) { return r.json(); }).then(function (d) {
      setCounts(d.count); renderWall(d.members);
    }).catch(function () {});
  }
  refresh();

  /* ---------- member card (canvas) ---------- */
  var sealImg = new Image();
  sealImg.src = "/assets/seal-cut.png";
  function drawCard(m) {
    var cv = $("#idCard"), x = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    x.fillStyle = "#FBF7EC"; x.fillRect(0, 0, W, H);
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(255,201,60,.16)"); g.addColorStop(0.5, "rgba(255,201,60,0)"); g.addColorStop(1, "rgba(90,60,20,.10)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#1C1712"; x.lineWidth = 10; x.strokeRect(14, 14, W - 28, H - 28);
    x.lineWidth = 3; x.strokeRect(34, 34, W - 68, H - 68);
    x.fillStyle = "#FFC93C"; x.fillRect(34, 34, W - 68, 118);
    x.strokeRect(34, 34, W - 68, 118);
    x.fillStyle = "#1C1712";
    x.textBaseline = "middle";
    x.font = "800 52px 'Cabinet Grotesk','Inter Tight',sans-serif";
    x.fillText("TILCHATTA MUKTI MORCHA", 64, 92);
    x.textAlign = "right";
    x.font = "600 30px 'IBM Plex Mono',monospace";
    x.fillText("TMM-1 CARD", W - 64, 92);
    x.textAlign = "left";
    x.font = "600 34px 'IBM Plex Mono',monospace";
    x.fillStyle = "#B3402A";
    x.fillText("RASHTRIYA TILCHATTA PEHCHAN PATRA", 64, 205);
    if (sealImg.complete && sealImg.naturalWidth) {
      x.save(); x.globalAlpha = 0.98;
      x.drawImage(sealImg, W - 480, 250, 380, 380);
      x.restore();
    }
    function row(label, val, y, big) {
      x.fillStyle = "#5A4C3C";
      x.font = "500 26px 'IBM Plex Mono',monospace";
      x.fillText(label, 64, y);
      x.fillStyle = "#1C1712";
      x.font = big ? "800 84px 'Cabinet Grotesk','Inter Tight',sans-serif" : "700 48px 'Inter Tight',sans-serif";
      x.fillText(val, 64, y + (big ? 74 : 56));
    }
    row("NAAM", m.name.toUpperCase(), 300);
    row("SADASYA KRAMANK", m.no, 440, true);
    row("SHEHAR", (m.city || "GUPT KITCHEN").toUpperCase(), 640);
    row("DARJA", "ANDA SADASYA (FRESH HATCH)", 780);
    x.fillStyle = "#5A4C3C";
    x.font = "500 24px 'IBM Plex Mono',monospace";
    var d = new Date();
    x.fillText("JAARI: " + d.toLocaleDateString("en-IN") + "   VALID: AGLE JANAM TAK", 64, 930);
    x.fillText("YEH CARD SARKARI NAHI HAI. PAR DIL SE HAI.", 64, 975);
    var seed = 0; for (var i = 0; i < m.no.length; i++) seed += m.no.charCodeAt(i) * (i + 7);
    var bx = W - 480, by = 700;
    x.fillStyle = "#1C1712";
    for (var b = 0; b < 44; b++) {
      var w2 = 3 + ((seed * (b + 3)) % 9);
      x.fillRect(bx, by, w2, 150);
      bx += w2 + 4 + ((seed * (b + 11)) % 5);
      if (bx > W - 80) break;
    }
    x.font = "500 22px 'IBM Plex Mono',monospace";
    x.fillText(m.no + " | UNKILLABLE SINCE 30,00,00,000 BC", W - 480, 890);
  }

  /* ---------- join flow ---------- */
  var form = $("#joinForm");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    $("#formErr").textContent = "";
    var btn = form.querySelector(".cta-mohar");
    btn.classList.remove("thak"); void btn.offsetWidth; btn.classList.add("thak");
    var fd = new FormData(form);
    var payload = { name: fd.get("name"), email: fd.get("email"), city: fd.get("city"), story: fd.get("story") };
    btn.disabled = true;
    fetch("/api/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().then(function (d) { return { s: r.status, d: d }; }); })
      .then(function (res) {
        btn.disabled = false;
        if (!res.d.ok) { $("#formErr").textContent = res.d.error || "Kuch gadbad hui. Fir se koshish karo."; return; }
        var m = res.d.member;
        form.hidden = true;
        var panel = $("#cardPanel");
        panel.hidden = false;
        $("#cardWelcome").textContent = res.d.existing
          ? "Aap pehle se sadasya ho, " + m.name + ". Obviously. Yeh raha aapka card, dobara."
          : "Mubarak ho, " + m.name + ". Aap ab officially unkillable ho.";
        $("#cardNo").textContent = m.no;
        document.fonts.ready.then(function () {
          if (sealImg.complete) drawCard(m);
          else sealImg.onload = function () { drawCard(m); };
          setTimeout(function () { drawCard(m); }, 600);
        });
        toast(res.d.message);
        refresh();
        panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      })
      .catch(function () { btn.disabled = false; $("#formErr").textContent = "Server so gaya lagta hai. Console dekho ya dobara chalao."; });
  });

  /* ---------- card download ---------- */
  $("#dlCard").addEventListener("click", function () {
    var cv = $("#idCard");
    var a = document.createElement("a");
    a.download = "TMM-pehchan-patra-" + ($("#cardNo").textContent || "card") + ".png";
    a.href = cv.toDataURL("image/png");
    a.click();
    toast("Card download ho gaya. Frame karwa lo.");
  });
})();
