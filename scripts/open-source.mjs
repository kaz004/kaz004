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

const pulls = JSON.parse(fs.readFileSync(dataFile, 'utf8'))
  .flatMap((page) => page.data.user.pullRequests.nodes)
  .filter((p) => !p.repository.isPrivate && p.repository.owner.login !== LOGIN && !p.isDraft);
if (!pulls.length) throw new Error('No pull requests found, keeping the old tables');

const row = (p) => {
  const id = `${p.repository.nameWithOwner}#${p.number}`;
  const project = PROJECTS[p.repository.nameWithOwner] ?? p.repository.name;
  const change = WORDING[id] ?? tidy(p.title);
  return `| [**#${p.number}**](${p.url}) | **${project}** · ${change} |`;
};
const table = (list) => ['| PR | Project and contribution |', '|:--|:--|', ...list.map(row)].join('\n');
const newest = (key) => (a, b) => b[key].localeCompare(a[key]);
const merged = pulls.filter((p) => p.state === 'MERGED').sort(newest('mergedAt'));
const open = pulls.filter((p) => p.state === 'OPEN').sort(newest('createdAt'));
const parts = [];
const projectCount = new Set(merged.map(p => p.repository.nameWithOwner.toLowerCase())).size;
const landscape = path.join(path.dirname(readmeFile), 'assets', 'singularity-sunset.svg');
fs.writeFileSync(landscape, sunset(merged.length, projectCount, open.length));
parts.push(`<img width="100%" src="assets/singularity-sunset.svg" alt="Open source: ${merged.length} merged PRs across ${projectCount} projects and ${open.length} open PRs">`);
if (merged.length) parts.push(`### Merged (${merged.length})\n\n${table(merged)}`);
if (open.length) parts.push(`### Waiting for review (${open.length})\n\n${table(open)}`);

const readme = fs.readFileSync(readmeFile, 'utf8');
const from = readme.indexOf(START);
const to = readme.indexOf(END);
if (from < 0 || to < from) throw new Error('The open source markers are missing from the README');
fs.writeFileSync(readmeFile, `${readme.slice(0, from + START.length)}\n${parts.join('\n\n')}\n${readme.slice(to)}`);
console.log(`${merged.length} merged, ${open.length} open`);
