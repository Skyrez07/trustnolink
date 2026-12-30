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

// [catégorie, icône, nom, description, exemple de saisie ("" = aucune), action]
const tools = [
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
  $("grid").replaceChildren(...tools.filter(t => (cat === "Tout" || t[0] === cat) && (t[2] + t[3]).toLowerCase().includes(q)).map((t, i) => {
    const b = document.createElement("button");
    b.className = "card"; b.style.animationDelay = i * 35 + "ms";
    b.innerHTML = "<i></i><span><b></b><small></small></span>";
    ["i","b","small"].forEach((s, k) => b.querySelector(s).textContent = t[k + 1]);
    b.onclick = () => open(t);
    return b;
  }));
}
function open(t) {
  current = t;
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
["Tout","Outils","Jeux","Création","Texte","Chat"].forEach(c => {
  const b = document.createElement("button"); b.textContent = c; b.className = c === cat ? "on" : "";
  b.onclick = () => { cat = c; [...$("tabs").children].forEach(x => x.className = x === b ? "on" : ""); render(); };
  $("tabs").append(b);
});
$("welcome").textContent = `Bienvenue ${tg?.initDataUnsafe?.user?.first_name || ""}. Tes outils, au même endroit.`;
render();
