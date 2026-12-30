// Rewrites the open source tables in README.md from the pull requests I opened in other people's projects.
// node scripts/open-source.mjs pulls.json README.md
import fs from 'node:fs';
import { sunset } from './landscape.mjs';
import path from 'node:path';

const [, , dataFile, readmeFile] = process.argv;
const LOGIN = 'kaz004';
const START = '<!-- open-source:start -->';
const END = '<!-- open-source:end -->';

const PROJECTS = {
  'openinfraops/powershell-dsc-pullserver': 'PowerShell DSC Pull Server',
  'awslabs/mcp': 'AWS MCP servers',
  'meta/relay': 'Relay (Meta)',
  'Shopify/cli': 'Shopify CLI',
  'fossasia/scrum_helper': 'Scrum Helper (FOSSASIA)',
  'OSGeo/libgeotiff': 'libgeotiff (OSGeo)',
  'OSGeo/shapelib': 'shapelib (OSGeo)',
  'GeomScale/volesti': 'volesti (GeomScale)',
};
// Simpler wording for some pull requests. The others use their own title.
const WORDING = {
  'radareorg/radare2#28019': 'Keeps existing data safe when memory runs out',
  'radareorg/radare2#28025': 'Fixes a memory overflow when loading file types',
  'awslabs/mcp#5409': 'Checks every page of results when analysing S3 usage',
  'meta/relay#5547': 'Adds missing imports to generated files',
  'Shopify/cli#9326': 'Stops false type warnings in `app dev`',
  'fossasia/scrum_helper#1062': 'Keeps the repository list when one repository cannot be read',
  'OSGeo/libgeotiff#158': 'Fixes memory errors when reading and writing GeoKeys',
  'OSGeo/libgeotiff#159': 'Fixes a crash on very large numbers in map projections',
  'OSGeo/shapelib#203': 'Stops a widened column from making a table unreadable',
  'GeomScale/volesti#551': 'Samples random shapes from the correct distribution',
  'pupnp/pupnp#746': 'Returns the right result for XML nodes without children',
  'pupnp/pupnp#747': 'Makes copied XML nodes editable once inserted',
  'melgarafael/DeskcommCRM#7108': 'Makes filter labels take you to their field',
  'melgarafael/DeskcommCRM#7141': 'Makes phone number labels take you to their field',
  'shuxiachai/academic-commercialization-agent#1304': "Fixes the start button's layout on phones",
  'helalaou/aerotizen#546': 'Closes Settings when you hold the Back button',
  'helalaou/aerotizen#551': 'Makes the development server work on Windows',
  'Aryan-Dot-Dev/SwipeIT#1': 'Stops login page buttons from submitting the form',
  'Aryan-Dot-Dev/SwipeIT#2': 'Turns off Apple sign-in until it is built',
  'Aryan-Dot-Dev/SwipeIT#3': 'Tells people that Apple sign-in is coming soon',
  'workharsh4u-tech/TurantCare#1': 'Repairs sign-in settings and user profiles',
};

const tidy = (title) => {
  const text = title.replace(/^\w+(\([^)]*\))?!?:\s*/, '').replace(/\s*##\w+/g, '').trim();
  return (text[0].toUpperCase() + text.slice(1)).replace(/[<>|\\[\]]/g, (c) => `&#${c.charCodeAt(0)};`);
};

const pages = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
if (!pages.length || pages.some(page => page.errors?.length) ||
    pages.at(-1).data.user.pullRequests.pageInfo.hasNextPage !== false) {
  throw new Error('Incomplete GitHub response, preserving the current profile');
}
const pulls = pages
  .flatMap((page) => page.data.user.pullRequests.nodes)
  .filter((p) => !p.repository.isPrivate && p.repository.owner.login.toLowerCase() !== LOGIN && !p.isDraft)
  .filter(p => p.state === 'MERGED' || p.state === 'OPEN');
if (!pulls.some(p => p.state === 'MERGED')) throw new Error('Missing merged history, keeping the old tables');

