import { readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const dataPath = resolve(ROOT, 'data/siteData.json');
const PATCH_URL = 'https://www.marvelrivals.com/20261118/41525_1319867.html';

const factNumbers = text => [...String(text).matchAll(/\b\d+(?:\.\d+)?(?:%|m\/s|s|m|HP)?\b/g)].map(match => match[0]).slice(0, 20);
const change = (hero, text, type = 'neutral') => ({ hero, text, type, section: hero || 'November 19 patch', scope: hero ? 'hero' : 'system', facts: factNumbers(text) });

const changes = [
  change('Nightcrawler', 'Added an optional Automatically Accept Invites setting for Tandem Teleport. When enabled, invitations no longer require a manual acceptance.', 'new'),
  change('Black Cat', 'Fixed Turn of Fortune occasionally failing to steal Fortune when it hits an enemy.', 'fix'),
  change('Mantis', 'Fixed Life Energy Blast incorrectly granting Life Orbs when it hits barriers and summons; it now grants them only from valid hero hits.', 'fix'),
  change(null, 'Fixed the Competitive Rank Score interface in Times Square so it updates in real time.', 'fix'),
  change(null, 'Rivals\' Day 2026 check-in runs November 19–December 11 at 09:00 UTC. IGNITE Grand Finals Twitch Drop watch windows begin with Group Stage November 23–25.', 'new'),
];

async function main() {
  const data = JSON.parse(await readFile(dataPath, 'utf8'));
  const patch = {
    id: '2026-11-19', date: '2026-11-19', title: 'November 19 patch — Nightcrawler teleport setting and fixes', url: PATCH_URL,
    urlIsIndex: false, source: 'official',
    highlights: ['Nightcrawler Tandem Teleport preference', 'Black Cat and Mantis fixes', 'Competitive Rank Score display repair', 'Rivals\' Day and IGNITE Drops'],
    changes: changes.map((item, index) => ({ ...item, id: `${item.hero || 'patch-20261119'}-${index}` })),
  };
  const index = data.patches.findIndex(item => item.id === patch.id);
  if (index >= 0) data.patches[index] = patch; else data.patches.push(patch);
  data.patches.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  for (const hero of data.heroes) {
    hero.balanceHistory = data.patches.filter(item => item.changes?.some(entry => entry.hero === hero.name)).map(item => ({
      id: item.id, date: item.date, title: item.title, url: item.url, changes: item.changes.filter(entry => entry.hero === hero.name),
    }));
  }
  data.meta.counts = { ...data.meta.counts, patches: data.patches.length };
  data.meta.syncedAt = new Date().toISOString();
  const temporary = `${dataPath}.nov19.tmp`;
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`);
  await rename(temporary, dataPath);
  console.log(`November 19 patch integrated: ${data.patches.length} patch records, ${patch.changes.length} reviewed changes.`);
}

await main();
