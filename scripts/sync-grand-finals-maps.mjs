import {readFile,writeFile} from 'node:fs/promises';
import {fetchPlayerPage,parseMatchMaps} from './sync-players.mjs';

const path=new URL('../data/competitive-results.json',import.meta.url);
const [catalog,players,results]=await Promise.all(['siteData.json','player-updates.json','competitive-results.json'].map(async f=>JSON.parse(await readFile(new URL('../data/'+f,import.meta.url),'utf8'))));
const key=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const failures=[];let updated=0,verified=0;
const targets=players.series.filter(s=>s.event==='Ignite 2026 Grand Finals');
for(let i=0;i<targets.length;i+=3)await Promise.all(targets.slice(i,i+3).map(async s=>{
 try{
  const candidates=results.series.filter(r=>r.event===s.event&&r.date===s.date&&[key(r.teamA),key(r.teamB)].includes(key(s.teamA))&&[key(r.teamA),key(r.teamB)].includes(key(s.teamB)));
  if(candidates.length!==1)throw Error('Series identity is ambiguous');
  const r=candidates[0],forward=key(r.teamA)===key(s.teamA);
  if((forward?r.scoreA:r.scoreB)!==s.scoreA||(forward?r.scoreB:r.scoreA)!==s.scoreB)throw Error('Series score mismatch');
  const sourceMaps=parseMatchMaps(await fetchPlayerPage(s.sourceUrl),s,catalog);
  const maps=sourceMaps.map(m=>({...m,scoreA:forward?m.scoreA:m.scoreB,scoreB:forward?m.scoreB:m.scoreA,winner:key(m.winner)===key(r.teamA)?r.teamA:r.teamB}));
  if(r.maps?.length){if(JSON.stringify(r.maps)!==JSON.stringify(maps))throw Error('Existing map breakdown conflicts');verified++;return;}
  r.maps=maps;r.breakdownComplete=true;r.mapSourceUrl=s.sourceUrl;updated++;
 }catch(error){failures.push({id:s.id,error:error.message});}
}));
if(updated)await writeFile(path,JSON.stringify(results,null,2)+'\n');
console.log(JSON.stringify({updated,verified,failures},null,2));
