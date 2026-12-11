import {MASTER_SKILLS} from './skill-catalog.js';
// The extra roster is attached to the four Master routes of each region. The
// original encounter arrays remain intact, preserving legacy seeded loot/hunts.
const archetypes=[
 ['iron','Thiết Vệ','tank',1.7,.72,-2,'kim','fortify'],
 ['ember','Viêm Sư','mage',.85,1.25,1,'hoa','ember'],
 ['shade','Ảnh Thích','assassin',.72,1.38,4,'thuy','sunder'],
 ['bloom','Dược Linh','healer',1.1,.65,0,'moc','mend'],
 ['seal','Phong Ấn Sứ','control',.95,.9,2,'tho','frost'],
 ['war','Chiến Hồn','rage',1.25,1.15,1,'kim','focus']
];
export function addMasterEnemies(areas,enemies){
 const added=[];const regions=Object.values(areas).filter(a=>!a.parentId&&a.realm>=1).sort((a,b)=>a.realm-b.realm);
 for(const area of regions){
  const count=area.realm===10?5:6;
  const templates=area.enemies.map(id=>enemies[id]).filter(e=>e.rank==='normal');
  const skills=MASTER_SKILLS.filter(s=>s.family==='enemy'&&s.requiredRealm===area.realm);
  for(let index=0;index<count;index++){
   const [key,name,role,hp,atk,speed,element,basic]=archetypes[index],template=templates[index%templates.length],id='master.enemy.'+area.id+'.'+key;
   const rank=index===5?'elite':'normal';
   const selected=[skills[index%skills.length],skills[(index+5)%skills.length]].filter(Boolean);
   const entry={...template,id,name:name+' '+area.name,desc:name+' bảo vệ tuyến '+area.name+'. '+selected.map(s=>s.description).join(' '),
    role,rank,element,icon:template.icon,hp:Math.max(1,Math.round(template.hp*hp)),atk:Math.max(1,Math.round(template.atk*atk)),def:Math.round(template.def*(role==='tank'?1.4:role==='assassin'?.7:1)),mp:Math.max(60,template.mp+area.realm*12),speed:Math.max(1,template.speed+speed),
    skills:[basic],masterSkillIds:selected.map(s=>s.id),masterRole:role,source:'master-v32',
    loot:template.loot.map(row=>row.id===area.resource?{...row,min:row.min+1,max:row.max+1}:row.id==='scrollPage'?{...row,chance:.4}:{...row})};
   if(!entry.loot.some(row=>row.id==='scrollPage'))entry.loot.push({id:'scrollPage',min:1,max:Math.max(1,Math.ceil(area.realm/3)),chance:.22,rarity:1,condition:'win'});
   enemies[id]=entry;added.push(id);
  }
  area.masterEnemies=added.filter(id=>enemies[id].area===area.id);
 }
 return added;
}
