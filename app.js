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

function tools() {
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
  main.append(title("Créer un QR code"), form, qr, download,
    title("Générer un mot de passe"),
    button("Nouveau", () => pass.textContent = Array.from({ length: 20 }, () => "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*"[rnd(64)]).join("")), pass,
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

const pages = { Scanner: scanner, Outils: tools, Carnet: notes, Guide: guide };
function open(name) {
  main.replaceChildren(); pages[name]();
  [...nav.children].forEach(b => b.className = b.textContent === name ? "on" : "");
  main.style.animation = "none"; void main.offsetWidth; main.style.animation = "";
}
nav.append(...Object.keys(pages).map(n => button(n, () => open(n))));
open(location.hash.startsWith("#dl=") ? "Outils" : "Scanner");
