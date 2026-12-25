// Draws the header and footer from the last year of public contributions.
// Usage: node hero.mjs <data.json> <output folder>
// Design: Singularity, from https://github.com/Dr-At0mic/README-Templates
import fs from 'node:fs';
import path from 'node:path';
import { heroSvg, transmissionEndSvg } from 'templates/singularity/art.js';

const [dataFile, out] = process.argv.slice(2);
const user = JSON.parse(fs.readFileSync(dataFile, 'utf8')).data.user;
const calendar = user.contributionsCollection.contributionCalendar;
const days = calendar.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount }));
if (days.length < 300) throw new Error(`Expected a year of days, got ${days.length}`);

const profile = {
  login: user.login,
  name: user.name.trim(),
  headline: 'I build web apps, browser extensions and AI tools.',
  joinedYear: new Date(user.createdAt).getFullYear(),
  followers: 0,
  repos: [],
  languages: [],
  contributions: { total: calendar.totalContributions, days },
};

// Plain wording in place of the template's space theme.
function reword(svg, pairs) {
  for (const [from, to] of pairs) {
    if (!svg.includes(from)) throw new Error(`Wording not found: ${from}`);
    svg = svg.replaceAll(from, to);
  }
  return svg;
}
const years = Math.max(1, new Date().getFullYear() - profile.joinedYear);

for (const theme of ['dark', 'light']) {
  const hero = reword(heroSvg(profile, theme, { missionName: 'x' }), [
    ['MISSION LOG  //  X', 'FULL STACK DEVELOPER'],
    [`T+ ${years} YR  ·  @KAZ004`, 'GITHUB.COM/KAZ004'],
    ['DAYS IN ORBIT', 'ACTIVE DAYS'],
    ['LONGEST BURN', 'LONGEST STREAK'],
  ]);
  const end = reword(transmissionEndSvg(profile, theme, { signoff: 'Kavyanshsngh@gmail.com' }), [
    ['END OF TRANSMISSION', 'THANKS FOR VISITING'],
    ['End of transmission', 'Thanks for visiting'],
  ]);
  fs.writeFileSync(path.join(out, `singularity-hero-${theme}.svg`), hero);
  fs.writeFileSync(path.join(out, `singularity-end-${theme}.svg`), end);
}
console.log(`${calendar.totalContributions} contributions over ${days.length} days`);
