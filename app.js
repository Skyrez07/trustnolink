const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor?.("#0f1012"); tg.setBackgroundColor?.("#0f1012"); }
const main = document.querySelector("main"), nav = document.querySelector("nav");
const load = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (_) { return []; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const title = t => el("h2", { textContent: t });
const button = (text, onclick, className = "") => el("button", { textContent: text, onclick, className, type: "button" });
const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;

function check(s) {
  let u;
  try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : "https://" + s); } catch (_) { return { bad: true, text: "Lien invalide." }; }
  const a = [], h = u.hostname;
  if (!["http:", "https:"].includes(u.protocol)) a.push("ce n'est pas un lien web");
  if (u.protocol === "http:") a.push("connexion non chiffrée");
  if (u.username || u.password) a.push("un @ masque la vraie destination");
  if (/^[\d.]+$|^\[/.test(h)) a.push("adresse IP au lieu d'un nom");
  if (h.includes("xn--")) a.push("caractères imitant un autre site");
  if (/^(bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly)$/.test(h)) a.push("lien raccourci, destination cachée");
  if (h.split(".").length > 4) a.push("beaucoup de sous-domaines");
  save("tnl_hist", [`${a.length ? "alerte" : "ok    "}  ${s.slice(0, 80)}`, ...load("tnl_hist")].slice(0, 10));
  return { bad: a.length > 0, text: `domaine  ${h}\n` + (a.length ? a.map(x => "- " + x).join("\n") : "aucun signe évident (pas une garantie)") };
}

// Un champ, un bouton, un résultat
function tool(placeholder, label, run) {
  const input = el("input", { placeholder }), out = el("pre");
  const form = el("form", {}, el("div", { className: "bar" }, input, el("button", { className: "main", textContent: label })), out);
  form.onsubmit = e => {
    e.preventDefault(); out.className = "";
    if (!input.value.trim()) return;
    try { run(input.value.trim(), out); } catch (_) { out.textContent = "Saisie invalide."; }
  };
  return form;
}
const show = (out, r) => { out.textContent = r.text; out.className = r.bad ? "bad" : "ok"; };

function scanner() {
  const out = el("pre"), file = el("input", { type: "file", accept: "image/*", hidden: true });
  file.onchange = async () => {
    try {
      const img = await createImageBitmap(file.files[0]), k = Math.min(1, 1200 / Math.max(img.width, img.height));
      const c = el("canvas", { width: img.width * k, height: img.height * k }), x = c.getContext("2d");
      x.drawImage(img, 0, 0, c.width, c.height);
      const code = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
      if (!code) out.textContent = "Aucun QR code lisible.";
      else if (/^(https?:|www\.)/i.test(code.data)) { const r = check(code.data); show(out, { bad: r.bad, text: code.data + "\n" + r.text }); }
      else out.textContent = code.data;
    } catch (_) { out.textContent = "Image illisible."; }
    file.value = "";
  };
  const history = el("pre", { textContent: load("tnl_hist").join("\n") });
  main.append(
    title("Vérifier un lien"), tool("https://", "Analyser", (v, o) => { show(o, check(v)); history.textContent = load("tnl_hist").join("\n"); }),
    title("QR code reçu"), button("Choisir une photo", () => file.click()), file, out,
    title("Historique"), history);
}

