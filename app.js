const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); try { tg.setHeaderColor("#121110"); tg.setBackgroundColor("#121110"); } catch (_) {} }
const $ = id => document.getElementById(id);
const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const pick = a => a[rnd(a.length)];
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const unb64 = s => new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));

function calc(s) {
  const t = s.replace(/,/g, ".").match(/\d+\.?\d*|[-+*/()]/g) || [];
  if (t.join("") !== s.replace(/,/g, ".").replace(/\s/g, "")) throw 0;
  let i = 0;
  const atom = () => { const x = t[i++]; if (x === "-") return -atom(); if (x === "(") { const v = sum(); if (t[i++] !== ")") throw 0; return v; } const n = Number(x); if (isNaN(n)) throw 0; return n; };
  const prod = () => { let v = atom(); while (t[i] === "*" || t[i] === "/") v = t[i++] === "*" ? v * atom() : v / atom(); return v; };
  const sum = () => { let v = prod(); while (t[i] === "+" || t[i] === "-") v = t[i++] === "+" ? v + prod() : v - prod(); return v; };
  const v = sum(); if (i < t.length || !isFinite(v)) throw 0; return +v.toFixed(10);
}

// Icônes dessinées pour TrustNoLink (grille 24x24)
const icons = {
 "Vérifier un lien":["M12 2.5l8 3V12c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V5.500z","M8.500 12l2.500 2.500 4.500-5"],
 "Calculatrice":["M7 5h10v4H7z","M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zM8 13h2M14 13h2M8 17h2M14 17h2"],
 "Mot de passe":["M5 10h14a1 1 0 011 1v9a1 1 0 01-1 1H5a1 1 0 01-1-1v-9a1 1 0 011-1z","M8 10V7a4 4 0 018 0v3M12 14v3"],
 "QR code":["M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z","M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3M21 14v7h-4M14 21h.1"],
 "Dé":["M12 2l9 5v10l-9 5-9-5V7z","M3 7l9 5 9-5M12 12v10M12 7h.1M7 13h.1M7 17h.1M17 15h.1"],
 "Pile ou face":["M9 3a7 7 0 100 14A7 7 0 009 3z","M15 7.500a7 7 0 11-7.500 9M9 7v6"],
 "Faire un choix":["M12 3l3 4H9z","M12 21v-7M12 14c0-4-7-3-7-9M12 14c0-4 7-3 7-9M2.500 7.500L5 5l2.500 2.500M16.500 7.500L19 5l2.500 2.500"],
 "Pseudos":["M3 5h18v14H3z","M3 5h18v14H3zM9 9a2 2 0 100 4 2 2 0 000-4zM6 16c1-3 5-3 6 0M14 10h4M14 14h3"],
 "Couleur":["M12 3a9 9 0 100 18c3 0 0-4 3-5s6 1 6-4c0-5-4-9-9-9z","M7.500 11h.1M10 7.500h.1M14.500 7.500h.1"],
 "UUID":["M3 5h18v14H3z","M7 9v6M10 9v6M14 9v6M17 9v6M3 5h3M3 19h3M18 5h3M18 19h3"],
 "Analyse":["M5 3h9l5 5v13H5z","M14 3v5h5M8 12h8M8 16h5"],
 "Encoder Base64":["M3 6h9v12H3z","M7 12h13M16 8l4 4-4 4"],
 "Décoder Base64":["M12 6h9v12h-9z","M17 12H4M8 8l-4 4 4 4"],
 "Encoder URL":["M4 4h16v16H4z","M10 14l4-4M9 11l-2 2a3 3 0 004 4l2-2M11 9l2-2a3 3 0 014 4l-2 2"],
 "Décoder URL":["M12 3a9 9 0 100 18 9 9 0 000-18z","M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18"],
 "Minuteur":["M12 6a8 8 0 100 16 8 8 0 000-16z","M12 10v4l3 2M9 2h6M12 2v4"],
 "Note":["M5 3h14v12l-6 6H5z","M19 15h-6v6M8 8h8M8 12h5"],
 "Tâche":["M4 4h16v16H4z","M4 4h16v16H4zM8 12l3 3 5-6"],
 "Rappel":["M6 17V10a6 6 0 0112 0v7z","M4 17h16M10 21h4M12 2v2"],
 "Favoris":["M12 3l2.800 5.700 6.200.9-4.500 4.400 1 6.200-5.500-2.900-5.500 2.900 1-6.200L3 9.600l6.200-.9z",""],
 "Statistiques":["M4 13h4v8H4zM10 3h4v18h-4zM16 9h4v12h-4z",""],
 "Quiz":["M12 3a9 9 0 100 18 9 9 0 000-18z","M9 9.500a3 3 0 115 2c-2 1-2 2-2 3M12 18h.1"],
 "Jeu":["M7 7h10a5 5 0 015 5l-1 6c-1 2-3 1-5-2H8c-2 3-4 4-5 2l-1-6a5 5 0 015-5z","M7 10v4M5 12h4M15.500 11h.1M18 13h.1M12 7V4"]
};
icons["Mes notes"] = icons["Note"]; icons["Mes tâches"] = icons["Tâche"];
const svg = ([a, b]) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${a}" fill="currentColor" fill-opacity=".22"/><path d="${b}"/></svg>`;
const icon = n => svg(icons[n]);

