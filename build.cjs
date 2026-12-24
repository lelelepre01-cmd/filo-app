// node build.cjs: writes index.html, icone/ and one small installable page for each choice.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const { colors, designs, svg } = require("./icons.cjs");
const write = (file, data) => { fs.mkdirSync(path.dirname(path.join(__dirname, file)), { recursive: true }); fs.writeFileSync(path.join(__dirname, file), data); };
const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'"><meta name="referrer" content="no-referrer">`;
const head = (title, up) => `<!doctype html>\n<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${csp}<title>${title}</title><link rel="stylesheet" href="${up}stile.css">`;
const shots = [];
for (const design of Object.keys(designs)) for (const color of Object.keys(colors)) for (const plus of [false, true]) {
  const name = `${design}-${color}`, dir = (plus ? "spesa-" : "filo-") + name, icon = (plus ? "piu-" : "") + name, label = plus ? "Nuova spesa" : "Filo";
  write(`icone/${icon}.svg`, svg(design, color, { plus }));
  shots.push([`${icon}-192.png`, 192, svg(design, color, { plus })], [`${icon}-512.png`, 512, svg(design, color, { plus })], [`${icon}-piena.png`, 512, svg(design, color, { plus, rounded: false })]);
  const start = "./?avvia=1" + (plus ? "&azione=spesa" : "");
  write(`${dir}/manifest.webmanifest`, JSON.stringify({ id: "./", name: label, short_name: label, description: plus ? "Apre Filo sulla nuova spesa" : "Le tue finanze personali", lang: "it", start_url: start, scope: "./", display: "standalone",
    background_color: colors[color].back[1], theme_color: colors[color].back[1],
    icons: [192, 512].map((size) => ({ src: `../icone/${icon}-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose: "any" })).concat({ src: `../icone/${icon}-piena.png`, sizes: "512x512", type: "image/png", purpose: "maskable" }),
    ...(plus ? {} : { shortcuts: [{ name: "Nuova spesa", url: "./?avvia=1&azione=spesa", icons: [{ src: `../icone/piu-${name}-192.png`, sizes: "192x192", type: "image/png" }] }, { name: "Cambia account", url: "./?cambia=1", icons: [{ src: `../icone/${name}-192.png`, sizes: "192x192", type: "image/png" }] }] }) }, null, 2) + "\n");
  write(`${dir}/index.html`, `${head(label, "../")}<meta name="theme-color" content="${colors[color].back[1]}"><meta name="apple-mobile-web-app-title" content="${label}"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="../icone/${icon}.svg"><link rel="apple-touch-icon" href="../icone/${icon}-piena.png"></head>
<body data-spesa="${plus ? "si" : "no"}"><main>
<div class="preview"><figure><img src="../icone/${icon}.svg" alt="" width="88" height="88">${label}</figure></div>
<section class="card" id="installa"><h1>Aggiungi ${label === "Filo" ? "Filo" : "“Nuova spesa”"} alla Home</h1><p class="muted" style="margin-top:.5rem">${plus ? "Un tocco e scrivi subito la spesa." : "Tieni premuta l’icona per andare subito a “Nuova spesa”."}</p>
<button class="button" id="aggiungi" type="button" hidden>Aggiungi alla Home</button>
<div id="passi"><ol><li>Apri il menu del browser: <b>⋮</b> su Android, <b>Condividi</b> su iPhone.</li><li>Tocca <b>Aggiungi a schermata Home</b> o <b>Installa app</b>.</li><li>Conferma.</li></ol></div><p id="fatto" role="status" hidden>Fatto: trovi l’icona nella schermata Home.</p></section>
<section class="card" id="chi"><h2>Account</h2><label class="field">Account Google da usare<input id="account" type="email" autocomplete="email" placeholder="nome@gmail.com"></label><p class="muted" style="margin-top:.6rem">Serve se sul telefono hai più account. Resta solo qui.</p></section>
<section class="card" id="collega" hidden><h2>Collega il tuo Filo</h2><label class="field">Il link della tua app<input id="link" type="url" inputmode="url" autocomplete="off" placeholder="https://script.google.com/…/exec"></label><p class="error" id="errore" role="alert" hidden>Questo non è un link di Filo: comincia con https://script.google.com e finisce con /exec.</p><button class="button" id="salva" type="button">Salva</button><p class="muted" style="margin-top:.75rem">Resta solo su questo telefono.</p></section>
<a class="button" id="apri" rel="noreferrer" hidden>Apri ${label === "Filo" ? "Filo" : "una nuova spesa"}</a>
<a class="button quiet" href="../">Cambia icona</a>
</main><script src="../link.js"></script><script src="../avvio.js"></script></body></html>\n`);
}
write("avvio.js", `const $ = (id) => document.getElementById(id), query = new URLSearchParams(location.search);
const expense = document.body.dataset.spesa === "si" || query.get("azione") === "spesa", started = query.get("avvia") === "1";
function paint() {
  const ready = !!FiloLink.read();
  $("collega").hidden = ready;
  $("apri").hidden = !ready;
  if (ready) $("apri").href = FiloLink.open(expense);
  $("installa").hidden = $("chi").hidden = started;
}
$("account").value = FiloLink.account();
$("account").onchange = () => { FiloLink.choose($("account").value); paint(); };
// From the icon: only a loading line, then straight to the archive, so that the back arrow closes the app.
function enter() {
  for (const node of document.querySelector("main").children) node.hidden = !node.classList.contains("preview");
  const wait = document.createElement("p");
  wait.setAttribute("role", "status");
  wait.style.textAlign = "center";
  wait.textContent = "Apro Filo…";
  document.querySelector("main").append(wait);
  location.replace(FiloLink.open(expense));
}
if (started && FiloLink.read()) enter();
else paint();
$("salva").onclick = () => {
  const ok = !!FiloLink.save($("link").value);
  $("errore").hidden = ok;
  if (!ok) return $("link").focus();
  if (started) return enter();
  paint();
};
let prompt = null;
addEventListener("beforeinstallprompt", (event) => { event.preventDefault(); prompt = event; $("aggiungi").hidden = false; $("passi").hidden = true; });
$("aggiungi").onclick = async () => { const asked = prompt; prompt = null; await asked?.prompt(); $("aggiungi").hidden = true; $("passi").hidden = false; };
addEventListener("appinstalled", () => { $("fatto").hidden = false; $("passi").hidden = $("aggiungi").hidden = true; });
`);
const radio = (group, key, first, inner) => `<label><input type="radio" name="${group}" value="${key}"${first ? " checked" : ""}>${inner}</label>`;
write("index.html", `${head("Filo sul telefono", "")}<link rel="icon" href="icone/effe-verde.svg"></head><body><main>
<header><h1>Filo sul telefono</h1><p class="muted" style="margin-top:.5rem">Scegli l’icona, collega la tua app e aggiungila alla Home.</p></header>
<section class="card preview" aria-label="Anteprima"><figure><img id="vista" src="icone/effe-verde.svg" alt="Icona di Filo scelta" width="88" height="88">Filo</figure><figure><img id="vista-piu" src="icone/piu-effe-verde.svg" alt="Icona per la nuova spesa" width="88" height="88">Nuova spesa</figure></section>
<section class="card"><h2>1. L’icona</h2><fieldset><legend>Disegno</legend><div class="choices">${Object.entries(designs).map(([key, d], i) => radio("disegno", key, !i, `<img data-disegno="${key}" src="icone/${key}-verde.svg" alt="" width="42" height="42">${d.name}`)).join("")}</div></fieldset>
<fieldset><legend>Colore</legend><div class="choices colors">${Object.entries(colors).map(([key, c]) => radio("colore", key, key === "verde", `<span class="swatch" style="background:${c.back[0]}"></span>${c.name}`)).join("")}</div></fieldset></section>
<section class="card"><h2>2. La tua app</h2><label class="field">Il link di Filo<input id="link" type="url" inputmode="url" autocomplete="off" aria-describedby="nota errore" placeholder="https://script.google.com/…/exec"></label><p class="error" id="errore" role="alert" hidden>Questo non è un link di Filo: comincia con https://script.google.com e finisce con /exec.</p><p class="muted" id="nota" style="margin-top:.6rem">È l’indirizzo che usi per aprire Filo. Resta solo su questo telefono.</p><label class="field" style="margin-top:.9rem">Account Google da usare<input id="account" type="email" autocomplete="email" placeholder="nome@gmail.com"></label><p class="muted" style="margin-top:.6rem">Serve se sul telefono hai più account. Resta solo qui.</p><button class="button quiet" type="button" id="manda">Copia il link da mandare</button><label class="field" id="pronto" hidden>Link da mandare<input id="condivisibile" readonly></label></section>
<section class="card"><h2>3. Aggiungi alla Home</h2><p class="muted">Una alla volta: dopo la prima, torna qui per la seconda.</p><button class="button" type="button" data-vai="filo">Aggiungi Filo</button><button class="button quiet" type="button" data-vai="spesa">Aggiungi “Nuova spesa”</button></section>
<p class="muted">Per cambiare icona più avanti, togli quella vecchia dalla Home e aggiungi la nuova.</p>
</main><script src="link.js"></script><script src="scelta.js"></script></body></html>\n`);
write("scelta.js", `const $ = (id) => document.getElementById(id), chosen = (name) => document.querySelector('[name="' + name + '"]:checked').value;
function paint() {
  const name = chosen("disegno") + "-" + chosen("colore");
  $("vista").src = "icone/" + name + ".svg";
  $("vista-piu").src = "icone/piu-" + name + ".svg";
  for (const image of document.querySelectorAll("[data-disegno]")) image.src = "icone/" + image.dataset.disegno + "-" + chosen("colore") + ".svg";
  try { localStorage.setItem("filo-icona", name); } catch { /* The choice is only a convenience. */ }
}
try { const [design, color] = (localStorage.getItem("filo-icona") || "").split("-"); for (const value of [design, color]) { const input = value && document.querySelector('[value="' + CSS.escape(value) + '"]'); if (input) input.checked = true; } } catch { /* As above. */ }
paint();
document.addEventListener("change", (event) => { if (event.target.type === "radio") paint(); });
FiloLink.receive(location.hash, () => confirm("Questo link collega un Filo diverso da quello salvato. Lo sostituisci? Accetta solo se conosci chi te l’ha mandato."));
$("link").value = FiloLink.read();
$("account").value = FiloLink.account();
$("account").onchange = () => FiloLink.choose($("account").value);
function keep() {
  const ok = !!FiloLink.save($("link").value);
  $("errore").hidden = ok;
  $("link").setAttribute("aria-invalid", String(!ok));
  if (!ok) $("link").focus();
  return ok;
}
$("manda").onclick = async () => {
  if (!keep()) return;
  $("pronto").hidden = false;
  $("condivisibile").value = FiloLink.share(location.href);
  $("condivisibile").select();
  try { await navigator.clipboard.writeText($("condivisibile").value); $("manda").textContent = "Link copiato"; } catch { /* Copy it by hand. */ }
};
for (const button of document.querySelectorAll("[data-vai]")) button.onclick = () => {
  if (!keep()) return;
  FiloLink.choose($("account").value);
  location.href = button.dataset.vai + "-" + chosen("disegno") + "-" + chosen("colore") + "/";
};
`);
write(".nojekyll", "");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }), page = await browser.newPage();
  for (const [file, size, source] of shots) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${source}`);
    await page.screenshot({ path: path.join(__dirname, "icone", file), omitBackground: true });
  }
  await browser.close();
  console.log(shots.length + " icone");
})();
