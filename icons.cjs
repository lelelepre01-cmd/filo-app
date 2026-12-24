// The two drawings, the colours, and the "+" version of each.
const colors = {
  bianco: { name: "Bianco", back: ["#ffffff", "#e9eef4"], main: "#0b1f3f", second: "#10b981", dot: "#f59e0b", plus: "#ffffff" },
  verde: { name: "Verde", back: ["#12543f", "#0a3426"], main: "#ffffff", second: "#6ee7a8", dot: "#fbbf24", plus: "#0a3426" },
  blu: { name: "Blu", back: ["#1c3f86", "#0e2757"], main: "#ffffff", second: "#7cc4ff", dot: "#fbbf24", plus: "#0e2757" },
  nero: { name: "Nero", back: ["#26282d", "#0e0f12"], main: "#ffffff", second: "#34d399", dot: "#fbbf24", plus: "#0e0f12" },
  viola: { name: "Viola", back: ["#5b3cc4", "#35207f"], main: "#ffffff", second: "#c4b5fd", dot: "#fbbf24", plus: "#35207f" },
  corallo: { name: "Corallo", back: ["#d9534a", "#a5302f"], main: "#ffffff", second: "#ffd0b8", dot: "#ffd166", plus: "#7d1f22" },
};
const designs = {
  effe: { name: "Effe", start: [152, 398], end: [374, 134],
    second: "M130 286C188 232 236 306 298 274C322 262 334 250 346 232",
    main: "M152 398C186 344 178 168 262 148C312 136 322 172 374 134" },
  onda: { name: "Onda", start: [122, 366], end: [388, 140],
    second: "M150 384C184 306 214 292 250 312C304 342 316 252 398 246",
    main: "M122 366C152 300 168 212 212 212C266 212 254 362 306 362C352 362 344 206 388 140" },
};
function svg(design, color, { plus = false, rounded = true } = {}) {
  const d = designs[design], c = colors[color], [x, y] = d.end, thread = (path, tone) => `<path d="${path}" fill="none" stroke="${tone}" stroke-width="39" stroke-linecap="round" stroke-linejoin="round"/>`;
  const end = plus ? `<circle cx="${x - 6}" cy="${y + 8}" r="68" fill="${c.back[0]}"/><circle cx="${x - 6}" cy="${y + 8}" r="56" fill="${c.dot}"/><path d="M${x - 34} ${y + 8}h56M${x - 6} ${y - 20}v56" stroke="${c.plus}" stroke-width="17" stroke-linecap="round"/>`
    : `<circle cx="${x}" cy="${y}" r="36" fill="${c.dot}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c.back[0]}"/><stop offset="1" stop-color="${c.back[1]}"/></linearGradient></defs><rect width="512" height="512" ${rounded ? 'rx="116"' : ""} fill="url(#b)"/>${thread(d.second, c.second)}${thread(d.main, c.main)}${end}</svg>`;
}
module.exports = { colors, designs, svg };
