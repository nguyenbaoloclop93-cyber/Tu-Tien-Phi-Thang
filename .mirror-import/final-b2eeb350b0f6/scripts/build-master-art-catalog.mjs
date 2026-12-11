// Generate a compact presentation-only registry from the current live catalogs.
// Enter through the game's canonical engine import to honor its existing dependency order.
await import('../dist/game/engine.js');
import fs from 'node:fs/promises';
const {ico,hasIcon}=await import('../dist/ui/icons.js');
const {AREA_ART,ENTITY_ART,effectAppearance}=await import('../dist/ui/asset-studio.js');
const {AREAS,ENEMIES}=await import('../dist/game/world.js');
const {GEAR,GOODS}=await import('../dist/game/items.js');
const {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS}=await import('../dist/game/companions.js');
const {SPIRITS}=await import('../dist/game/systems.js');
const {SCROLLS}=await import('../dist/game/scrolls.js');
const {MERIDIANS}=await import('../dist/game/traits.js');
const {MASTER_SKILL_BY_ID}=await import('../dist/game/site-master/skill-catalog.js');
const {STAT_BY_ID}=await import('../dist/game/site-master/stat-catalog.js');
const {NPC_BY_ID,TRIAL_BY_ID,CAMPAIGN_QUESTS}=await import('../dist/game/site-master/campaign-catalog.js');
const {STORY_QUESTS}=await import('../dist/game/site-master/story.js');
const {CULTIVATION_PILLS}=await import('../dist/game/cultivation-pill-catalog.js');
const {EFFECTS}=await import('../dist/game/adventure.js');
const {AVATARS}=await import('../dist/game/data.js');

const table=rows=>Object.freeze(Object.fromEntries(rows.map(row=>[row.id,row])));
const quests=table([...STORY_QUESTS,...CAMPAIGN_QUESTS]);
const pills=table(CULTIVATION_PILLS);
const MASTER_ART_CATALOGS=Object.freeze({
 item:Object.freeze({...GEAR,...GOODS}),skill:MASTER_SKILL_BY_ID,enemy:ENEMIES,area:AREAS,
 npc:NPC_BY_ID,quest:quests,trial:TRIAL_BY_ID,beast:BEAST_SPECIES,puppet:PUPPET_SPECIES,
 formation:BATTLE_FORMATIONS,artifact:NATAL_ARTIFACTS,spirit:SPIRITS,meridian:MERIDIANS,
 stat:STAT_BY_ID,scroll:SCROLLS,effect:Object.freeze(Object.fromEntries(Object.entries(EFFECTS).map(([id,name])=>[id,{id,name}]))),avatar:AVATARS
});
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const raster=(id,width,height,extra={})=>Object.freeze({assetId:id,type:'image',path:'./assets/master/'+id+'.webp',width,height,...extra});
const MASTER_REGION_ART=Object.freeze(Object.fromEntries(['valley','ember','glacier','shadow','sea','battlefield','abyss','altar'].map(id=>[id,raster('area-'+id+'-r2',1280,720)])));
const MASTER_PILL_ART=Object.freeze({fixed_exp:raster('pill-fixed-exp-r2',128,128),time_rate:raster('pill-time-rate-r2',128,128),crit_rate:raster('pill-crit-rate-r2',128,128)});
const MASTER_BOSS_ART=Object.freeze(Object.fromEntries(['rootboar','woodking','firedragon'].map(id=>[id,raster('boss-'+id+'-r2',512,512)])));
const roles=['guide','scout','courier','guard','wanderer','elder','herbalist','gardener','physician','alchemist','miner','smith','artisan','merchant','scribe','keeper','historian','ritualist'];
const MASTER_NPC_ROLE_ART=Object.freeze(Object.fromEntries(roles.map(role=>[role,raster('npc-'+role+'-r2',256,256)])));
const roleIcons={guide:'compass',scout:'wolf',courier:'scroll',guard:'shield',wanderer:'compass',elder:'pagoda',herbalist:'leaf',gardener:'leaf',physician:'heart',alchemist:'cauldron',miner:'gem',smith:'hammer',artisan:'natal',merchant:'bag',scribe:'scroll',keeper:'book',historian:'codex',ritualist:'formation'};
const kindIcons={item:'bag',skill:'sword',enemy:'wolf',area:'mountain',npc:'user',quest:'quest',trial:'shield',beast:'beast',puppet:'puppet',formation:'formation',artifact:'natal',spirit:'lotus',meridian:'synergy',stat:'layers',scroll:'scroll'};
const statIcons={'Nền tảng':'heart','Công kích':'sword','Phòng ngự':'shield','Sinh tồn':'heart','Kỹ năng':'book','Tu luyện':'lotus','Linh thú':'beast','Khôi lỗi':'puppet','Chiến linh':'sparkle','Pháp bảo':'natal','Trận pháp':'formation','Bách Nghệ':'hammer','Tài nguyên':'gem','Chiến thuật':'compass','Kiếm Đạo':'sword','Thể Đạo':'shield','Pháp Đạo':'lotus','Huyết Mạch':'drop','Thần Hồn':'moon','Không Gian':'layers','Thiên Địa':'mountain','Chiến Ý':'swords','Đội hình':'formation','Bản Mệnh':'natal','Nguyên tố':'flame','Khống chế':'lightning'};
const elementIcons={kim:'sword',moc:'leaf',thuy:'drop',hoa:'flame',tho:'mountain',phong:'cloud',loi:'lightning',bang:'frost'};
const legacyRegionSize={village:[1800,600],mountain:[2046,768]};