// Seuls les 5 premiers caractères de l'empreinte SHA-1 sont envoyés
async function leaked(password, out) {
  out.textContent = "Vérification...";
  try {
    const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(password)))].map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    const r = await fetch("https://api.pwnedpasswords.com/range/" + hash.slice(0, 5));
    if (!r.ok) throw 0;
    const line = (await r.text()).split("\n").find(l => l.startsWith(hash.slice(5)));
    const count = line ? Number(line.split(":")[1]) : 0;
    show(out, { bad: count > 0, text: count ? `Trouvé ${count} fois dans des fuites. Change-le.` : "Absent des fuites connues (pas une garantie)." });
  } catch (_) { out.textContent = "Vérification impossible."; }
}
function cleanLink(v, out) {
  const u = new URL(v);
  [...u.searchParams.keys()].filter(k => /^(utm_|fbclid|gclid|igshid|igsh|mc_|si$)/i.test(k)).forEach(k => u.searchParams.delete(k));
  out.textContent = u.href;
}
function tools() {
  const leak = tool("Mot de passe à tester", "Vérifier", leaked);
  leak.querySelector("input").type = "password";
  const qr = el("div", { className: "qr" }), pass = el("pre");
  let text = "";
  const download = button("Télécharger le PNG", () => {
    const c = qr.querySelector("canvas"); if (!c) return;
    if (tg?.initData) return tg.openLink(location.origin + location.pathname + "#dl=" + encodeURIComponent(text));
    const big = el("canvas", { width: c.width + 48, height: c.height + 48 }), x = big.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, big.width, big.height); x.drawImage(c, 24, 24);
    const a = el("a", { href: big.toDataURL(), download: "trustnolink-qr.png" });
    document.body.append(a); a.click(); a.remove();
  });
  download.hidden = true;
  const form = tool("Texte ou lien", "Créer", v => { text = v; qr.textContent = ""; new QRCode(qr, { text: v, width: 200, height: 200 }); download.hidden = false; });
  main.append(title("Mot de passe compromis ?"), leak, title("Retirer les traceurs d'un lien"), tool("https://", "Nettoyer", cleanLink),
    title("Créer un QR code"), form, qr, download,
    title("Générer un mot de passe"),
    button("Nouveau", () => pass.textContent = Array.from({ length: 20 }, () => "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*"[rnd(64)]).join("")), pass,
    button("Enregistrer dans le coffre", () => { if (pass.textContent) { draft = pass.textContent; open("Coffre"); } }),
    title("Encoder en Base64"), tool("Texte", "Encoder", (v, o) => o.textContent = btoa(String.fromCharCode(...new TextEncoder().encode(v)))),
    title("Décoder du Base64"), tool("Qm9uam91cg==", "Décoder", (v, o) => o.textContent = new TextDecoder().decode(Uint8Array.from(atob(v), c => c.charCodeAt(0)))));
  if (location.hash.startsWith("#dl=")) {
    try { form.querySelector("input").value = decodeURIComponent(location.hash.slice(4)); form.requestSubmit(); } catch (_) {}
  }
}

function notes() {
  let items = load("tnl_items");
  const input = el("input", { placeholder: "Nouvelle note ou tâche" }), list = el("div", { className: "list" });
  const paint = () => {
    save("tnl_items", items);
    list.replaceChildren(...items.map((item, i) => el("div", { className: "row" + (item.done ? " done" : "") },
      el("span", { textContent: item.text, onclick: () => { item.done = !item.done; paint(); } }),
      button("Retirer", () => { items.splice(i, 1); paint(); }))));
  };
  const form = el("form", { className: "bar" }, input, el("button", { className: "main", textContent: "Ajouter" }));
  form.onsubmit = e => { e.preventDefault(); if (input.value.trim()) { items.unshift({ text: input.value.trim() }); input.value = ""; paint(); } };
  main.append(title("Carnet (sur cet appareil)"), form, title("Touche un texte pour le cocher"), list);
  paint();
}

function guide() {
  const sheets = [["Hameçonnage", "Un message qui presse d'agir est suspect. Va toi-même sur le site officiel."],
    ["Faux domaines", "Lis l'adresse lettre par lettre : paypa1.com n'est pas paypal.com."],
    ["Mots de passe", "Un mot de passe différent par compte, avec un gestionnaire."],
    ["Double authentification", "Active-la et ne communique jamais le code reçu."],
    ["Fichiers reçus", "N'installe pas un .apk ou un .exe envoyé par message."]];
  main.append(title("Les réflexes"), el("div", { className: "list" }, ...sheets.map(([t, p]) => el("details", {}, el("summary", { textContent: t }), el("p", { textContent: p })))));
}

