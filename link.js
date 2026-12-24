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
  return { clean, read, save, forget, open: (expense) => read() + (expense ? "?azione=spesa" : "") };
})();
if (typeof module !== "undefined") module.exports = FiloLink;