function checkLink(s) {
  const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : "https://" + s), alerts = [];
  if (!["http:", "https:"].includes(u.protocol)) alerts.push("Ce n'est pas un lien web");
  if (u.protocol === "http:") alerts.push("Connexion non chiffrée (http)");
  if (u.username || u.password) alerts.push("Contient un @ qui peut tromper");
  if (/^[\d.]+$|^\[/.test(u.hostname)) alerts.push("Adresse IP à la place d'un nom");
  if (u.hostname.includes("xn--")) alerts.push("Caractères spéciaux imitant un autre site");
  if (/^(bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly)$/.test(u.hostname)) alerts.push("Lien raccourci : destination cachée");
  if (u.hostname.split(".").length > 4) alerts.push("Beaucoup de sous-domaines");
  return `Domaine : ${u.hostname}\n\n${alerts.length ? alerts.join("\n") : "Aucun signe évident"}\n\nAnalyse simple : ne garantit pas que le lien est sûr.`;
}
function timer(s) {
  const n = Number(s);
  if (!(n > 0 && n <= 180)) throw 0;
  const end = Date.now() + n * 60000, out = $("out");
  clearInterval(timer.id);
  const tick = () => {
    const r = Math.max(0, Math.round((end - Date.now()) / 1000));
    if (current[2] === "Minuteur") out.textContent = r ? `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}` : "Terminé";
    if (!r) { clearInterval(timer.id); tg?.HapticFeedback?.notificationOccurred("success"); }
  };
  timer.id = setInterval(tick, 500); setTimeout(tick);
  return "";
}
let favs = [];
try { favs = JSON.parse(localStorage.getItem("tnl_favs")) || []; } catch (_) {}
const colors = { Outils: "#f5b45b", Jeux: "#c79bff", "Création": "#ff9bb0", Texte: "#9fd8bd", Chat: "#8fc4ff" };

// [catégorie, icône, nom, description, exemple de saisie ("" = aucune), action]
const tools = [
  ["Outils","","Vérifier un lien","Repérer les pièges","https://exemple.com", checkLink],
  ["Outils","","Minuteur","En minutes, page ouverte","5", timer],
  ["Outils","±","Calculatrice","Calculs instantanés","12 * (4 + 2)", calc],
  ["Outils","**","Mot de passe","20 caractères sûrs","", () => Array.from({length:20}, () => pick("abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*")).join("")],
  ["Outils","QR","QR code","Depuis un texte ou un lien","https://example.com", null],
  ["Jeux","20","Dé","De 1 à 20","", () => rnd(20) + 1],
  ["Jeux","P/F","Pile ou face","Tirage rapide","", () => pick(["Pile","Face"])],
  ["Jeux","?!","Faire un choix","Séparer par |","cinéma | jeu | lecture", s => pick(s.split("|").map(x => x.trim()).filter(Boolean))],
  ["Création","@","Pseudos","5 idées","", () => Array.from({length:5}, () => pick(["Nova","Pixel","Cosmique","Agile","Solaire"]) + pick(["Renard","Comète","Atlas","Orbite","Chat"]) + (10 + rnd(90))).join("\n")],
  ["Création","#","Couleur","HEX aléatoire","", () => "#" + rnd(16777216).toString(16).padStart(6,"0").toUpperCase()],
  ["Création","ID","UUID","Identifiant unique","", () => crypto.randomUUID()],
  ["Texte","Aa","Analyse","Mots et caractères","Colle ton texte", s => `${s.trim().split(/\s+/).length} mots\n${s.length} caractères`],
  ["Texte","64","Encoder Base64","Texte vers Base64","Bonjour", b64],
  ["Texte","46","Décoder Base64","Base64 vers texte","Qm9uam91cg==", unb64],
  ["Texte","%","Encoder URL","Caractères spéciaux","texte à encoder", encodeURIComponent],
  ["Texte","/","Décoder URL","Retrouver le texte","texte%20encod%C3%A9", decodeURIComponent],
  ...[["Note","/note Mon idée"],["Mes notes","/notes"],["Tâche","/task Préparer le projet"],["Mes tâches","/tasks"],["Rappel","/rappel 10m Pause"],["Favoris","/favoris"],["Statistiques","/stats"],["Quiz","/quiz"]]
    .map(([n, c]) => ["Chat", ">_", n, "À envoyer au bot", "", () => c])
];
let cat = "Tout", current;