const badges = new Map();
function badge(p) {
  if (!Number.isSafeInteger(p.number) || p.number < 1) throw new Error('Invalid PR number');
  const merged = p.state === 'MERGED';
  const label = merged ? 'merged' : 'open';
  const color = merged ? '#7441bc' : '#157246';
  const name = `${label}-${p.number}.svg`;
  const width = 34 + String(p.number).length * 9;
  const total = width + (merged ? 70 : 53);
  badges.set(name, `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="26" viewBox="0 0 ${total} 26">
<rect width="${total}" height="26" rx="6" fill="${color}"/>
<path fill="#30343e" d="M6 0H${width}V26H6Q0 26 0 20V6Q0 0 6 0Z"/>
<g font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="14" fill="#fff" text-anchor="middle">
<text x="${width/2}" y="18">#${p.number}</text><text x="${(total+width)/2}" y="18">${label}</text>
</g></svg>\n`);
  const small = `small-${name}`;
  badges.set(small, `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="32" viewBox="0 0 76 32">
<rect width="76" height="32" rx="7" fill="${color}"/>
<text font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="18" fill="white" text-anchor="middle" x="38" y="22">#${p.number}</text>
</svg>\n`);
  return `<a href="${p.url}"><picture><source media="(max-width: 640px)" srcset="assets/pr-badges/${small}"><img src="assets/pr-badges/${name}" alt="#${p.number} ${label}"></picture></a>`;
}

const row = (p) => {
  const id = `${p.repository.nameWithOwner}#${p.number}`;
  const project = (PROJECTS[p.repository.nameWithOwner] ?? p.repository.name)
    .replace(/([a-z])([A-Z])/g, '$1&#8203;$2')
    .replace(/([a-zA-Z0-9]{9})(?=[a-zA-Z0-9])/g, '$1&#8203;');
  const change = WORDING[id] ?? tidy(p.title);
  return `| **${project}** | ${change} | ${badge(p)} |`;
};
const table = (list) => ['| Project | Contribution | PR&nbsp;link |', '|:--|:--|:--:|', ...list.map(row)].join('\n');
const newest = (key) => (a, b) => b[key].localeCompare(a[key]);
const merged = pulls.filter((p) => p.state === 'MERGED').sort(newest('mergedAt'));
const open = pulls.filter((p) => p.state === 'OPEN').sort(newest('createdAt'));
const parts = [];
const projectCount = new Set(merged.map(p => p.repository.nameWithOwner.toLowerCase())).size;
const landscape = path.join(path.dirname(readmeFile), 'assets', 'singularity-sunset.svg');
parts.push(`<img width="100%" src="assets/singularity-sunset.svg" alt="Open source: ${merged.length} merged PRs across ${projectCount} projects and ${open.length} open PRs">`);
if (merged.length) parts.push(`### Merged (${merged.length})\n\n${table(merged)}`);
if (open.length) parts.push(`### Open pull requests (${open.length})\n\n${table(open)}`);

const readme = fs.readFileSync(readmeFile, 'utf8');
const from = readme.indexOf(START);
const to = readme.indexOf(END);
if (from < 0 || to < from) throw new Error('The open source markers are missing from the README');
const badgeDir = path.join(path.dirname(readmeFile), 'assets', 'pr-badges');
fs.mkdirSync(badgeDir, {recursive: true});
for (const [name, svg] of badges) fs.writeFileSync(path.join(badgeDir, name), svg);
for (const name of fs.readdirSync(badgeDir)) {
  if (/^(small-)?(merged|open)-\d+\.svg$/.test(name) && !badges.has(name)) fs.unlinkSync(path.join(badgeDir, name));
}
fs.writeFileSync(landscape, sunset(merged.length, projectCount, open.length));
fs.writeFileSync(readmeFile, `${readme.slice(0, from + START.length)}\n${parts.join('\n\n')}\n${readme.slice(to)}`);
console.log(`${merged.length} merged, ${open.length} open`);
