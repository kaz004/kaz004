// Generated together with the open source tables.
export function sunset(merged, projects, open) {
  let seed = 304;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({length: 98}, () => {
    const x = Math.floor(random()*1200), y = Math.floor(random()*145);
    if (x < 545 && y > 36) return '';
    return `<circle cx="${x}" cy="${y}" r="${(.5+random()*1.2).toFixed(1)}" opacity="${(.25+random()*.7).toFixed(2)}"/>`;
  }).join('');
  const ripples = Array.from({length: 110}, (_, i) => {
    const y = 230 + i, x = 874 - i*.33 + (random()-.5)*(55+i*2);
    return `M${Math.round(x)} ${y}h${Math.ceil(random()*54+3)}`;
  }).join('');
  const forest = (start, count, dx, y, dy, size) => Array.from({length:count}, (_,i)=>{
    const scale = size*(.25+random()*.85);
    return `<use xlink:href="#pine" transform="translate(${Math.round(start+i*dx)} ${Math.round(y+i*dy)}) scale(${scale.toFixed(2)})"/>`;
  }).join('');
  const stats = [[60, merged,'MERGED PRs'],[270,projects,'PROJECTS'],[465,open,'OPEN PRs']];
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 352" width="1200" height="352" role="img" aria-labelledby="title">
<title id="title">Open source · ${merged} merged pull requests across ${projects} projects · ${open} open</title>
<style>
@media (prefers-reduced-motion:no-preference) {
  .lake { animation: shimmer 6s ease-in-out infinite alternate }
  .stars { animation: glow 4s ease-in-out infinite alternate }
  @keyframes shimmer { to { transform:translateX(6px); opacity:.58 } }
  @keyframes glow { to { opacity:.48 } }
}
</style>
<defs>
  <clipPath id="scene"><rect width="1200" height="352" rx="20"/></clipPath>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#070f1b"/><stop offset=".37" stop-color="#303341"/><stop offset=".64" stop-color="#ce7961"/><stop offset="1" stop-color="#f8b774"/></linearGradient>
  <radialGradient id="halo"><stop stop-color="#ffe598"/><stop offset=".38" stop-color="#f99955" stop-opacity=".72"/><stop offset="1" stop-color="#e67342" stop-opacity="0"/></radialGradient>
  <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff7c0"/><stop offset="1" stop-color="#ff904c"/></linearGradient>
  <linearGradient id="lake" x2="0" y2="1"><stop stop-color="#ec966b"/><stop offset=".37" stop-color="#795864"/><stop offset="1" stop-color="#123138"/></linearGradient>
  <linearGradient id="shade"><stop stop-color="#08090d"/><stop offset=".41" stop-color="#080a10" stop-opacity=".97"/><stop offset=".69" stop-color="#080a10" stop-opacity="0"/></linearGradient>
  <mask id="bands"><circle fill="white" cx="901" cy="157" r="94"/><path stroke="black" stroke-width="3" d="M800 140h200M800 150h200M800 161h200"/><path stroke="black" stroke-width="5" d="M800 174h200M800 188h200M800 203h200M800 219h200"/></mask>
  <path id="pine" d="M0 0l-2-8h-15l10-12h-7l9-12h-6l8-13h-5l9-20 9 20H5l8 13H7l9 12H9L19-8H4L3 0Z"/>
</defs>
<g clip-path="url(#scene)">
<rect width="1200" height="352" fill="url(#sky)"/>
<circle cx="901" cy="169" r="335" fill="url(#halo)"/>
<circle cx="901" cy="157" r="118" stroke="#ffe0a4" stroke-opacity=".4" stroke-dasharray="2 7" fill="none"/>
<circle cx="901" cy="157" r="94" fill="url(#sun)" mask="url(#bands)"/>
<path fill="#814c52" d="M434 228V115L568 45 704 159 752 130 857 202 900 213 949 186 970 189 1046 125 1081 146 1160 89 1200 95V230Z"/>
<path fill="#412f40" d="M437 103L546 74 590 113 624 102 677 149 710 143 753 183 785 177 883 228H439ZM927 228l84-41 27 5 38-32 23 7 101-74v135Z"/>
<path fill="#22333d" d="M460 109L620 136 689 185 715 180 747 204 787 207 839 230H460ZM964 231l73-25 53-35 28 3 82-56v114Z"/>
<path fill="url(#lake)" d="M0 228H1200V352H0Z"/>
<path class="lake" stroke="#ffcf87" stroke-opacity=".62" fill="none" stroke-linecap="round" stroke-width="1.6" d="${ripples}"/>
<g fill="#112933">${forest(545,46,5,163,2,.61)}${forest(1030,41,5,242,-1.8,.67)}
<path d="M500 144L697 215 786 249 848 260 500 282ZM1200 147L1050 223 977 256 1200 267Z"/></g>
<g fill="#07191f">${forest(538,33,6,222,2.63,1.32)}${forest(1040,30,6,309,-3,1.65)}
<path d="M480 175L665 248 748 296 872 352H480ZM1200 193L1140 237 1061 278 924 352H1200Z"/></g>
<rect width="1200" height="352" fill="url(#shade)"/>
<g class="stars" fill="#fff1c7">${stars}</g>
<path d="M749 93q6-3 13 5 5-9 13-9m-53 17q5-2 10 3 4-7 10-6m38-31q5-1 9 4 3-7 10-7" stroke="#181820" stroke-width="2.7" fill="none"/>
<g font-family="Arial,Helvetica,sans-serif">
<text x="56" y="118" font-weight="bold" font-size="75" letter-spacing="-2" fill="#fff4e5">Pull requests</text>
<path d="M61 157h498" stroke="#f7c993" stroke-opacity=".45"/>
${stats.map(([x,n,label])=>`<text x="${x}" y="238" font-size="64" font-weight="bold" fill="#ffce8c">${n}</text><text x="${x}" y="278" font-weight="bold" font-size="20" letter-spacing="2.5" fill="#ffead4">${label}</text>`).join('\n')}
</g></g></svg>\n`;
}