function render() {
  const q = $("search").value.toLowerCase();
  $("grid").replaceChildren(...tools.filter(t => (cat === "Tout" || t[0] === cat || (cat === "Favoris" && favs.includes(t[2]))) && (t[2] + t[3]).toLowerCase().includes(q)).map((t, i) => {
    const b = document.createElement("button");
    b.className = "card"; b.style.animationDelay = i * 35 + "ms";
    b.innerHTML = icon(t[2]) + "<span><b></b><small></small></span>"; b.style.setProperty("--c", colors[t[0]]);
    ["b","small"].forEach((s, k) => b.querySelector(s).textContent = t[k + 2]);
    b.onclick = () => open(t);
    return b;
  }));
}
function open(t) {
  current = t; clearInterval(timer.id); paintFav();
  $("name").textContent = t[2]; $("desc").textContent = t[3];
  $("field").hidden = !t[4]; $("field").value = ""; $("field").placeholder = t[4];
  $("run").textContent = t[0] === "Chat" ? "Voir la commande" : t[4] ? "Lancer" : "Générer";
  $("out").textContent = ""; $("copy").hidden = true; $("modal").hidden = false;
}
$("run").onclick = () => {
  const [, , name, , example, action] = current, v = $("field").value.trim(), out = $("out");
  $("copy").hidden = true; out.textContent = "";
  if (example && !v) return out.textContent = "Écris quelque chose d'abord.";
  try {
    if (name === "QR code") new QRCode(out, { text: v, width: 200, height: 200 });
    else { out.textContent = action(v); $("copy").hidden = false; }
    tg?.HapticFeedback?.impactOccurred("light");
  } catch (_) { out.textContent = "Saisie invalide."; }
};
$("copy").onclick = () => navigator.clipboard.writeText($("out").textContent).then(() => $("copy").textContent = "Copié", () => $("copy").textContent = "Copie impossible").finally(() => setTimeout(() => $("copy").textContent = "Copier", 1500));
$("close").onclick = () => $("modal").hidden = true;
$("modal").onclick = e => { if (e.target === $("modal")) $("modal").hidden = true; };
$("search").oninput = render;
["Tout","Favoris","Outils","Jeux","Création","Texte","Chat"].forEach(c => {
  const b = document.createElement("button"); b.textContent = c; b.className = c === cat ? "on" : "";
  b.onclick = () => { cat = c; [...$("tabs").children].forEach(x => x.className = x === b ? "on" : ""); render(); };
  $("tabs").append(b);
});
function paintFav() { $("fav").textContent = favs.includes(current[2]) ? "Retirer des favoris" : "Ajouter aux favoris"; }
$("fav").onclick = () => {
  const n = current[2];
  favs = favs.includes(n) ? favs.filter(x => x !== n) : [...favs, n];
  try { localStorage.setItem("tnl_favs", JSON.stringify(favs)); } catch (_) {}
  paintFav(); render();
};
const facts = [
  "un chat dort souvent 12 à 16 heures par jour.",
  "les chats ne perçoivent pas le goût sucré.",
  "le motif de la truffe d'un chat est unique.",
  "un chat a une trentaine de muscles dans chaque oreille.",
  "les chats ont une troisième paupière.",
  "les chats adultes miaulent surtout pour parler aux humains.",
  "ses moustaches l'aident à jauger les passages étroits.",
  "en 1947, un papillon de nuit coincé dans un ordinateur a été noté comme un vrai bug.",
  "le ver Morris a paralysé une partie d'Internet en 1988.",
  "le premier spam par e-mail connu date de 1978.",
  "le cadenas HTTPS chiffre la connexion, mais ne prouve pas que le site est honnête."
];
$("mascot").onclick = () => {
  const r = document.querySelector(".ring"); r.classList.remove("pop"); void r.offsetWidth; r.classList.add("pop");
  let fact;
  do fact = pick(facts); while ($("quote").textContent.endsWith(fact));
  $("quote").textContent = "Fun fact : " + fact;
  tg?.HapticFeedback?.impactOccurred("medium");
};
$("welcome").textContent = `user: ${tg?.initDataUnsafe?.user?.first_name || "invité"}`;
render();

// Navigation
const views = [["home","Accueil",["M5 10l7-6 7 6v11H5z","M2 12l10-9 10 9M9 21v-7h6v7"]],["toolsView","Outils",["M3 8h18v12H3z","M3 8h18v12H3zM9 8V5h6v3M3 13h18M12 11v4"]],["memo","Carnet",icons["Note"]],["game","Jeu",icons["Jeu"]]];
function show(id) {
  views.forEach(([v], i) => { $(v).hidden = v !== id; $("dock").children[i].className = v === id ? "on" : ""; });
  if (id !== "game") stopGame();
  scrollTo(0, 0);
}
views.forEach(([id, label, d]) => {
  const b = document.createElement("button");
  b.innerHTML = svg(d) + label;
  b.onclick = () => show(id); $("dock").append(b);
});
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

// Carnet
let items = load("tnl_items", []), best = load("tnl_best", 0);
function paint() {
  $("sNotes").textContent = items.filter(x => x.kind === "note").length;
  $("sTasks").textContent = items.filter(x => x.kind === "task" && !x.done).length;
  $("sBest").textContent = best;
  $("items").replaceChildren(...items.map((x, i) => {
    const row = document.createElement("div"), text = document.createElement("span");
    row.className = "item" + (x.done ? " done" : ""); text.textContent = x.text; row.append(text);
    const btn = (label, fn) => { const b = document.createElement("button"); b.textContent = label; b.onclick = () => { fn(); save("tnl_items", items); paint(); }; row.append(b); };
    if (x.kind === "task") btn(x.done ? "Reprendre" : "Fait", () => x.done = !x.done);
    btn("Supprimer", () => items.splice(i, 1));
    return row;
  }));
}
$("add").onsubmit = e => {
  e.preventDefault(); const text = $("text").value.trim(); if (!text) return;
  items.unshift({ text, kind: $("kind").value }); $("text").value = ""; save("tnl_items", items); paint();
};

// Analyse express
$("scan").onsubmit = e => {
  e.preventDefault(); const v = $("verdict"); v.hidden = false;
  try { const r = checkLink($("link").value.trim()); v.textContent = r; v.className = r.includes("Aucun signe") ? "box" : "box bad"; }
  catch (_) { v.textContent = "Lien invalide."; v.className = "box bad"; }
};

// Thèmes
const themes = [["#c8a45c","#8fa3a0"],["#b5524a","#c8a45c"],["#8aa0b8","#c8a45c"],["#8c9b6b","#c8b89a"]];
function theme(i) {
  const [a, m] = themes[i] || themes[0];
  document.documentElement.style.setProperty("--amber", a);
  document.documentElement.style.setProperty("--mint", m);
  save("tnl_theme", i);
}
themes.forEach(([a, m], i) => {
  const b = document.createElement("button"); b.style.background = a;
  b.setAttribute("aria-label", "Thème " + (i + 1)); b.onclick = () => theme(i); $("themes").append(b);
});

