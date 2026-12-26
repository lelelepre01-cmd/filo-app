// The address of the archive stays on this device: it is never sent nor written in the page.
const FiloLink = (() => {
  const key = "filo-link";
  function clean(text) {
    try {
      const url = new URL(String(text).trim());
      if (url.protocol !== "https:" || url.hostname !== "script.google.com" || url.port || url.username) return "";
      return /^\/(?:a\/(?:macros\/)?[\w.-]+\/)?(?:macros\/)?s\/[\w-]{20,}\/exec$/.test(url.pathname) ? url.origin + url.pathname : "";
    } catch { return ""; }
  }
  function read() { try { return clean(localStorage.getItem(key)); } catch { return ""; } }
  function save(text) {
    const link = clean(text);
    if (link) try { localStorage.setItem(key, link); } catch { return ""; }
    return link;
  }
  function forget() { try { localStorage.removeItem(key); } catch { /* Nothing was stored. */ } }
  // Earlier versions kept an e-mail address here: it is no longer used, so it is deleted.
  try { localStorage.removeItem("filo-account"); } catch { /* Nothing was stored. */ }
  function open(expense) { return read() + (expense ? "?azione=spesa" : ""); }
  // The app link travels after "#", which browsers never send to the site.
  const share = (page) => page.split(/[?#]/)[0] + "#app=" + encodeURIComponent(read());
  const shared = (hash) => clean(new URLSearchParams(String(hash).slice(1)).get("app") || "");
  // A received link never silently replaces the app already saved on this phone.
  function receive(hash, ask) {
    const link = shared(hash);
    if (link && link !== read() && (!read() || ask())) save(link);
  }
  return { clean, read, save, forget, open, share, shared, receive };
})();
if (typeof module !== "undefined") module.exports = FiloLink;
