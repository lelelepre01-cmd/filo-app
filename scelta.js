const $ = (id) => document.getElementById(id), chosen = (name) => document.querySelector('[name="' + name + '"]:checked').value;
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
$("link").value = FiloLink.read();
for (const button of document.querySelectorAll("[data-vai]")) button.onclick = () => {
  const ok = !!FiloLink.save($("link").value);
  $("errore").hidden = ok;
  $("link").setAttribute("aria-invalid", String(!ok));
  if (!ok) return $("link").focus();
  location.href = button.dataset.vai + "-" + chosen("disegno") + "-" + chosen("colore") + "/";
};