// Jeu à gestes
tg?.disableVerticalSwipes?.();
const gestures = { tap: "Tape le chat", double: "Double tape", hold: "Maintiens appuyé", swipe: "Caresse (glisse)" };
let score = 0, combo = 0, clock, endAt = 0, want = "tap", start, holdTimer, lastTap = 0;
function next() {
  const a = $("arena"), p = $("prey");
  want = pick(Object.keys(gestures)); lastTap = 0;
  $("order").textContent = gestures[want];
  p.style.left = rnd(Math.max(1, a.clientWidth - 110)) + "px";
  p.style.top = 60 + rnd(Math.max(1, a.clientHeight - 180)) + "px";
  p.classList.remove("in"); void p.offsetWidth; p.classList.add("in");
}
function burst(text, x, y) {
  const s = document.createElement("span"), r = $("arena").getBoundingClientRect();
  s.className = "burst"; s.textContent = text;
  s.style.left = x - r.left - 30 + "px"; s.style.top = y - r.top - 30 + "px";
  $("arena").append(s); setTimeout(() => s.remove(), 700);
}
function done(kind, e) {
  if ($("prey").hidden) return;
  if (kind === want) {
    const gain = 1 + Math.floor(++combo / 5); score += gain; burst("+" + gain, e.clientX, e.clientY);
    tg?.HapticFeedback?.impactOccurred("light"); next();
  } else { combo = 0; burst("Raté", e.clientX, e.clientY); tg?.HapticFeedback?.notificationOccurred("error"); }
  $("pts").textContent = score; $("combo").textContent = "Combo x" + (1 + Math.floor(combo / 5));
}
function stopGame() {
  clearInterval(clock); clearTimeout(holdTimer); start = null;
  $("prey").hidden = true; $("start").hidden = false;
}
$("start").onclick = () => {
  score = combo = 0; endAt = Date.now() + 30000; $("pts").textContent = 0; $("combo").textContent = "Combo x1";
  $("start").hidden = true; $("prey").hidden = false; next();
  clock = setInterval(() => {
    const left = Math.max(0, endAt - Date.now());
    $("secs").textContent = Math.ceil(left / 1000); $("timebar").style.width = left / 300 + "%";
    if (!left) {
      stopGame(); best = Math.max(best, score); save("tnl_best", best); paint();
      $("order").textContent = `${score} points ! Record : ${best}`; $("start").textContent = "Rejouer";
    }
  }, 100);
};
$("prey").onpointerdown = e => {
  e.preventDefault(); $("prey").setPointerCapture(e.pointerId);
  start = { x: e.clientX, y: e.clientY };
  holdTimer = setTimeout(() => { if (start && want === "hold") { start = null; done("hold", e); } }, 550);
};
$("prey").onpointermove = e => {
  if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 45) { clearTimeout(holdTimer); start = null; done("swipe", e); }
};
$("prey").onpointerup = e => {
  if (!start) return;
  clearTimeout(holdTimer); start = null;
  if (want !== "double") return done("tap", e);
  if (Date.now() - lastTap < 450) done("double", e); else lastTap = Date.now();
};
$("prey").onpointercancel = () => { clearTimeout(holdTimer); start = null; };
$("prey").oncontextmenu = e => e.preventDefault();

theme(load("tnl_theme", 0)); paint(); show("home");

// Écran de chargement
["Ouverture du dossier...", "Relevé des empreintes...", "Audition des témoins...", "L'inspecteur est prêt."].forEach((line, i) => setTimeout(() => $("log").textContent += line + "\n", i * 450));
setTimeout(() => $("boot").classList.add("done"), 2300);

