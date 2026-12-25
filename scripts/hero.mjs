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
  headline: 'Full stack developer. I build web apps, browser extensions and AI tools.',
  joinedYear: new Date(user.createdAt).getFullYear(),
  followers: 0,
  repos: [],
  languages: [],
  contributions: { total: calendar.totalContributions, days },
};

for (const theme of ['dark', 'light']) {
  fs.writeFileSync(path.join(out, `singularity-hero-${theme}.svg`), heroSvg(profile, theme, { missionName: 'Full stack' }));
  fs.writeFileSync(path.join(out, `singularity-end-${theme}.svg`), transmissionEndSvg(profile, theme, { signoff: 'Thanks for stopping by' }));
}
console.log(`${calendar.totalContributions} contributions over ${days.length} days`);