function glyphFor(kind,row){
 if(hasIcon(row.icon))return row.icon;
 if(kind==='npc')return roleIcons[row.role]||'user';
 if(kind==='stat')return statIcons[row.group]||'layers';
 if(kind==='effect')return effectAppearance(row.id).icon;
 if(kind==='skill'){
  const effects=Array.isArray(row.effects)?row.effects:[];
  const status=effects.find(e=>e.type==='status');
  if(status)return effectAppearance(status.status).icon;
  if(effects.some(e=>['heal','regen'].includes(e.type)))return 'heart';
  if(effects.some(e=>['shield','guard'].includes(e.type)))return 'shield';
  if(effects.some(e=>e.type==='summon'))return 'beast';
  return elementIcons[row.element]||'sword';
 }
 return kindIcons[kind]||'sparkle';
}

function artForMaster(kind,id){
 if(kind==='gear'){if(!has(GEAR,id))return null;kind='item';}
 if(['good','pill','cultivationPill'].includes(kind)){if(!has(GOODS,id))return null;kind='item';}
 if(!has(MASTER_ART_CATALOGS,kind)||!has(MASTER_ART_CATALOGS[kind],id))return null;
 const row=MASTER_ART_CATALOGS[kind][id],icon=glyphFor(kind,row);
 const logicalId=kind+':'+id,name=row.nameVi||row.name||row.objective||id;
 let image=null,sharing='category_symbol';
 if(kind==='area'){
  const base=row.parentId||id;
  if(has(MASTER_REGION_ART,base))image=MASTER_REGION_ART[base];
  else if(has(AREA_ART,base)){const a=AREA_ART[base];image={assetId:a.id,type:'image',path:a.path,width:a.width||legacyRegionSize[base]?.[0],height:a.height||legacyRegionSize[base]?.[1]};}
  sharing=row.parentId?'region_parent':'dedicated_illustration';
 }else if(kind==='npc'&&has(MASTER_NPC_ROLE_ART,row.role)){image=MASTER_NPC_ROLE_ART[row.role];sharing='role_portrait';}
 else if(kind==='enemy'&&has(MASTER_BOSS_ART,id)){image=MASTER_BOSS_ART[id];sharing='dedicated_illustration';}
 else if(kind==='item'&&has(pills,id)&&has(MASTER_PILL_ART,pills[id].effectType)){image=MASTER_PILL_ART[pills[id].effectType];sharing='family_illustration';}
 else if(has(ENTITY_ART,kind+':'+id)){const a=ENTITY_ART[kind+':'+id];image={assetId:a.id,type:'image',path:a.path,width:a.width,height:a.height};sharing='dedicated_illustration';}
 const common={logicalId,kind,id,name,icon,shared:!['dedicated_illustration'].includes(sharing),sharing};
 return image?{...common,...image}:{...common,type:'glyph',assetId:'glyph:'+icon,path:'./ui/icons.js',symbol:icon,width:24,height:24};
}


const descriptors=[],descriptorIndex=new Map(),bindings={};
for(const [kind,catalog] of Object.entries(MASTER_ART_CATALOGS)){
 bindings[kind]={};
 for(const id of Object.keys(catalog)){
  const resolved=artForMaster(kind,id);
  if(!resolved||!hasIcon(resolved.icon))throw Error('Unresolved visual binding: '+kind+':'+id);
  const {logicalId,kind:unusedKind,id:unusedId,name,...descriptor}=resolved;
  const key=JSON.stringify(descriptor);
  if(!descriptorIndex.has(key)){descriptorIndex.set(key,descriptors.length);descriptors.push(descriptor);}
  bindings[kind][id]=descriptorIndex.get(key);
 }
}
const generated='// Generated by scripts/build-master-art-catalog.mjs; do not hand-edit.\n'+
 'export const MASTER_ASSET_DESCRIPTORS=Object.freeze('+JSON.stringify(descriptors)+'.map(Object.freeze));\n'+
 'const tables='+JSON.stringify(bindings)+';\n'+
 'export const MASTER_ASSET_BINDINGS=Object.freeze(Object.fromEntries(Object.entries(tables).map(([kind,rows])=>[kind,Object.freeze(rows)])));\n';
await fs.writeFile(new URL('../dist/ui/master-art-data.js',import.meta.url),generated);
console.log(JSON.stringify({logicalBindings:Object.values(bindings).reduce((s,x)=>s+Object.keys(x).length,0),descriptors:descriptors.length,bytes:Buffer.byteLength(generated)}));