// Téléchargement du QR code (avec une marge blanche pour qu'il reste lisible)
$("run").addEventListener("click", () => { $("dl").hidden = !(current[2] === "QR code" && $("out").querySelector("canvas")); });
$("grid").addEventListener("click", () => $("dl").hidden = true);
$("dl").onclick = () => {
  const src = $("out").querySelector("canvas"); if (!src) return;
  const c = document.createElement("canvas"), m = 24;
  c.width = src.width + m * 2; c.height = src.height + m * 2;
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, m, m);
  c.toBlob(async blob => {
    const file = new File([blob], "trustnolink-qr.png", { type: "image/png" });
    try {
      if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] });
    } catch (e) { if (e.name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
};

// Historique des analyses
const analyse = checkLink;
checkLink = s => {
  const r = analyse(s);
  save("tnl_hist", [(r.includes("Aucun signe") ? "ok     " : "alerte ") + s.slice(0, 80), ...load("tnl_hist", [])].slice(0, 15));
  return r;
};
tools.find(t => t[2] === "Vérifier un lien")[5] = s => checkLink(s);

const links = s => s.match(/(https?:\/\/|www\.)[^\s<>"]+/gi) || [];
const reader = document.createElement("input");
reader.type = "file"; reader.accept = "image/*";
reader.onchange = async () => {
  const out = $("out");
  try {
    const img = await createImageBitmap(reader.files[0]), k = Math.min(1, 1200 / Math.max(img.width, img.height));
    const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k;
    const x = c.getContext("2d"); x.drawImage(img, 0, 0, c.width, c.height);
    const code = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    if (!code) out.textContent = "Aucun QR code lisible sur cette image.";
    else { let extra = ""; if (links(code.data).length) extra = "\n\n" + checkLink(links(code.data)[0]); out.textContent = code.data + extra; }
  } catch (_) { out.textContent = "Image illisible."; }
  reader.value = "";
};

function strength(s) {
  const pool = [[/[a-z]/, 26], [/[A-Z]/, 26], [/\d/, 10], [/[^a-zA-Z0-9]/, 32]].reduce((n, [r, v]) => n + (r.test(s) ? v : 0), 0);
  let bits = Math.round(s.length * Math.log2(pool));
  const weak = /^(.)\1+$|password|motdepasse|azerty|qwerty|123456/i.test(s);
  if (weak) bits = Math.min(bits, 20);
  const level = bits < 45 ? "Faible" : bits < 70 ? "Moyen" : "Fort";
  return `${level} (environ ${bits} bits)` + (weak ? "\nMotif très courant." : "") + (s.length < 12 ? "\nVise au moins 12 caractères." : "") + "\n\nEstimation faite sur ton téléphone.";
}

const traps = [["paypal.com","paypa1.com"],["discord.com","dlscord.com"],["google.com","g00gle.com"],["instagram.com","instagram-login.co"],["amazon.fr","arnazon.fr"],["steamcommunity.com","steamcommunlty.com"],["netflix.com","netflix.account-verif.net"]];
let points = 0, played = 0;
function quiz() {
  const [real, fake] = pick(traps), out = $("out");
  const choices = rnd(2) ? [real, fake] : [fake, real];
  out.textContent = `Quelle adresse est fausse ?  ${points}/${played}`;
  choices.forEach(d => {
    const b = document.createElement("button"); b.textContent = d; b.className = "choice";
    b.onclick = () => {
      played++; if (d === fake) points++;
      out.textContent = `${d === fake ? "Bien vu." : "Raté."} La fausse : ${fake}\nScore ${points}/${played}`;
    };
    out.append(b);
  });
}

tools.unshift(
  ["Outils","","Scanner un QR","Depuis une photo","", () => { reader.click(); return "Choisis une image."; }],
  ["Texte","","Liens d'un message","Colle le message entier","Salut, va sur www.exemple.com", s => links(s).map(u => { try { return checkLink(u).split("\n\nAnalyse")[0]; } catch (_) { return "Lien illisible"; } }).join("\n\n") || "Aucun lien trouvé."],
  ["Outils","","Force du mot de passe","Sans rien envoyer","Ton mot de passe", strength],
  ["Jeux","","Quiz anti-arnaque","Trouve la fausse adresse","", () => { setTimeout(() => { $("copy").hidden = true; quiz(); }); return ""; }],
  ["Outils","","Historique","Derniers liens analysés","", () => load("tnl_hist", []).join("\n") || "Aucune analyse pour le moment."]
);
Object.assign(icons, {
  "Scanner un QR": ["M7 7h10v10H7z", "M3 8V4a1 1 0 011-1h4M16 3h4a1 1 0 011 1v4M21 16v4a1 1 0 01-1 1h-4M8 21H4a1 1 0 01-1-1v-4M7 12h10"],
  "Liens d'un message": ["M3 4h18v13H9l-6 4z", "M3 4h18v13H9l-6 4zM10 13l4-5M9 10l-1 1a2 2 0 003 3M15 11l1-1a2 2 0 00-3-3"],
  "Force du mot de passe": ["M3 14a9 9 0 0118 0v4H3z", "M3 18v-4a9 9 0 0118 0v4M12 15l4-5M3 18h18"],
  "Quiz anti-arnaque": ["M12 3C7 3 4 6 4 6v7c0 4 4 7 8 8 4-1 8-4 8-8V6s-3-3-8-3z", "M9.500 9.500a2.500 2.500 0 114 2c-1 .800-1.500 1-1.500 2.500M12 17h.1"],
  "Historique": ["M12 3a9 9 0 100 18 9 9 0 000-18z", "M3 12a9 9 0 109-9 9 9 0 00-7 3.500M5 2v5h5M12 7v5l4 2"]
});
$("grid").addEventListener("click", () => $("field").type = current?.[2] === "Force du mot de passe" ? "password" : "text");
render();

// Telegram bloque les téléchargements : on ouvre le QR dans le navigateur.
// Le texte passe après le # : il n'est pas envoyé au serveur.
$("dl").onclick = () => {
  const canvas = $("out").querySelector("canvas"); if (!canvas) return;
  if (tg?.initData) return tg.openLink(location.origin + location.pathname + "#dl=" + encodeURIComponent($("field").value.trim()));
  const c = document.createElement("canvas"), m = 24;
  c.width = canvas.width + m * 2; c.height = canvas.height + m * 2;
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(canvas, m, m);
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png"); a.download = "trustnolink-qr.png";
  document.body.append(a); a.click(); a.remove();
};
if (location.hash.startsWith("#dl=")) {
  try {
    const text = decodeURIComponent(location.hash.slice(4));
    show("toolsView");
    open(tools.find(t => t[2] === "QR code"));
    $("field").value = text;
    $("run").click();
  } catch (_) {}
}

// Animation des boutons du bas
[...$("dock").children].forEach(b => b.addEventListener("click", () => {
  b.classList.remove("go"); void b.offsetWidth; b.classList.add("go");
  tg?.HapticFeedback?.selectionChanged();
}));

// Glisser à gauche ou à droite pour changer d'onglet
let swipeFrom = null;
addEventListener("touchstart", e => {
  const blocked = e.touches.length > 1 || e.target.closest("#modal, #tabs, #arena, #dock, input, select");
  swipeFrom = blocked ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
addEventListener("touchend", e => {
  if (!swipeFrom) return;
  const dx = e.changedTouches[0].clientX - swipeFrom.x, dy = e.changedTouches[0].clientY - swipeFrom.y;
  swipeFrom = null;
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const now = views.findIndex(([id]) => !$(id).hidden), to = now + (dx < 0 ? 1 : -1);
  if (to < 0 || to >= views.length) return;
  $("dock").children[to].click();
  const view = $(views[to][0]);
  view.classList.remove("from-left", "from-right"); void view.offsetWidth;
  view.classList.add(dx < 0 ? "from-right" : "from-left");
}, { passive: true });
tg?.setHeaderColor?.("#121110"); tg?.setBackgroundColor?.("#121110");

// L'affaire Delorme (fiction)
const intro = "Saint-Aubrac, 14 novembre. Antoine Delorme, 58 ans, horloger et collectionneur, est retrouvé mort dans son bureau. Sa nièce a appelé la police à 23 h 15. Le médecin situe le décès entre 22 h et 23 h.";
const places = {
  "Bureau": ["cups", "Deux tasses de café. L'une porte une trace de rouge à lèvres, l'autre est intacte et sucrée. Delorme ne prenait jamais de sucre."],
  "Cheminée": ["paper", "Un papier à moitié brûlé : « ...expertise lundi. Si les montres sont fausses, je porte plainte. A.D. »"],
  "Registre": ["book", "Douze montres vendues comme anciennes. En marge, de la main de Delorme : « M.V. les a fournies »."],
  "Jardin": ["tracks", "Des traces de pneus fraîches près de la petite porte. La pluie s'est arrêtée à 22 h."]
};
// [question, réponse, indice nécessaire, indice obtenu]
const witnesses = {
  "Hélène Roux, gouvernante": [
    ["Quand êtes-vous partie ?", "À 21 h 30. Monsieur attendait quelqu'un. Il avait sorti le sucrier."],
    ["Qui prend du sucre ?", "Monsieur Vidal. Trois morceaux, toujours.", "cups", "sugar"]],
  "Claire Delorme, nièce": [
    ["Pourquoi êtes-vous venue ?", "Pour lui demander de l'argent. Nous avions pris un café à 19 h, puis je suis revenue à 23 h 15."],
    ["Vous héritez de tout ?", "Oui. Je sais ce que vous pensez. J'étais à la gare jusqu'à 23 h, mon billet le prouve."]],
  "Marc Vidal, associé": [
    ["Où étiez-vous ce soir ?", "Au théâtre municipal. J'ai vu la pièce jusqu'au salut final, vers 23 h.", null, "alibi"],
    ["Parlez-moi des montres.", "Antoine était satisfait de nos affaires. Il n'y a jamais eu de problème.", "book"]],
  "M. Lang, directeur du théâtre": [
    ["La représentation d'hier ?", "Interrompue à 21 h 45 par une panne de courant. Tout le monde est rentré. Il n'y a eu aucun salut.", "alibi", "theatre"]]
};
const proofs = { cups: "Tasse sucrée", paper: "Lettre brûlée", book: "Registre annoté", tracks: "Traces de pneus", sugar: "Vidal prend trois sucres", alibi: "Alibi de Vidal : le théâtre", theatre: "Représentation annulée à 21 h 45" };
let found = new Set(load("tnl_case", []));
function page(title, text, buttons = []) {
  const t = document.createElement("h3"), p = document.createElement("p");
  t.textContent = title; p.textContent = text; $("sheet").replaceChildren(t, p);
  $("choices").replaceChildren(...buttons.map(([label, fn]) => {
    const b = document.createElement("button"); b.textContent = label; b.onclick = fn; return b;
  }));
  $("clues").textContent = `Indices réunis : ${found.size}/${Object.keys(proofs).length}`;
}
function get(id) { if (id) { found.add(id); save("tnl_case", [...found]); } }
function interview(name, reply = "Je vous écoute.") {
  page(name, reply, witnesses[name].filter(q => !q[2] || found.has(q[2])).map(([q, answer, , gain]) => [q, () => { get(gain); interview(name, answer); }]));
}
const sections = {
  "Dossier": () => page("Les faits", intro),
  "Lieux": () => page("Scène de crime", "Choisissez ce que vous examinez.", Object.entries(places).map(([n, [id, text]]) => [n, () => { get(id); page(n, text, [["Autre lieu", sections.Lieux]]); }])),
  "Témoins": () => page("Auditions", "Certaines questions n'apparaissent qu'avec le bon indice.", Object.keys(witnesses).map(n => [n, () => interview(n)])),
  "Preuves": () => page("Pièces à conviction", [...found].map(id => "- " + proofs[id]).join("\n") || "Aucune pièce pour le moment."),
  "Verdict": () => page("Qui est coupable ?", "Il faudra ensuite la preuve qui le confond.", ["Hélène Roux", "Claire Delorme", "Marc Vidal"].map(n => [n, () => proof(n)]))
};
function proof(who) {
  if (!found.size) return page("Verdict", "Vous n'avez aucune preuve.");
  page(who, "Quelle pièce démonte sa version ?", [...found].map(id => [proofs[id], () => {
    const win = who === "Marc Vidal" && id === "theatre";
    page(win ? "Affaire résolue" : "Accusation rejetée", win
      ? "Vidal a menti sur sa soirée. Confronté au témoignage du directeur, il avoue : Delorme avait découvert les fausses montres et allait porter plainte."
      : "Cette pièce ne suffit pas. Le juge refuse le mandat.", [["Recommencer l'enquête", () => { found.clear(); save("tnl_case", []); sections.Dossier(); }]]);
  }]));
}
$("caseTabs").replaceChildren(...Object.entries(sections).map(([n, fn]) => { const b = document.createElement("button"); b.textContent = n; b.onclick = fn; return b; }));
sections.Dossier();
views.push(["case", "Enquête"]);
const tab = document.createElement("button");
tab.onclick = () => show("case");
$("dock").append(tab);

// Icônes "détective" : [aplat, traits]
const lens = "M10 3a7 7 0 100 14 7 7 0 000-14z", handle = "M15 15l6 6";
Object.assign(icons, {
  "Vérifier un lien": [lens, lens + handle + "M7 10l2 2 4-4"],
  "Scanner un QR": [lens, lens + handle + "M7 7h2v2H7zM11 7h2v2h-2zM7 11h2v2H7zM12 12h1"],
  "Liens d'un message": ["M3 6h18v13H3z", "M3 6h18v13H3zM3 6l9 7 9-7"],
  "Force du mot de passe": ["M8 3a5 5 0 100 10A5 5 0 008 3z", "M8 3a5 5 0 100 10A5 5 0 008 3zM11.500 11.500L21 21M16 16l3-3M19 19l2-2M7 7h.1"],
  "Mot de passe": ["M5 10h14v11H5z", "M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 14a1.500 1.500 0 100 .1M12 15v3"],
  "Historique": ["M3 6h7l2 3h9v11H3z", "M3 20V6h7l2 3h9v11H3zM12 12v3l2 1"],
  "Quiz anti-arnaque": ["M3 9c5 2 13 2 18 0-1 8-6 9-9 4-3 5-8 4-9-4z", "M3 9c5 2 13 2 18 0-1 8-6 9-9 4-3 5-8 4-9-4zM6.500 12.500h2M15.500 12.500h2"],
  "Calculatrice": ["M7 5h10v4H7z", "M5 2h14v20H5zM8 13h2M14 13h2M8 17h2M14 17h2"],
  "Minuteur": ["M6 3h12c0 6-6 6-6 9 0-3-6-3-6-9zM6 21h12c0-6-6-6-6-9 0 3-6 3-6 9z", "M5 3h14M5 21h14M6 3c0 6 6 6 6 9s-6 3-6 9M18 3c0 6-6 6-6 9s6 3 6 9"],
  "QR code": ["M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z", "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4h-7z"],
  "Note": ["M5 3h14v18H5z", "M5 3h14v18H5zM3 7h4M3 12h4M3 17h4M10 8h6M10 12h6"],
  "Analyse": ["M12 3a9 9 0 100 18 9 9 0 000-18z", "M7 12a5 5 0 0110 0v3M10 18v-6a2 2 0 014 0c0 4 1 5 1 6M12 12v4M12 3a9 9 0 109 9"]
});
const hat = ["M7 15l1-8c1-3 3 0 4-1s3-2 4 1l1 8z", "M2 16c6 4 14 4 20 0M7 15l1-8c1-3 3 0 4-1s3-2 4 1l1 8M7 12h10"];
const paw = ["M12 12c-4 0-7 7-3 8 2 0 2-1 3-1s1 1 3 1c4-1 1-8-3-8z", "M12 12c-4 0-7 7-3 8 2 0 2-1 3-1s1 1 3 1c4-1 1-8-3-8zM5 10h.1M8.500 6h.1M15.500 6h.1M19 10h.1"];
const dockIcons = [
  ["M5 3h14v18H5z", "M5 21V3h14v18M3 21h18M15 12h.1M8 7h8v2H8z"],
  ["M3 8h18v12H3z", "M3 8h18v12H3zM9 8V5h6v3M3 13h7M14 13h7M10 11h4v4h-4z"],
  icons["Note"], paw, hat
];
[...$("dock").children].forEach((b, i) => b.innerHTML = svg(dockIcons[i]) + views[i][1]);
render();

// Le grand tableau : dossiers de cybersécurité ouverts un par un
const cases = [
  ["Hameçonnage", "Un message presse d'agir : colis, banque, compte bloqué.", "Ne clique pas. Va toi-même sur le site officiel."],
  ["Faux domaines", "paypa1.com ou dlscord.com imitent un vrai nom à une lettre près.", "Lis l'adresse lettre par lettre."],
  ["Mots de passe", "Un mot de passe réutilisé ouvre tous tes comptes après une seule fuite.", "Un mot de passe différent partout, avec un gestionnaire."],
  ["Double authentification", "Le mot de passe seul peut être volé.", "Active un code par application. Ne le donne jamais à personne."],
  ["QR codes piégés", "Un autocollant peut recouvrir le vrai QR code d'une borne.", "Vérifie l'adresse affichée avant d'ouvrir."],
  ["Liens raccourcis", "bit.ly et autres cachent la destination.", "Fais-les analyser par le bot avant de cliquer."],
  ["Fichiers suspects", "Un .apk ou .exe reçu par message peut prendre le contrôle de l'appareil.", "N'installe que depuis les boutiques officielles."],
  ["Mises à jour", "Les failles connues sont exploitées sur les appareils en retard.", "Installe les mises à jour sans attendre."]
];
let opened = load("tnl_files", 0);
$("detective").innerHTML = `<svg viewBox="0 0 120 200" stroke="#14100b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M42 160v32h-10M74 160v32h12" fill="none" stroke="#2b251d" stroke-width="12"/>
  <path d="M36 82Q60 70 84 82l12 84H24z" fill="#8a7350"/>
  <path d="M48 78l12 26 12-26z" fill="#e8e0d0"/><path d="M57 86h6l4 30-7 8-7-8z" fill="#7d2b24"/>
  <path d="M48 78l-6 34 18-8M72 78l6 34-18-8M60 104v62M31 130h58" fill="none"/>
  <path d="M38 90L22 132l14 8" fill="none" stroke="#7a6444" stroke-width="13"/>
  <g class="arm"><path d="M82 90l26-18" fill="none" stroke="#7a6444" stroke-width="13"/><circle cx="111" cy="69" r="7" fill="#c8975f"/></g>
  <g class="skull"><clipPath id="det"><circle cx="60" cy="52" r="29"/></clipPath>
  <image href="cat.jpg" x="16.9" y="14.5" width="91.4" height="121.9" clip-path="url(#det)"/><circle cx="60" cy="52" r="29" fill="none"/>
  <path d="M38 31l5-24q17-9 34 0l5 24z" fill="#4a3d2a"/><path d="M22 33q38-12 76 0-38 9-76 0z" fill="#4a3d2a"/><path d="M41 24h38" stroke="#14100b" stroke-width="6"/></g></svg>`;
function fiche(i) {
  const t = document.createElement("h3"), a = document.createElement("p"), b = document.createElement("p");
  t.textContent = i < 0 ? "Aucun dossier ouvert" : `Dossier ${i + 1} : ${cases[i][0]}`;
  a.textContent = i < 0 ? "Touche le premier dossier du tableau." : cases[i][1];
  b.textContent = i < 0 ? "" : "Le réflexe : " + cases[i][2]; b.className = "reflex";
  $("fiche").replaceChildren(t, a, b);
  $("fiche").classList.remove("unfold"); void $("fiche").offsetWidth; $("fiche").classList.add("unfold");
}
function pinboard() {
  $("files").replaceChildren(...cases.map(([name], i) => {
    const b = document.createElement("button");
    b.className = "file" + (i < opened ? " read" : i > opened ? " locked" : ""); b.disabled = i > opened;
    b.textContent = i > opened ? "Scellé" : name;
    b.onclick = () => {
      if (i === opened) { opened++; save("tnl_files", opened); }
      const d = $("detective"); d.classList.remove("reach"); void d.offsetWidth; d.classList.add("reach");
      pinboard(); setTimeout(() => fiche(i), 350);
    };
    return b;
  }));
}
pinboard(); fiche(opened - 1);

// Animations des dossiers et de l'enquête
function effect(cls, html, time) {
  const el = document.createElement("div");
  el.className = cls; el.innerHTML = html; document.body.append(el);
  setTimeout(() => el.remove(), time);
  return el;
}
const openFolder = () => effect("opening", '<div class="dossier"><i class="back"></i><i class="paper"></i><i class="paper two"></i><i class="cover">Dossier</i></div>', 900);
const stampIt = text => { effect("stampfx", "<b></b>", 1300).firstChild.textContent = text; tg?.HapticFeedback?.impactOccurred("heavy"); };
$("files").addEventListener("click", e => { if (e.target.closest(".file:not(:disabled)")) openFolder(); }, true);
$("caseTabs").addEventListener("click", openFolder);
let typing;
const plainPage = page;
page = (title, text, buttons) => {
  plainPage(title, text, buttons);
  const sheet = $("sheet"), p = sheet.querySelector("p");
  sheet.classList.remove("slide"); void sheet.offsetWidth; sheet.classList.add("slide");
  clearInterval(typing);
  let i = 0; p.textContent = "";
  typing = setInterval(() => {
    i += 2; p.textContent = text.slice(0, i);
    if (i >= text.length) clearInterval(typing);
  }, 16);
  sheet.onclick = () => { clearInterval(typing); p.textContent = text; };
  [...$("choices").children].forEach((b, k) => b.style.animationDelay = k * 90 + "ms");
  if (title === "Affaire résolue") stampIt("Affaire classée");
  if (title === "Accusation rejetée") stampIt("Rejeté");
};
const plainGet = get;
get = id => { const fresh = id && !found.has(id); plainGet(id); if (fresh) stampIt("Pièce ajoutée"); };

// Refermer les dossiers (fiches du tableau et feuille d'enquête)
function closer(target, extra) {
  const b = document.createElement("button");
  b.className = "shut"; b.textContent = "Refermer le dossier";
  b.onclick = () => {
    clearInterval(typing);
    effect("opening closing", '<div class="dossier"><i class="back"></i><i class="paper"></i><i class="cover">Dossier</i></div>', 900);
    target.classList.add("fold");
    setTimeout(() => { target.classList.remove("fold"); target.hidden = true; extra?.(); }, 400);
  };
  return b;
}
const plainFiche = fiche;
fiche = i => {
  $("fiche").hidden = i < 0 && opened > 0;
  plainFiche(i);
  if (i >= 0) $("fiche").append(closer($("fiche")));
};
$("fiche").replaceChildren();
fiche(-1);
const typedPage = page;
page = (title, text, buttons) => {
  $("sheet").hidden = $("choices").hidden = false;
  typedPage(title, text, buttons);
  $("sheet").append(closer($("sheet"), () => $("choices").hidden = true));
};
sections.Dossier();
