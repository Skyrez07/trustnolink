const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); try { tg.setHeaderColor("#0c0a09"); tg.setBackgroundColor("#0c0a09"); } catch (_) {} }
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
 "Vérifier un lien":"M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5",
 "Calculatrice":"M6 3h12v18H6zM9 7h6M9 12h.1M12 12h.1M15 12h.1M9 16h.1M12 16h.1M15 16h.1",
 "Mot de passe":"M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3M12 14v3",
 "QR code":"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM19 14h1",
 "Dé":"M5 5h14v14H5zM9 9h.1M12 12h.1M15 15h.1",
 "Pile ou face":"M12 3a9 9 0 100 18 9 9 0 000-18zM12 7a5 5 0 100 10 5 5 0 000-10z",
 "Faire un choix":"M4 7h4l8 10h4M4 17h4l8-10h4M18 5l2 2-2 2M18 15l2 2-2 2",
 "Pseudos":"M12 4a4 4 0 100 8 4 4 0 000-8zM5 21c0-8 14-8 14 0",
 "Couleur":"M12 3s-7 7-7 11a7 7 0 0014 0c0-4-7-11-7-11z",
 "UUID":"M9 3L7 21M17 3l-2 18M4 8h17M3 16h17",
 "Analyse":"M4 20V4M4 20h16M8 17v-5M13 17V7M18 17v-8",
 "Encoder Base64":"M8 6l-6 6 6 6M16 6l6 6-6 6",
 "Décoder Base64":"M9 4H6v16h3M15 4h3v16h-3M9 12h6",
 "Encoder URL":"M10 14l4-4M8 11l-3 3a3.5 3.5 0 005 5l3-3M11 8l3-3a3.5 3.5 0 015 5l-3 3",
 "Décoder URL":"M5 12a7 7 0 107-7H6M9 2L6 5l3 3",
 "Minuteur":"M12 6a8 8 0 100 16 8 8 0 000-16zM12 10v4l3 2M9 2h6",
 "Note":"M5 3h10l4 4v14H5zM8 11h8M8 15h6",
 "Tâche":"M4 4h16v16H4zM8 12l3 3 5-6",
 "Rappel":"M6 17v-6a6 6 0 0112 0v6l2 2H4zM10 22h4",
 "Favoris":"M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.500-2.900-5.5 2.9 1-6.2L3 9.6l6.200-.9z",
 "Statistiques":"M12 3v9h9a9 9 0 11-9-9z",
 "Quiz":"M9 9a3 3 0 115 2c-2 1-2 2-2 3M12 18h.1"
};
icons["Mes notes"] = icons["Note"]; icons["Mes tâches"] = icons["Tâche"];
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[n]}"/></svg>`;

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
$("mascot").onclick = () => {
  const r = document.querySelector(".ring"); r.classList.remove("pop"); void r.offsetWidth; r.classList.add("pop");
  $("quote").textContent = pick(["Miaou. Ce lien est louche.", "Vérifie avant de cliquer.", "Pas de croquettes, pas de clic.", "Je surveille."]);
  tg?.HapticFeedback?.impactOccurred("medium");
};
$("welcome").textContent = `Bienvenue ${tg?.initDataUnsafe?.user?.first_name || ""}. Tes outils, au même endroit.`;
render();

// Navigation
const views = [["home","Accueil","M3 11l9-8 9 8v10h-6v-6H9v6H3z"],["toolsView","Outils","M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"],["memo","Carnet",icons["Note"]],["game","Jeu",icons["Dé"]]];
function show(id) {
  views.forEach(([v], i) => { $(v).hidden = v !== id; $("dock").children[i].className = v === id ? "on" : ""; });
  if (id !== "game") stopGame();
  scrollTo(0, 0);
}
views.forEach(([id, label, d]) => {
  const b = document.createElement("button");
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="${d}"/></svg>${label}`;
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
const themes = [["#f5b45b","#9fd8bd"],["#b79cff","#ff9bd0"],["#6fd3ff","#7dffb2"],["#ff8a70","#ffd36e"]];
function theme(i) {
  const [a, m] = themes[i] || themes[0];
  document.documentElement.style.setProperty("--amber", a);
  document.documentElement.style.setProperty("--mint", m);
  save("tnl_theme", i);
}
themes.forEach(([a, m], i) => {
  const b = document.createElement("button"); b.style.background = `linear-gradient(135deg,${a},${m})`;
  b.setAttribute("aria-label", "Thème " + (i + 1)); b.onclick = () => theme(i); $("themes").append(b);
});

// Jeu
let score = 0, clock, left = 0;
function move() {
  const a = $("arena"), p = $("prey");
  p.style.left = rnd(Math.max(1, a.clientWidth - 82)) + "px"; p.style.top = rnd(Math.max(1, a.clientHeight - 82)) + "px";
}
function stopGame() { clearInterval(clock); $("prey").hidden = true; $("start").hidden = false; }
$("start").onclick = () => {
  score = 0; left = 20; $("start").hidden = true; $("prey").hidden = false; move();
  $("score").textContent = "Score 0 - 20 s";
  clock = setInterval(() => {
    left--; move(); $("score").textContent = `Score ${score} - ${left} s`;
    if (!left) { stopGame(); best = Math.max(best, score); save("tnl_best", best); paint(); $("score").textContent = `Terminé : ${score} points. Record : ${best}`; $("start").textContent = "Rejouer"; }
  }, 1000);
};
$("prey").onpointerdown = () => { score++; move(); $("score").textContent = `Score ${score} - ${left} s`; tg?.HapticFeedback?.impactOccurred("light"); };

theme(load("tnl_theme", 0)); paint(); show("home");
