// Draws the snake game from the last 182 days of public contributions.
// Usage: node snake.mjs <data.json> <output folder>
// The route visits every day exactly once and changes daily. The snake grows as it eats.
import fs from 'node:fs';
import path from 'node:path';

const [dataFile, out] = process.argv.slice(2);
const user = JSON.parse(fs.readFileSync(dataFile, 'utf8')).data.user;
const COLS = 26, ROWS = 7, P = 40, X0 = 64, Y0 = 158, W = 1280, H = 540, R = 13;
const days = user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays)
  .map((d) => ({ date: d.date, count: d.contributionCount })).slice(-COLS * ROWS);
if (days.length !== COLS * ROWS) throw new Error(`Expected ${COLS * ROWS} days, got ${days.length}`);

let seed = [...days.at(-1).date].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
const rnd = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// A random route through every cell (backbite moves), entering on the left and leaving on the right.
function route() {
  const N = COLS * ROWS, r = [], at = new Int16Array(N);
  for (let y = 0; y < ROWS; y++) for (let i = 0; i < COLS; i++) r.push(y * COLS + (y % 2 ? COLS - 1 - i : i));
  r.forEach((c, i) => (at[c] = i));
  const flip = (a, b) => { for (; a < b; a++, b--) { [r[a], r[b]] = [r[b], r[a]]; at[r[a]] = a; at[r[b]] = b; } };
  for (let step = 0; step < 4e6; step++) {
    const [a, b] = [r[0] % COLS, r[N - 1] % COLS];
    if (step > 20000 && ((a === 0 && b === COLS - 1) || (b === 0 && a === COLS - 1))) return (a === 0 ? r : r.reverse()).map((c) => [c % COLS, Math.floor(c / COLS)]);
    const tail = rnd() < 0.5, c = tail ? r[N - 1] : r[0], x = c % COLS, y = Math.floor(c / COLS);
    const next = [x > 0 && c - 1, x < COLS - 1 && c + 1, y > 0 && c - COLS, y < ROWS - 1 && c + COLS].filter((v) => v !== false);
    const p = at[next[Math.floor(rnd() * next.length)]];
    if (tail) flip(p + 1, N - 1); else flip(0, p - 1);
  }
  throw new Error('No route found');
}
const cells = route();
const n = (v) => +v.toFixed(2);
const cx = (c) => X0 + c * P + P / 2, cy = (r) => Y0 + r * P + P / 2;
const HOLE = [1196, cy(3)];
const lane = X0 + COLS * P + 22, exit = cells.at(-1)[1];
const pts = [[-60, cy(cells[0][1])], ...cells.map(([c, r]) => [cx(c), cy(r)]), ...(exit === 3 ? [] : [[lane, cy(exit)], [lane, cy(3)]]), HOLE];

// Rounded path, with the distance travelled when the head reaches each point.
let d = `M${pts[0]}`, dist = 0;
const reach = [0];
let from = pts[0];
for (let i = 1; i < pts.length; i++) {
  const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
  const s1 = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
  const s2 = c && [Math.sign(c[0] - b[0]), Math.sign(c[1] - b[1])];
  if (c && (s1[0] !== s2[0] || s1[1] !== s2[1])) {
    const p = [b[0] - s1[0] * R, b[1] - s1[1] * R], q = [b[0] + s2[0] * R, b[1] + s2[1] * R];
    dist += Math.abs(p[0] - from[0]) + Math.abs(p[1] - from[1]);
    d += `L${p}A${R} ${R} 0 0 ${s1[0] * s2[1] - s1[1] * s2[0] > 0 ? 1 : 0} ${q}`;
    reach.push(dist + (Math.PI * R) / 4);
    dist += (Math.PI * R) / 2;
    from = q;
  } else {
    dist += Math.abs(b[0] - from[0]) + Math.abs(b[1] - from[1]);
    if (!c) d += `L${b}`;
    reach.push(dist);
    from = b;
  }
}
const LEN = dist, START = 130, END = 460, SPEED = 250, HOLD = 3;
const T = (LEN + END) / SPEED + HOLD;
const t1 = LEN / SPEED / T, t2 = (LEN + END) / SPEED / T;
const k = (v) => +Math.min(1, v).toFixed(5);
const anim = (attr, times, values, extra = '') => `<animate attributeName="${attr}" dur="${n(T)}s" repeatCount="indefinite" keyTimes="${times.map(k).join(';')}" values="${values.join(';')}" ${extra}/>`;

