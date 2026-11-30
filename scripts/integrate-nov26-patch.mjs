import {readFile, writeFile} from 'node:fs/promises';
const path = new URL('../data/siteData.json', import.meta.url);
const data = JSON.parse(await readFile(path, 'utf8'));
const descriptions = [
  ['Groot','Fixed wall Awakened effects triggering when destructible barriers are attacked on Museum of Contemplation.'],
  ['Moon Knight','Fixed Blood Moon Trap Talons of Khonshu failing to damage map energy barriers.'],
  ['Loki','Fixed abnormally high ultimate charge efficiency when transforming through Villain’s Illusion.'],
  [null,'Fixed abnormal displacement or revival positions on Museum of Contemplation, God Quarry and Hydra Charteris Base.'],
  [null,'Incursion Point added for 18 vs. 18 Chrono Annihilation; unavailable on PS4. Ranked availability was not announced.']
];
const patch = {id:'2026-11-26',date:'2026-11-26',title:'November 26 patch — Incursion Point and fixes',url:'https://www.marvelrivals.com/20261125/41525_1320745.html',urlIsIndex:false,source:'official',highlights:['Incursion Point 18 vs. 18','Groot, Moon Knight and Loki fixes','Map positioning fixes'],changes:descriptions.map(([hero,text],i)=>({id:`nov26-${i}`,hero,text,type:hero?'fix':'neutral',section:hero||'Maps and modes',scope:hero?'hero':'system',facts:[]}))};
data.patches = data.patches.filter(p=>p.id!==patch.id).concat(patch).sort((a,b)=>b.date.localeCompare(a.date));
for(const hero of data.heroes) hero.balanceHistory = data.patches.filter(p=>p.changes?.some(c=>c.hero===hero.name)).map(p=>({id:p.id,date:p.date,title:p.title,url:p.url,changes:p.changes.filter(c=>c.hero===hero.name)}));
data.meta.counts.patches=data.patches.length;
await writeFile(path,JSON.stringify(data,null,2)+'\n');
