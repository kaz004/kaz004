// Draws the project cards. Run again after changing a card: node scripts/cards.mjs assets/cards
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const SANS = "'Segoe UI', -apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const THEMES = {
  dark: { bg: '#0d1117', edge: '#30363d', under: '#21262d', ink: '#e6edf3', soft: '#9198a1', link: '#4493f8', paper: '#e6edf3', paperSide: '#8b949e', line: '#afb8c1', panel: '#21262d', panelSide: '#010409', green: '#3fb950', greenSide: '#196c2e', purple: '#a371f7', purpleSide: '#5b32a8', blue: '#4493f8', blueSide: '#1f4f94', red: '#f85149', redSide: '#8e1519', shade: 0.45 },
  light: { bg: '#ffffff', edge: '#d0d7de', under: '#d0d7de', ink: '#1f2328', soft: '#59636e', link: '#0969da', paper: '#f6f8fa', paperSide: '#afb8c1', line: '#8c959f', panel: '#eaeef2', panelSide: '#afb8c1', green: '#2da44e', greenSide: '#145f2b', purple: '#8250df', purpleSide: '#4a2591', blue: '#218bff', blueSide: '#0b4a9e', red: '#fa4549', redSide: '#a0111f', shade: 0.16 },
};
const LANG = { JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572a5' };
// A slab with a visible lower edge, so it looks raised
const slab = (x, y, w, h, r, top, side, depth = 7) => `<rect x="${x}" y="${y + depth}" width="${w}" height="${h}" rx="${r}" fill="${side}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${top}"/>`;
const ball = (x, y, r, top, side) => `<circle cx="${x}" cy="${y + 6}" r="${r}" fill="${side}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${top}"/><ellipse cx="${x - r * 0.3}" cy="${y - r * 0.42}" rx="${r * 0.34}" ry="${r * 0.2}" fill="#fff" opacity=".4"/>`;
const shade = (c, x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.13}" fill="#000" opacity="${c.shade}"/>`;
const lines = (x, y, ws, col, gap = 15) => ws.map((w, i) => `<rect x="${x}" y="${y + i * gap}" width="${w}" height="6" rx="3" fill="${col}"/>`).join('');

const ART = {
  'footnote-rag': (c) => shade(c, 100, 196, 84) + `<g transform="rotate(-7 80 100)">${slab(28, 22, 104, 140, 9, c.paper, c.paperSide)}${lines(42, 42, [70, 58, 74], c.line)}<rect x="38" y="88" width="84" height="16" rx="5" fill="${c.green}" opacity=".45"/>${lines(42, 93, [76, 50, 66], c.line)}</g><path d="M124 92C160 92 166 112 164 124" fill="none" stroke="${c.green}" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round"><animate attributeName="stroke-dashoffset" values="28;0" dur="1.6s" repeatCount="indefinite"/></path>${slab(138, 128, 52, 44, 11, c.green, c.greenSide)}<text x="164" y="160" text-anchor="middle" font-size="27" font-weight="700" fill="#fff">1</text>`,
  'deadletter-agent': (c) => shade(c, 100, 194, 84) + `<path d="M40 96A62 62 0 0 1 158 80" fill="none" stroke="${c.blue}" stroke-width="7" stroke-linecap="round" stroke-dasharray="12 11"><animate attributeName="stroke-dashoffset" values="46;0" dur="1.8s" repeatCount="indefinite"/></path><path d="M146 74l14 10 7-17" fill="none" stroke="${c.blue}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${slab(34, 92, 132, 84, 12, c.paper, c.paperSide, 9)}<path d="M40 100l60 42 60-42" fill="none" stroke="${c.line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${ball(162, 164, 23, c.green, c.greenSide)}<path d="M152 164l7 8 13-15" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  LEXIPRO: (c) => shade(c, 100, 194, 76) + slab(56, 168, 88, 15, 6, c.blue, c.blueSide) + `<rect x="94" y="46" width="6" height="124" fill="${c.blueSide}"/><rect x="99" y="46" width="7" height="124" fill="${c.blue}"/>` + ball(100, 40, 11, c.blue, c.blueSide) + `<g><path d="M34 62h132" stroke="${c.blueSide}" stroke-width="9" stroke-linecap="round" transform="translate(0 4)"/><path d="M34 62h132" stroke="${c.blue}" stroke-width="9" stroke-linecap="round"/>${[34, 166].map((x) => `<path d="M${x} 64l-24 54m24-54l24 54" stroke="${c.line}" stroke-width="3"/><path d="M${x - 30} 124a30 24 0 0 0 60 0z" fill="${c.blueSide}"/><path d="M${x - 30} 117a30 24 0 0 0 60 0z" fill="${c.blue}"/><ellipse cx="${x}" cy="117" rx="30" ry="6" fill="${c.paper}"/>`).join('')}<animateTransform attributeName="transform" type="rotate" values="-4 100 62;4 100 62;-4 100 62" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur="5s" repeatCount="indefinite"/></g>`,
  panna: (c) => shade(c, 100, 196, 78) + `<g transform="rotate(8 120 100)">${slab(66, 24, 104, 138, 9, c.panel, c.panelSide)}</g><g transform="rotate(-4 90 100)">${slab(34, 26, 108, 142, 9, c.paper, c.paperSide)}${slab(46, 40, 48, 24, 6, c.red, c.redSide, 4)}<text x="70" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">PDF</text>${lines(48, 84, [78, 60, 72, 44], c.line)}</g>${ball(150, 146, 28, c.purple, c.purpleSide)}<text x="150" y="157" text-anchor="middle" font-size="31" font-weight="700" fill="#fff">?</text>`,
  poof: (c) => shade(c, 88, 194, 74) + slab(12, 42, 150, 108, 13, c.panel, c.panelSide, 9) + `<rect x="22" y="52" width="130" height="88" rx="7" fill="${c.purpleSide}"/><circle cx="78" cy="86" r="17" fill="${c.purple}"/><path d="M46 140c2-26 18-34 32-34s30 8 32 34z" fill="${c.purple}"/>${slab(66, 164, 42, 11, 5, c.panel, c.panelSide, 5)}` + [[112, 82, 11, 0], [128, 104, 9, 0.3], [140, 74, 10, 0.6], [156, 96, 8, 0.9], [168, 66, 7, 1.2], [180, 88, 6, 1.5], [186, 52, 5, 1.8]].map(([x, y, s, b]) => `<g opacity=".95">${slab(x, y, s * 1.5, s * 1.5, 3, c.purple, c.purpleSide, 3)}<animateTransform attributeName="transform" type="translate" values="0 0;7 -9;0 0" dur="3s" begin="-${b}s" repeatCount="indefinite"/></g>`).join(''),
  more: (c) => shade(c, 100, 196, 78) + [[142, c.blue, c.blueSide, 0], [102, c.purple, c.purpleSide, 0.4], [62, c.green, c.greenSide, 0.8], [22, c.paper, c.paperSide, 1.2]].map(([y, a, b, t], i) => `<g><path d="M100 ${y + 12}l74 30-74 30-74-30z" fill="${b}"/><path d="M100 ${y}l74 30-74 30-74-30z" fill="${a}"/>${i < 3 ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${-2 * i - 1};0 0" dur="4s" begin="-${t}s" repeatCount="indefinite"/>` : `<animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="4s" begin="-${t}s" repeatCount="indefinite"/>`}</g>`).join(''),
};
const CARDS = [
  ['footnote-rag', 'footnote-rag', ['Ask questions across your', 'own documents. Every', 'sentence links to its source.'], 'JavaScript'],
  ['deadletter-agent', 'deadletter-agent', ['Webhook automation with', 'retries, human approval', 'and crash recovery.'], 'JavaScript'],
  ['LEXIPRO', 'LEXIPRO', ['Demo legal workspace', 'for clients and lawyers', 'in India.'], 'TypeScript'],
  ['panna', 'panna', ['Ask your PDFs in Hindi,', 'English or Hinglish and see', 'the exact page.'], 'Python'],
  ['poof', 'poof', ['Teleport, dissolve or blast', 'off out of a video call, in', 'Chrome and Edge.'], 'JavaScript'],
  ['more', 'More projects', ['Web apps, tools and', 'experiments, all with', 'their code.'], ''],
];
const W = 600, H = 290;
for (const [theme, c] of Object.entries(THEMES)) for (const [id, title, text, lang] of CARDS) {
  fs.writeFileSync(path.join(out, `${id.toLowerCase()}-${theme}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}: ${text.join(' ')}" font-family="${SANS}">
${slab(2, 2, W - 4, H - 14, 16, c.bg, c.under, 9)}<rect x="2" y="2" width="${W - 4}" height="${H - 14}" rx="16" fill="none" stroke="${c.edge}" stroke-width="2"/>
<text x="32" y="62" font-size="35" font-weight="700" fill="${c.ink}">${title}</text>
${text.map((l, i) => `<text x="32" y="${106 + i * 32}" font-size="24" fill="${c.soft}">${l}</text>`).join('')}
${lang ? `<circle cx="41" cy="234" r="9" fill="${LANG[lang]}"/><text x="60" y="242" font-size="22" fill="${c.soft}">${lang}</text>` : `<text x="32" y="242" font-size="22" font-weight="600" fill="${c.link}">View all repositories</text>`}
<g transform="translate(382 34)">${ART[id](c)}</g></svg>
`);
}
