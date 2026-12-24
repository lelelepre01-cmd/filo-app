const $ = (id) => document.getElementById(id), query = new URLSearchParams(location.search);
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
