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
paint();
// From the icon: straight to the archive, so that the back arrow closes the app.
if (started && FiloLink.read()) location.replace(FiloLink.open(expense));
$("salva").onclick = () => {
  const ok = !!FiloLink.save($("link").value);
  $("errore").hidden = ok;
  if (!ok) return $("link").focus();
  paint();
  if (started) location.replace(FiloLink.open(expense));
};
let prompt = null;
addEventListener("beforeinstallprompt", (event) => { event.preventDefault(); prompt = event; $("aggiungi").hidden = false; $("passi").hidden = true; });
$("aggiungi").onclick = async () => { const asked = prompt; prompt = null; await asked?.prompt(); $("aggiungi").hidden = true; $("passi").hidden = false; };
addEventListener("appinstalled", () => { $("fatto").hidden = false; $("passi").hidden = $("aggiungi").hidden = true; });
