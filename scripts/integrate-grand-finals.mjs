import {readFile,writeFile} from 'node:fs/promises';
import {resolveCompetitiveTeam} from './sync-competitive-results.mjs';
const file=new URL('../data/competitive-results.json',import.meta.url);
const data=JSON.parse(await readFile(file,'utf8'));
const catalog=JSON.parse(await readFile(new URL('../data/siteData.json',import.meta.url),'utf8'));
// Published series scores only; individual maps, picks and players require separate evidence.
const raw=[
['23','FlyQuest',0,'Natus Vincere',2],['23','Virtus.pro',0,'Liquid Citadel',2],['23','REJECT',0,'100 Thieves',2],['23','Gen.G Esports',2,'Aconyx',0],['23','Liquid Citadel',2,'Monarch',0],['23','Swamp Gaming',2,'aimerz+ Esports',0],['23','REJECT',0,'Virtus.pro',2],['23','FlyQuest',2,'Gen.G Esports',1],['23','Monarch',0,'RAD',2],['23','Swamp Gaming',2,'Aconyx',0],
['24','FlyQuest',2,'Aconyx',0],['24','REJECT',0,'Liquid Citadel',2],['24','100 Thieves',0,'Virtus.pro',2],['24','Natus Vincere',2,'aimerz+ Esports',1],['24','Liquid Citadel',2,'RAD',1],['24','FlyQuest',0,'Swamp Gaming',2],['24','aimerz+ Esports',2,'Aconyx',0],['24','Virtus.pro',2,'Monarch',0],['24','Gen.G Esports',2,'Natus Vincere',1],['24','RAD',0,'100 Thieves',2],
['25','Natus Vincere',2,'Swamp Gaming',1],['25','Liquid Citadel',2,'100 Thieves',1],['25','aimerz+ Esports',0,'FlyQuest',2],['25','Monarch',0,'REJECT',2],['25','Swamp Gaming',2,'Gen.G Esports',0],['25','RAD',1,'Virtus.pro',2],['25','Aconyx',0,'Natus Vincere',2],['25','100 Thieves',2,'Monarch',1],['25','aimerz+ Esports',1,'Gen.G Esports',2],['25','REJECT',0,'RAD',2],
['27','Virtus.pro',3,'RAD',1],['27','100 Thieves',3,'Gen.G Esports',1],['28','FlyQuest',2,'Natus Vincere',1],['28','Swamp Gaming',2,'Liquid Citadel',0],['28','Liquid Citadel',3,'Virtus.pro',1],['28','Natus Vincere',3,'100 Thieves',1],['28','Swamp Gaming',3,'FlyQuest',0],['29','Natus Vincere',3,'Liquid Citadel',1],['29','FlyQuest',3,'Natus Vincere',0],['29','Swamp Gaming',4,'FlyQuest',3]
];
const source={id:'grand-finals-2026',label:'Ignite 2026 Grand Finals',region:'International',url:'https://clutchscore.com.tr/en/tournaments/2877'};
const aliases={'Liquid Citadel':'Team Liquid Citadel'};
const rows=raw.map(([day,a,scoreA,b,scoreB],index)=>{
 const teamA=resolveCompetitiveTeam(aliases[a]||a,source,catalog.teams),teamB=resolveCompetitiveTeam(aliases[b]||b,source,catalog.teams);
 const date=`2026-11-${day}`;
 const url=day<='25'?source.url:day==='29'&&scoreA===4?'https://escharts.com/tournaments/mr/marvel-rivals-ignite-2026-grand-finals/schedule':'https://estnn.com/marvel-rivals-ignite-2026-grand-finals-bracket-teams-results/';
 return {id:`ignite26-grand-finals-${index+1}`,date,scheduledAt:`${date}T00:00:00.000Z`,datePrecision:'day',teamA:teamA.name,teamB:teamB.name,teamAId:teamA.id,teamBId:teamB.id,scoreA,scoreB,winner:scoreA>scoreB?teamA.name:teamB.name,status:'completed',bestOf:Math.max(scoreA,scoreB)*2-1,event:source.label,region:source.region,stage:day<='25'?'Group stage':'Main stage',sourceUrl:url,sourceId:source.id,vodUrl:null,maps:[],breakdownComplete:false};
});
data.sourceSnapshots[source.id]=rows;
data.sources=data.sources.filter(s=>s.id!==source.id).concat({...source,state:'reviewed'});
data.series=data.series.filter(row=>row.sourceId!==source.id).concat(rows).sort((a,b)=>b.scheduledAt.localeCompare(a.scheduledAt)||a.id.localeCompare(b.id));
data.updatedAt=new Date().toISOString();data.checkedAt=data.updatedAt;data.latestResultAt=data.series[0].scheduledAt;
data.coverage={...data.coverage,event:'IGNITE 2026 Stage 2 and Grand Finals',completedSeries:data.series.filter(x=>x.status==='completed').length,teams:new Set(data.series.flatMap(x=>[x.teamAId,x.teamBId])).size,throughDate:data.series[0].date,scope:'Published series results and available map scores only. Grand Finals series lack map-level breakdowns; player scoreboards, rosters, hero picks and bans are not inferred.'};
await writeFile(file,JSON.stringify(data,null,2)+'\n');