// Coffre chiffré (AES-GCM, clé dérivée du code maître)
let vaultKey = null, vaultSalt = null, draft = "";
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a)));
async function derive(master, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(master), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function store(entries) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, vaultKey, new TextEncoder().encode(JSON.stringify(entries)));
  localStorage.setItem("tnl_vault", JSON.stringify({ salt: b64(vaultSalt), iv: b64(iv), data: b64(data) }));
}
async function entries() {
  const v = JSON.parse(localStorage.getItem("tnl_vault"));
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(v.iv) }, vaultKey, bytes(v.data))));
}
// Code 2FA (TOTP, 30 secondes)
async function totp(secret) {
  const clean = secret.toUpperCase().replace(/[\s=-]/g, "");
  if (!/^[A-Z2-7]{16,}$/.test(clean)) throw 0;
  const bits = [...clean].map(c => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  const raw = new Uint8Array(bits.match(/.{8}/g).map(b => parseInt(b, 2)));
  const counter = new DataView(new ArrayBuffer(8)); counter.setUint32(4, Math.floor(Date.now() / 30000));
  const key = await crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const h = new DataView(await crypto.subtle.sign("HMAC", key, counter.buffer)), o = h.getUint8(19) & 15;
  return String((h.getUint32(o) & 0x7fffffff) % 1000000).padStart(6, "0");
}
// Sauvegarde : le texte copié reste chiffré
function backup() {
  const area = el("textarea", { rows: 3, placeholder: "Colle ici une sauvegarde pour la restaurer" }), info = el("small");
  const copy = button("Copier la sauvegarde", () => {
    const saved = localStorage.getItem("tnl_vault"); if (!saved) return info.textContent = "Aucun coffre à sauvegarder.";
    area.value = saved; area.select();
    navigator.clipboard.writeText(saved).then(() => info.textContent = "Copiée. Garde-la en lieu sûr.", () => info.textContent = "Copie le texte à la main.");
  });
  const restore = button("Restaurer", () => {
    try {
      const v = JSON.parse(area.value);
      if (![v.salt, v.iv, v.data].every(x => typeof x === "string" && atob(x))) throw 0;
      if (localStorage.getItem("tnl_vault") && restore.textContent === "Restaurer") return restore.textContent = "Remplacer le coffre actuel ?";
      localStorage.setItem("tnl_vault", JSON.stringify(v)); vaultKey = null; open("Coffre");
    } catch (_) { info.textContent = "Sauvegarde invalide."; }
  });
  return el("div", {}, title("Sauvegarde"), area, el("div", { className: "bar" }, copy, restore), info);
}
function vault() {
  const box = el("div");
  main.append(title("Coffre (sur cet appareil)"), box);
  const locked = () => {
    const saved = localStorage.getItem("tnl_vault");
    const master = el("input", { type: "password", placeholder: saved ? "Code maître" : "Crée un code maître (8 caractères min.)" });
    const error = el("small");
    const form = el("form", {}, el("div", { className: "bar" }, master, el("button", { className: "main", textContent: saved ? "Ouvrir" : "Créer" })), error,
      el("small", { textContent: "Code oublié = mots de passe perdus. Personne ne peut le récupérer." }));
    form.onsubmit = async e => {
      e.preventDefault();
      if (!saved && master.value.length < 8) return error.textContent = "8 caractères minimum.";
      try {
        vaultSalt = saved ? bytes(JSON.parse(saved).salt) : crypto.getRandomValues(new Uint8Array(16));
        vaultKey = await derive(master.value, vaultSalt);
        if (saved) await entries(); else await store([]);
        unlocked();
      } catch (_) { vaultKey = null; error.textContent = saved ? "Code incorrect." : "Impossible d'enregistrer sur cet appareil."; }
    };
    box.replaceChildren(form, backup());
  };
  const unlocked = async () => {
    let all = await entries();
    const site = el("input", { placeholder: "Site ou application" }), pass = el("input", { placeholder: "Mot de passe", value: draft });
    const otp = el("input", { placeholder: "Clé 2FA (facultatif)" });
    const list = el("div", { className: "list" });
    draft = "";
    const paint = () => list.replaceChildren(...all.map((item, i) => {
      const secret = el("span", { textContent: item.site });
      const reveal = button("Voir", () => { const hidden = secret.textContent === item.site; secret.textContent = hidden ? item.pass : item.site; reveal.textContent = hidden ? "Cacher" : "Voir"; });
      const copy = button("Copier", () => navigator.clipboard.writeText(item.pass).then(() => copy.textContent = "Copié", () => copy.textContent = "Échec"));
      const remove = button("Retirer", async () => {
        if (remove.textContent !== "Sûr ?") return remove.textContent = "Sûr ?";
        all.splice(i, 1); await store(all); paint();
      });
      const actions = el("div", { className: "bar" }, reveal, copy, remove);
      if (item.otp) {
        const code = button("2FA", async () => { code.textContent = `${await totp(item.otp)} (${30 - Math.floor(Date.now() / 1000) % 30}s)`; });
        actions.prepend(code);
      }
      return el("div", { className: "row" }, secret, actions);
    }));
    const form = el("form", {}, el("div", { className: "bar" }, site), el("div", { className: "bar" }, pass, el("button", { className: "main", textContent: "Enregistrer" })), el("div", { className: "bar" }, otp));
    const error = el("small"); form.append(error);
    form.onsubmit = async e => {
      e.preventDefault(); if (!site.value.trim() || !pass.value) return;
      if (otp.value.trim()) { try { await totp(otp.value); } catch (_) { return error.textContent = "Clé 2FA invalide."; } }
      error.textContent = "";
      all.unshift({ site: site.value.trim(), pass: pass.value, otp: otp.value.trim() }); otp.value = "";
      await store(all); site.value = pass.value = ""; paint();
    };
    const next = tool("Nouveau code maître", "Changer", async (v, o) => {
      if (v.length < 8) return o.textContent = "8 caractères minimum.";
      const oldKey = vaultKey, oldSalt = vaultSalt;
      try {
        vaultSalt = crypto.getRandomValues(new Uint8Array(16)); vaultKey = await derive(v, vaultSalt); await store(all);
        o.textContent = "Code changé. Refais une sauvegarde."; next.querySelector("input").value = "";
      } catch (_) { vaultKey = oldKey; vaultSalt = oldSalt; o.textContent = "Échec, ancien code conservé."; }
    });
    next.querySelector("input").type = "password";
    box.replaceChildren(form, title("Enregistrés"), list, el("div", { className: "bar" }, button("Verrouiller", () => { vaultKey = null; locked(); })), title("Changer le code maître"), next, backup());
    paint();
  };
  vaultKey ? unlocked() : locked();
}
document.addEventListener("visibilitychange", () => { if (document.hidden && vaultKey) { vaultKey = null; open("Coffre"); } });

const pages = { Scanner: scanner, Coffre: vault, Outils: tools, Carnet: notes, Guide: guide };
function open(name) {
  main.replaceChildren(); pages[name]();
  [...nav.children].forEach(b => b.className = b.textContent === name ? "on" : "");
  main.style.animation = "none"; void main.offsetWidth; main.style.animation = "";
}
nav.append(...Object.keys(pages).map(n => button(n, () => open(n))));
open(location.hash.startsWith("#dl=") ? "Outils" : "Scanner");

// Signalement : la mini app prépare la commande, l'utilisateur l'envoie au bot
function toBot(text) {
  const url = "https://t.me/TrustNoLinkBot?text=" + encodeURIComponent(text);
  if (tg?.initData) { tg.openTelegramLink(url); tg.close(); }
  else location.href = url;
}
const RANK_URL = "https://znu9ql9znn.apps.bot-hosting.cloud";
// Image générée par le bot, rechargée toutes les 20 secondes
function ranking() {
  const img = el("img", { alt: "Classement des signalements", className: "board" });
  const info = el("small"), refresh = () => img.src = RANK_URL + "/classement.svg?t=" + Date.now();
  img.onload = () => { img.hidden = false; info.textContent = "Mis à jour automatiquement."; };
  img.onerror = () => { img.hidden = true; info.textContent = "Classement indisponible pour le moment."; };
  refresh();
  const timer = setInterval(() => img.isConnected ? refresh() : clearInterval(timer), 20000);
  return el("div", {}, img, info);
}
const plainScanner = pages.Scanner;
pages.Scanner = () => {
  plainScanner();
  main.append(title("Signaler un piège"),
    tool("https://lien-suspect", "Signaler", (v, o) => {
      if (!/^(https?:\/\/)?[^\s\/]+\.[^\s]+$/i.test(v)) return o.textContent = "Lien invalide.";
      toBot("/signaler " + v);
    }),
    el("small", { textContent: "La commande s'écrit dans le chat : appuie sur envoyer." }),
    title("Classement"), ranking());
};
open(location.hash.startsWith("#dl=") ? "Outils" : "Scanner");

// Panel admin : le serveur vérifie la signature Telegram à chaque demande
async function admin(action, id) {
  const r = await fetch(RANK_URL + "/admin", { method: "POST", body: JSON.stringify({ initData: tg?.initData, action, id }) });
  const data = await r.json();
  if (!r.ok || data.error) throw new Error(data.error);
  return data;
}
function adminPage() {
  const state = el("pre"), list = el("div", { className: "list" });
  const act = async (action, id) => {
    try {
      const d = await admin(action, id);
      state.className = d.discord ? "ok" : "bad";
      state.textContent = `Bot Discord : ${d.discord ? "en ligne" : "arrêté"}${d.wanted === d.discord ? "" : " (changement en cours)"}`;
      list.replaceChildren(...d.reports.map(x => {
        const remove = button("Supprimer", () => remove.textContent === "Sûr ?" ? act("delete", x.id) : remove.textContent = "Sûr ?");
        return el("div", { className: "row" },
          el("span", {}, x.link.replaceAll(".", "[.]"), el("small", { textContent: `${x.name}, ${x.status}` })),
          el("div", { className: "bar" }, button("Valider", () => act("valide", x.id)), button("Refuser", () => act("refuse", x.id)), remove));
      }));
    } catch (e) { state.className = "bad"; state.textContent = e.message || "Serveur injoignable."; }
  };
  const order = action => async () => { await act(action); setTimeout(() => act("status"), 5000); };
  main.append(title("Bot Discord"), state,
    el("div", { className: "bar" }, button("Lancer", order("start"), "main"), button("Redémarrer", order("restart")), button("Stop", order("stop"))),
    title("Maintenance"), el("div", { className: "bar" }, button("Sauvegarder", order("backup")), button("Actualiser", () => act("status"))),
    title("Signalements"), list);
  act("status");
}
// L'onglet n'apparaît que si le serveur reconnaît le propriétaire
if (tg?.initData) admin("status").then(() => {
  pages.Admin = adminPage;
  nav.append(button("Admin", () => open("Admin")));
}).catch(() => {});

// Écran de chargement terminal
const boot = el("pre", { id: "boot" }), line = el("span");
boot.append(line, el("i", { className: "cursor" }));
document.body.append(boot);
const script = "$ ./trustnolink\n[ok] chargement des outils\n[ok] coffre verrouillé\n[ok] le chat surveille les liens\n> Trust No Link. Trust The Cat.";
let typed = 0;
const typing = setInterval(() => {
  line.textContent = script.slice(0, typed += 2);
  if (typed >= script.length) { clearInterval(typing); setTimeout(() => boot.classList.add("done"), 600); }
}, 22);
boot.onclick = () => { clearInterval(typing); boot.classList.add("done"); };
// Curseur clignotant après la phrase
document.querySelector("header small").append(el("i", { className: "cursor" }));

// Panel admin : trois parties séparées
let adminTab = "discord";
adminPage = () => {
  let data, filter = "attente", search = "";
  const div = (className, ...kids) => el("div", { className }, ...kids);
  const card = (name, ...kids) => div("card", el("h3", { textContent: name }), ...kids);
  const note = el("pre"), empty = t => div("empty", document.createTextNode(t));
  const say = (text, bad) => { note.textContent = text; note.className = bad ? "bad" : "ok"; if (text) note.scrollIntoView({ block: "nearest" }); };
  const act = async (action, id) => {
    try { data = await admin(action, id); paint(); return data; }
    catch (e) { say(e.message || "Serveur injoignable.", true); }
  };
  const sure = (label, fn, className = "") => {
    let t;
    const b = button(label, () => {
      if (b.textContent === label) { b.textContent = "Confirmer"; t = setTimeout(() => b.textContent = label, 3000); return; }
      clearTimeout(t); b.textContent = label; fn();
    }, className);
    return b;
  };
  const segment = (values, current, set, className = "seg") => {
    const box = div(className);
    box.append(...values.map(([v, label]) => button(label, e => {
      set(v); [...box.children].forEach(x => x.className = x === e.currentTarget ? "on" : ""); if (data) paint();
    }, v === current ? "on" : "")));
    return box;
  };
  const status = () => div("box status");
  const console_ = () => el("pre", { className: "term" });

  // Discord
  const dState = status(), dLogs = console_(), cogs = div("categories"), crashes = div("list"), info = el("small");
  const find = el("input", { placeholder: "Chercher un cog" });
  find.oninput = () => { search = find.value.toLowerCase(); if (data) drawCogs(); };
  // Cogs rangés par catégorie, une seule ouverte à la fois
  const groups = [["Modération", /mod|sanction|perm|acces|owner|lock/], ["Protection", /protec|secu|anti|backup/],
    ["Tickets et votes", /ticket|vote|sondage|suggest/], ["Rôles et profil", /role|tag|name|profil|perso|statut|trophy/],
    ["Salons et vocal", /salon|voc|annonce|media|embed|tos/], ["Fun et outils", /quiz|outil|ping|link|aide|prefix|stats/], ["Autres", /./]];
  let openGroup = "";
  const drawCogs = () => {
    const all = (data.cogs || []).filter(c => c !== "cogs.panel_bridge").map(c => [c, c.replace("cogs.", "")]).sort((a, b) => a[1].localeCompare(b[1]));
    const sorted = groups.map(([label]) => [label, []]);
    all.filter(([, n]) => n.toLowerCase().includes(search)).forEach(cog => sorted[groups.findIndex(([, rule]) => rule.test(cog[1].toLowerCase()))][1].push(cog));
    const shown = sorted.filter(([, list]) => list.length);
    cogs.replaceChildren(...(shown.length ? shown.map(([label, list]) => {
      const opened = search || openGroup === label;
      const head = button("", () => { openGroup = openGroup === label ? "" : label; drawCogs(); }, "group" + (opened ? " open" : ""));
      head.append(el("span", { textContent: label }), el("small", { textContent: list.length }));
      const chips = div("tiles", ...list.map(([c, n]) => button(n, async e => {
        const tile = e.currentTarget; tile.classList.add("spin");
        if (await act("reload", c)) say(`Rechargement de ${n} demandé.`);
      })));
      chips.hidden = !opened;
      return div("category", head, chips);
    }) : [empty(all.length ? "Aucun résultat." : "Aucun cog.")]));
  };
  const file = el("input", { type: "file", accept: ".zip", hidden: true });
  const fileName = el("b", { textContent: "Choisir un zip" }), fileInfo = el("small", { textContent: "10 Mo maximum" });
  const drop = button("", () => file.click(), "drop");
  drop.append(el("span", { textContent: "ZIP" }), div("", fileName, fileInfo));
  file.onchange = () => {
    const f = file.files[0];
    fileName.textContent = f ? f.name : "Choisir un zip";
    fileInfo.textContent = f ? `${(f.size / 1024).toFixed(0)} Ko, prêt à installer` : "10 Mo maximum";
    drop.classList.toggle("ready", Boolean(f));
  };
  const install = sure("Installer", async () => {
    if (!file.files[0]) return info.textContent = "Choisis d'abord un zip.";
    info.textContent = "Envoi...";
    try {
      const r = await fetch(RANK_URL + "/upload", { method: "POST", body: new Blob([tg.initData + "\n", file.files[0]], { type: "text/plain" }) });
      const d = await r.json();
      info.textContent = r.ok ? `${d.count} fichier(s) installés, redémarrage.` : d.error;
    } catch (_) { info.textContent = "Envoi impossible."; }
  }, "main");
  const back = sure("Version précédente", () => act("rollback"), "danger");
  const discord = div("panel", dState,
    div("three", button("Lancer", () => act("start"), "main"), sure("Redémarrer", () => act("restart")), sure("Stop", () => act("stop"), "danger")),
    card("Cogs", find, cogs), card("Console", dLogs),
    card("Mise à jour par zip", drop, file, div("two", install, back), info), card("Pannes", crashes));

  // Telegram
  const tState = status(), tLogs = console_(), reports = div("list"), people = div("list"), count = el("small");
  const message = el("textarea", { rows: 3, maxLength: 1000, placeholder: "Message à tous les utilisateurs" });
  const announce = sure("Envoyer l'annonce", async () => {
    if (!message.value.trim()) return;
    const d = await act("announce", message.value);
    if (d) { count.textContent = `Envoi à ${d.sent} personne(s).`; message.value = ""; }
  }, "main");
  const telegram = div("panel", tState,
    card("Signalements", segment([["attente", "En attente"], ["valide", "Bloqués"], ["refuse", "Refusés"]], filter, v => filter = v), reports),
    card("Bloquer un lien", tool("https://lien-piege", "Bloquer", v => act("add", v))),
    card("Annonce", message, announce, count), card("Utilisateurs", people), card("Console", tLogs));

  // Serveur
  const gauges = div("box");
  const server = div("panel", gauges, card("Maintenance",
    div("two", button("Sauvegarder", async () => { if (await act("backup")) say("Sauvegarde demandée."); }), button("J'ai renew", () => act("renew")))));

  const panels = { discord, telegram, serveur: server };
  const show = () => Object.entries(panels).forEach(([k, v]) => v.hidden = k !== adminTab);
  const paint = () => {
    const s = data.server;
    for (const [box, name] of [[dState, "discord"], [tState, "telegram"]]) {
      const b = s.bots[name], m = Math.floor((Date.now() / 1000 - (b?.since || 0)) / 60);
      box.className = "box status " + (b?.up ? "up" : "down");
      box.replaceChildren(el("b", { textContent: b?.up ? "En ligne" : "Arrêté" }),
        el("small", { textContent: b?.up ? `depuis ${Math.floor(m / 60)} h ${m % 60} min · ${b.restarts} relance(s)` : "hors service" }));
    }
    for (const [box, name] of [[dLogs, "discord"], [tLogs, "telegram"]]) {
      const text = s.logs[name] || "Console vide.";
      if (box.textContent !== text) { box.textContent = text; box.scrollTop = box.scrollHeight; }
    }
    drawCogs();
    back.hidden = !data.rollback;
    crashes.replaceChildren(...(data.crashes?.length ? data.crashes.map(x => el("details", {}, el("summary", { textContent: `${x.date} · ${x.bot} · code ${x.code}` }), el("p", { className: "trace", textContent: x.log }))) : [empty("Aucune panne.")]));
    const rows = data.reports.filter(x => x.status === filter);
    reports.replaceChildren(...(rows.length ? rows.map(x => {
      const actions = div("bar");
      if (x.status !== "valide") actions.append(button("Bloquer", () => act("valide", x.id)));
      if (x.status !== "refuse") actions.append(button("Refuser", () => act("refuse", x.id)));
      actions.append(sure("Supprimer", () => act("delete", x.id), "danger"));
      return div("report", el("code", { textContent: x.link.replaceAll(".", "[.]") }), el("small", { textContent: "par " + x.name }), actions);
    }) : [empty("Rien ici.")]));
    const blocked = new Set((data.blocked || []).map(x => x.id));
    const users = [...(data.blocked || []), ...(data.authors || []).filter(x => !blocked.has(x.id))];
    people.replaceChildren(...(users.length ? users.map(x => div("row", el("span", { textContent: x.name }),
      blocked.has(x.id) ? button("Débloquer", () => act("unblock", x.id)) : sure("Bloquer", () => act("block", x.id), "danger"))) : [empty("Personne.")]));
    gauges.replaceChildren(...[["Mémoire", s.memory, 256, "Mo"], ["Disque", s.disk, 512, "Mo"], ["Renew (estimation)", s.renew, 4, "j"]].map(([label, value, max, unit]) => {
      const ratio = value == null ? 0 : Math.max(0, Math.min(1, value / max));
      const bar = el("i"); bar.style.width = ratio * 100 + "%";
      return div("gauge" + ((unit === "j" ? ratio < 0.25 : ratio > 0.85) ? " warn" : ""),
        div("", el("span", { textContent: label }), el("span", { textContent: value == null ? "?" : `${value} / ${max} ${unit}` })), div("track", bar));
    }));
  };
  const root = div("adm", segment([["discord", "Discord"], ["telegram", "Telegram"], ["serveur", "Serveur"]], adminTab, v => { adminTab = v; note.textContent = ""; note.className = ""; show(); }, "seg top"), note, discord, telegram, server);
  show(); main.append(root); act("status");
  const timer = setInterval(() => root.isConnected ? act("status") : clearInterval(timer), 10000);
};

// Carrousel : on fait tourner les pages de l'admin avec le doigt
const flatAdmin = adminPage;
adminPage = () => {
  flatAdmin();
  const root = main.querySelector(".adm"), tabs = [...root.querySelector(".seg.top").children];
  const panels = [...root.querySelectorAll(":scope > .panel")];
  const dots = el("div", { className: "dots" }, ...tabs.map(() => el("i")));
  root.querySelector(".seg.top").after(dots);
  const current = () => tabs.findIndex(b => b.className === "on");
  const mark = () => [...dots.children].forEach((d, i) => d.className = i === current() ? "on" : "");
  const turn = (panel, side) => panel.animate(
    [{ transform: `perspective(900px) translateX(${side * 60}%) rotateY(${side * 55}deg) scale(.85)`, opacity: 0 },
     { transform: "none", opacity: 1 }],
    { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
  let last = current(), forced = 0, from = null;
  tabs.forEach((tab, i) => tab.addEventListener("click", () => {
    if (i !== last) turn(panels[i], forced || (i > last ? 1 : -1));
    last = i; forced = 0; mark();
  }));
  const reset = panel => { panel.style.transform = panel.style.opacity = ""; };
  root.addEventListener("touchstart", e => {
    from = e.touches.length > 1 || e.target.closest("input, textarea, .term, .seg") ? null
      : { x: e.touches[0].clientX, y: e.touches[0].clientY, drag: false };
  }, { passive: true });
  root.addEventListener("touchmove", e => {
    if (!from) return;
    const dx = e.touches[0].clientX - from.x, dy = e.touches[0].clientY - from.y;
    if (!from.drag) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) return void (from = null);
      if (Math.abs(dx) < 14) return;
      from.drag = true;
    }
    from.dx = dx;
    const panel = panels[current()], k = Math.max(-1, Math.min(1, dx / root.clientWidth));
    panel.style.transform = `perspective(900px) translateX(${k * 70}%) rotateY(${k * 45}deg) scale(${1 - Math.abs(k) * .15})`;
    panel.style.opacity = 1 - Math.abs(k) * .6;
  }, { passive: true });
  const release = () => {
    if (!from?.drag) return void (from = null);
    const dx = from.dx, now = current(), panel = panels[now];
    from = null;
    const before = panel.style.transform;
    reset(panel);
    if (Math.abs(dx) < 70) return void panel.animate([{ transform: before }, { transform: "none" }], { duration: 250, easing: "ease-out" });
    const side = dx < 0 ? 1 : -1;
    forced = side;
    tabs[(now + side + tabs.length) % tabs.length].click();
    tg?.HapticFeedback?.selectionChanged();
  };
  root.addEventListener("touchend", release);
  root.addEventListener("touchcancel", release);
  mark();
};

// Chaque rubrique devient une carte, la pastille glisse sous l'onglet actif
const pill = el("i", { className: "pill" });
nav.prepend(pill);
const movePill = () => {
  const on = nav.querySelector("button.on"); if (!on) return;
  pill.style.width = on.offsetWidth + "px"; pill.style.transform = `translateX(${on.offsetLeft}px)`;
  nav.scrollTo({ left: on.offsetLeft - nav.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
};
const plainOpen = open;
open = name => {
  plainOpen(name);
  let card;
  [...main.children].forEach(node => {
    if (node.tagName === "H2") { card = el("section", { className: "sec" }); node.before(card); }
    card?.append(node);
  });
  movePill();
  tg?.HapticFeedback?.selectionChanged();
};
// pages[...] contient la liste des onglets ; on glisse de l'un à l'autre avec le doigt
let start = null;
main.addEventListener("touchstart", e => {
  start = e.target.closest("input, textarea, pre, .adm") ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
main.addEventListener("touchend", e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
  start = null;
  if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const tabs = [...nav.querySelectorAll("button")], to = tabs.findIndex(b => b.className === "on") + (dx < 0 ? 1 : -1);
  if (!tabs[to]) return;
  open(tabs[to].textContent);
  main.animate([{ transform: `translateX(${dx < 0 ? 60 : -60}px) scale(.96)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
}, { passive: true });
new MutationObserver(movePill).observe(nav, { childList: true });
open(nav.querySelector("button.on")?.textContent || "Scanner");
document.fonts?.ready.then(movePill);

// Une seule rubrique ouverte à la fois, avec une ligne d'explication
const hints = {
  "Vérifier un lien": "Avant de cliquer", "QR code reçu": "Lire une photo", "Historique": "Dernières analyses",
  "Signaler un piège": "Protéger les autres", "Classement": "Top signaleurs",
  "Mot de passe compromis ?": "Chercher dans les fuites", "Retirer les traceurs d'un lien": "Partager proprement",
  "Créer un QR code": "Texte ou lien", "Générer un mot de passe": "20 caractères", "Encoder en Base64": "Texte vers Base64", "Décoder du Base64": "Base64 vers texte"
};
const groupedOpen = open;
open = name => {
  groupedOpen(name);
  if (name !== "Scanner" && name !== "Outils") return;
  const cards = [...main.querySelectorAll(":scope > .sec")];
  cards.forEach(card => {
    const head = card.querySelector(":scope > h2"), body = el("div", { className: "body" });
    body.append(...[...card.children].filter(c => c !== head));
    const label = head.textContent, toggle = button("", () => {
      const show = !card.classList.contains("open");
      cards.forEach(c => c.classList.remove("open"));
      card.classList.toggle("open", show);
      if (show) setTimeout(() => card.scrollIntoView({ behavior: "smooth", block: "nearest" }), 120);
    }, "fold-head");
    toggle.append(el("span", {}, label, el("small", { textContent: hints[label] || "" })), el("b"));
    head.replaceWith(toggle); card.append(body); card.classList.add("acc");
  });
  const target = name === "Scanner" ? cards[0] : location.hash.startsWith("#dl=") ? main.querySelector(".qr")?.closest(".sec") : null;
  target?.classList.add("open");
};
open(nav.querySelector("button.on")?.textContent || "Scanner");