const counts = days.map((x) => x.count);
const sorted = counts.filter(Boolean).sort((a, b) => a - b);
const max = Math.max(...counts), total = counts.reduce((a, b) => a + b, 0), active = sorted.length;
const best = days.find((x) => x.count === max);
const gold = new Set([...days.keys()].filter((i) => counts[i] > 2).sort((a, b) => counts[b] - counts[a]).slice(0, 6));
const level = (v) => (v === 0 ? 0 : v === 1 ? 1 : v <= 3 ? 2 : v <= 9 ? 3 : 4);
const month = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
const nice = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });

const LIFT = [0, 4, 7, 11, 15]; // block height by level
const THEMES = {
  dark: { bg: ['#0d1117', '#0d1117'], board: '#010409', edge: '#30363d', ink: '#e6edf3', soft: '#8b949e', cell: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'], side: ['#0b0f14', '#072616', '#00431f', '#166b29', '#1f8a35'], shine: 0.16, body: '#a371f7', belly: '#d2b8ff', under: '#5b32a8', glow: '#a371f7', accent: '#39d353', star: '#8b949e', hole: '#000000', ring: '#d2a8ff', bar: '#21262d' },
  light: { bg: ['#ffffff', '#ffffff'], board: '#f6f8fa', edge: '#d0d7de', ink: '#1f2328', soft: '#59636e', cell: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'], side: ['#d3d8de', '#6cc47c', '#2b9447', '#207538', '#134a24'], shine: 0.35, body: '#8250df', belly: '#d8b9ff', under: '#4a2591', glow: '#8250df', accent: '#1a7f37', star: '#afb8c1', hole: '#1f2328', ring: '#8250df', bar: '#eaeef2' },
};
const SANS = "'Segoe UI', -apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif";

function draw(name) {
  const c = THEMES[name];
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Snake game played on my last ${days.length} days on GitHub: ${total} contributions eaten." font-family="${SANS}">`);
  o.push(`<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.bg[0]}"/><stop offset="1" stop-color="${c.bg[1]}"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="${c.glow}" stop-opacity=".55"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="gleam"><stop offset="0" stop-color="${c.accent}" stop-opacity=".6"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient>
<linearGradient id="disk"><stop offset="0" stop-color="${c.glow}" stop-opacity="0"/><stop offset=".5" stop-color="${c.ring}"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></linearGradient>
<clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath><path id="way" d="${d}"/></defs>`);
  o.push(`<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="url(#bg)"/>`);
  let s = 7; const sr = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) o.push(`<circle cx="${n(sr() * W)}" cy="${n(sr() * H)}" r="${n(0.5 + sr() * 1.1)}" fill="${c.star}" opacity="${n(0.1 + sr() * 0.3)}"/>`);
  // Raised board
  const bx = X0 - 16, by = Y0 - 8, bw = COLS * P + 32, bh = ROWS * P + 20;
  o.push(`<rect x="${bx}" y="${by + 10}" width="${bw}" height="${bh}" rx="16" fill="${c.edge}"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="16" fill="${c.board}" stroke="${c.edge}" stroke-width="1.5"/>`);

  // Heading and score
  o.push(`<text x="64" y="66" font-size="34" font-weight="700" fill="${c.ink}">Contribution snake</text>`);
  o.push(`<text x="64" y="98" font-size="19" fill="${c.soft}">It eats my last ${days.length} days on GitHub, with a new route every day</text>`);
  const DW = 31, DH = 60, digits = String(total).length;
  const events = cells.map(([x, y], i) => ({ t: (reach[i + 1] / SPEED) / T, v: counts[x * ROWS + y] })).filter((e) => e.v);
  const sx = 1216 - digits * DW;
  o.push(`<clipPath id="score"><rect x="${sx - 4}" y="24" width="${digits * DW + 8}" height="${DH - 4}"/></clipPath><g clip-path="url(#score)" font-size="52" font-weight="700" fill="${c.accent}" text-anchor="middle">`);
  for (let p = 0; p < digits; p++) {
    const unit = 10 ** (digits - 1 - p);
    let sum = 0, last = 0; const kt = [0], vs = ['0 0'];
    for (const e of events) { sum += e.v; const g = Math.floor(sum / unit) % 10; if (g !== last) { kt.push(e.t); vs.push(`0 ${-g * DH}`); last = g; } }
    o.push(`<g>${[...'0123456789'].map((g, i) => `<text x="${sx + p * DW + DW / 2}" y="${70 + i * DH}">${g}</text>`).join('')}<animateTransform attributeName="transform" type="translate" calcMode="discrete" dur="${n(T)}s" repeatCount="indefinite" keyTimes="${kt.map(k).join(';')}" values="${vs.join(';')}"/></g>`);
  }
  o.push(`</g><text x="1216" y="98" text-anchor="end" font-size="19" fill="${c.soft}">contributions eaten</text>`);

  // Days
  const pop = [];
  const when = new Map(cells.map(([x, y], i) => [x * ROWS + y, reach[i + 1] / SPEED / T]));
  // Blocks are drawn back to front, and sink into the board when eaten
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const id = x * ROWS + y, v = counts[id], px = X0 + x * P + 3, py = Y0 + y * P + 3, S = P - 6, t = when.get(id);
    const l = level(v), up = LIFT[l], ks = [0, t, t + 0.004, 0.97, 1];
    o.push(`<rect x="${px}" y="${py + 3}" width="${S}" height="${S}" rx="8" fill="${c.side[0]}"/><rect x="${px}" y="${py}" width="${S}" height="${S}" rx="8" fill="${c.cell[0]}"/>`);
    if (!v) continue;
    if (gold.has(id)) o.push(`<circle cx="${cx(x)}" cy="${cy(y) - up}" r="40" fill="url(#gleam)"><animate attributeName="r" values="32;44;32" dur="2.4s" repeatCount="indefinite"/>${anim('opacity', ks, [1, 1, 0, 0, 1])}</circle>`);
    o.push(`<g>${anim('opacity', [0, t + 0.004, t + 0.0045, 0.965, 0.97, 1], [1, 1, 0, 0, 1, 1])}<rect x="${px}" y="${py - up}" width="${S}" height="${S + up + 3}" rx="8" fill="${c.side[l]}">${anim('y', ks, [py - up, py - up, py, py, py - up])}${anim('height', ks, [S + up + 3, S + up + 3, S + 3, S + 3, S + up + 3])}</rect><g><rect x="${px}" y="${py - up}" width="${S}" height="${S}" rx="8" fill="${c.cell[l]}"/><path d="M${px + 8} ${py - up + 2.5}h${S - 16}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="${c.shine}"/><animateTransform attributeName="transform" type="translate" dur="${n(T)}s" repeatCount="indefinite" keyTimes="${ks.map(k).join(';')}" values="0 0;0 0;0 ${up};0 ${up};0 0"/></g></g>`);
    if (gold.has(id)) {
      pop.push(`<circle cx="${cx(x)}" cy="${cy(y)}" r="10" fill="none" stroke="${c.accent}" stroke-width="4" opacity="0">${anim('r', [0, t, t + 0.022, 1], [10, 10, 62, 62])}${anim('opacity', [0, t, t + 0.0005, t + 0.022, 1], [0, 0, 1, 0, 0])}</circle>`);
      const ty = y === 0 ? cy(y) + 50 : cy(y) - 26;
      pop.push(`<text x="${cx(x)}" y="${ty}" text-anchor="middle" font-size="30" font-weight="700" fill="${c.ink}" stroke="${c.bg[0]}" stroke-width="6" paint-order="stroke" opacity="0">+${v}${anim('y', [0, t, t + 0.045, 1], [ty, ty, ty - 26, ty - 26])}${anim('opacity', [0, t, t + 0.002, t + 0.03, t + 0.045, 1], [0, 0, 1, 1, 0, 0])}</text>`);
    }
  }

  // Snake: stacked strokes give it a tapered tail and a stripe
  const body = (w, col, cut, op = 1, dy = 0) => {
    const a = START - cut, b = END - cut, gap = Math.ceil(LEN + 2000);
    return `<use href="#way" y="${dy}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}" stroke-dasharray="${a} ${gap}" stroke-dashoffset="${a}">${anim('stroke-dasharray', [0, t1, 1], [`${a} ${gap}`, `${b} ${gap}`, `${b} ${gap}`])}${anim('stroke-dashoffset', [0, t1, t2, 1], [a, n(b - LEN), n(-LEN - cut - 40), n(-LEN - cut - 40)])}</use>`;
  };
  const tube = (col, dy, op = 1) => [[9, 0], [12, 12], [15, 24], [18, 37], [21, 51], [24, 66], [26, 80], [28, 95]].map(([w, cut]) => body(w, col, cut, op, dy));
  o.push(body(27, '#000', 60, 0.28, 9), ...tube(c.under, 1), ...tube(c.body, -5), body(6, c.belly, 80, 0.75, -11));
  o.push(`<g transform="translate(0 -5)"><g><path d="M19 0h13m0 0l6-4m-6 4l6 4" stroke="#ef4444" stroke-width="2.6" fill="none" stroke-linecap="round"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.35;.36;1" dur="1.1s" repeatCount="indefinite"/></path>
<path d="M-18-15C-4-23 13-20 21-9c4 6 4 12 0 18C13 20-4 23-18 15z" fill="${c.under}"/><path d="M-16-13C-4-20 12-17 19-8c4 5 4 11 0 16C12 17-4 20-16 13z" fill="${c.body}"/>
<circle cx="6" cy="-10" r="6.4" fill="#fff"/><circle cx="6" cy="10" r="6.4" fill="#fff"/><circle cx="8.4" cy="-10" r="3.3" fill="#111"/><circle cx="8.4" cy="10" r="3.3" fill="#111"/><circle cx="18" cy="-3.4" r="1.3" fill="${c.under}"/><circle cx="18" cy="3.4" r="1.3" fill="${c.under}"/></g>
<animateMotion dur="${n(T)}s" repeatCount="indefinite" rotate="auto" calcMode="linear" keyPoints="0;1;1" keyTimes="0;${k(t1)};1"><mpath href="#way"/></animateMotion>${anim('opacity', [0, t1 - 0.004, t1, 1], [1, 1, 0, 0])}</g>`);
  o.push(...pop);

  // Black hole at the exit
  const [hx, hy] = HOLE;
  o.push(`<circle cx="${hx}" cy="${hy}" r="78" fill="url(#halo)"><animate attributeName="r" values="70;84;70" dur="4s" repeatCount="indefinite"/></circle>
<circle cx="${hx}" cy="${hy}" r="36" fill="${c.hole}" stroke="${c.ring}" stroke-width="3.5">${anim('r', [0, t1, t2, Math.min(0.99, t2 + 0.02), 1], [36, 36, 46, 36, 36])}</circle>
<g transform="rotate(-14 ${hx} ${hy})"><path d="M${hx - 76} ${hy}a76 15 0 0 0 152 0" fill="none" stroke="url(#disk)" stroke-width="6"/><path d="M${hx - 62} ${hy + 1}a62 9 0 0 0 124 0" fill="none" stroke="url(#disk)" stroke-width="3" opacity=".7"/></g>`);

  // Months, progress and facts
  let prev = '';
  for (let x = 0; x < COLS; x++) {
    const m = month(days[x * ROWS + ROWS - 1].date);
    if (m !== prev && x < COLS - 1 && !(prev === '' && month(days[(x + 1) * ROWS + 6].date) !== m)) o.push(`<text x="${X0 + x * P + 4}" y="${Y0 - 20}" font-size="17" fill="${c.soft}">${m}</text>`);
    prev = m;
  }
  o.push(`<rect x="64" y="466" width="1152" height="8" rx="4" fill="${c.bar}"/><rect x="64" y="466" width="0" height="8" rx="4" fill="${c.accent}">${anim('width', [0, t1, 1], [0, 1152, 1152])}</rect>`);
  o.push(`<text x="64" y="510" font-size="20" fill="${c.soft}">Active days <tspan font-weight="700" fill="${c.ink}">${active} of ${days.length}</tspan></text>`);
  o.push(`<text x="1216" y="510" text-anchor="end" font-size="20" fill="${c.soft}">Biggest day <tspan font-weight="700" fill="${c.ink}">${max} on ${nice(best.date)}</tspan></text>`);
  o.push(`</g><rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="18" fill="none" stroke="${c.edge}" stroke-width="1.5"/></svg>`);
  return o.join('\n');
}
for (const name of ['dark', 'light']) fs.writeFileSync(path.join(out, `snake-${name}.svg`), draw(name));
console.log(`Snake: ${total} contributions, ${n(T)}s, route ${Math.round(LEN)}`);
