import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {GOODS,GEAR} from '../dist/game/items.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from '../dist/game/companions.js';
import {SPIRITS,SECTS,EXPEDITIONS,CAVE_CHAMBERS,TITLES,SEALS} from '../dist/game/systems.js';
import {GEMS} from '../dist/game/equipment.js';
import {SYNERGIES} from '../dist/game/synergy.js';
import {PHYSIQUES,GIFTS,NODES,MERIDIANS,INHERITANCES} from '../dist/game/traits.js';
import {DAILY_MISSIONS,WEEKLY_MISSIONS,DAILY_CHESTS,WEEKLY_CHESTS,MAIN_QUESTS,EXTRA_ACHIEVEMENTS} from '../dist/game/missions.js';
import {ROOTS,ORIGINS,TALENTS,BODIES,AVATARS} from '../dist/game/data.js';
import {SKILLS,EFFECTS} from '../dist/game/adventure.js';
import {ARTS} from '../dist/game/arts.js';
import {SCROLLS} from '../dist/game/scrolls.js';
import {CULTIVATION_PILLS} from '../dist/game/cultivation-pill-catalog.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {RECIPES} from '../dist/game/trades/production.js';
import {TOOLS,HERBS,ORES} from '../dist/game/trades/catalog.js';
import {ICON_IDS,hasIcon} from '../dist/ui/icons.js';
import {BANNER_ART,ENTITY_ART,AREA_ART,EFFECT_ART} from '../dist/ui/asset-studio.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const catalogs={goods:GOODS,gear:GEAR,areas:AREAS,enemies:ENEMIES,beasts:BEAST_SPECIES,puppets:PUPPET_SPECIES,formations:BATTLE_FORMATIONS,artifacts:NATAL_ARTIFACTS,spirits:SPIRITS,sects:SECTS,baseSkills:SKILLS,daoArts:ARTS,scrolls:SCROLLS,cultivationPills:CULTIVATION_PILLS,recipes:RECIPES,tools:TOOLS,herbs:HERBS,ores:ORES,gems:GEMS,synergies:SYNERGIES,physiques:PHYSIQUES,gifts:GIFTS,talentNodes:NODES,meridians:MERIDIANS,inheritances:INHERITANCES,expeditions:EXPEDITIONS,caveChambers:CAVE_CHAMBERS,titles:TITLES,seals:SEALS,dailyMissions:DAILY_MISSIONS,weeklyMissions:WEEKLY_MISSIONS,dailyChests:DAILY_CHESTS,weeklyChests:WEEKLY_CHESTS,mainQuests:MAIN_QUESTS,extraAchievements:EXTRA_ACHIEVEMENTS,roots:ROOTS,origins:ORIGINS,talents:TALENTS,bodies:BODIES,avatars:AVATARS};
catalogs.storyQuests=STORY_QUESTS;
const records=[];
for(const [category,table] of Object.entries(catalogs)) for(const [key,entry] of Object.entries(table)) {
  const id=entry.id??key;
  const entityKey=({beasts:'beast:',puppets:'puppet:'}[category]||'')+id;
  const illustration=Object.hasOwn(ENTITY_ART,entityKey)?ENTITY_ART[entityKey]:category==='areas'&&Object.hasOwn(AREA_ART,id)?AREA_ART[id]:null;
  records.push({category,id,name:entry.name??entry.label??entry.objective??String(id),icon:entry.icon??null,
    glyphStatus:entry.icon?(hasIcon(entry.icon)?'mapped':'missing'):'not_declared',
    illustration:illustration?.id??null,illustrationStatus:illustration?'mapped':'shared_glyph_or_text'});
}
const sources=[];
async function walk(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory()){if(ent.name!=='server')await walk(f);}else if(ent.name.endsWith('.js'))sources.push(f);}}
await walk(path.join(root,'dist'));
const staticCalls=new Map();
for(const filename of sources){const text=await fs.readFile(filename,'utf8');for(const m of text.matchAll(/\b(?:ico|renderArt)\(['"]([^'"]+)['"]/g)){if(!staticCalls.has(m[1]))staticCalls.set(m[1],[]);staticCalls.get(m[1]).push(path.relative(root,filename));}}
const missingGlyphs=[...new Set([...records.filter(x=>x.glyphStatus==='missing').map(x=>x.icon),...[...staticCalls.keys()].filter(x=>!hasIcon(x))])];
const paths=[...Object.values(BANNER_ART),...Object.values(ENTITY_ART),...Object.values(AREA_ART)];
const assets=[];
for(const a of paths){const filename=path.resolve(root,'dist',a.path);if(!filename.startsWith(path.join(root,'dist','assets')+path.sep))throw Error('Asset escaped root: '+a.id);const b=await fs.readFile(filename);assets.push({...a,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});}
const summary={
 schema:'ttpt-asset-audit-v1',target:'SITE',generatedAt:new Date().toISOString(),
 activeCatalogs:Object.fromEntries(Object.entries(catalogs).map(([k,t])=>[k,Object.keys(t).length])),
 recordCount:records.length,distinctRecordsNote:'Rows belong to named catalogs; recipe/product and herb/goods overlap by design. Do not sum as unique gameplay entities.',
 svgGlyphCount:ICON_IDS.length,missingGlyphs,generatedMasterIllustrations:4,generatedRuntimeImages:6,
 illustratedAreaIds:Object.keys(AREA_ART),portraitEntityIds:Object.keys(ENTITY_ART),
 mappedEffectIds:Object.keys(EFFECT_ART),unmappedEffects:Object.keys(EFFECTS).filter(k=>!Object.hasOwn(EFFECT_ART,k)),
 remaining:'Catalog entries without bespoke illustrations keep established glyph/text. No claim of 3,200 images, 200 NPC portraits or full animated sprites.',
 assets,records
};
await fs.mkdir(path.join(root,'docs'),{recursive:true});
await fs.writeFile(path.join(root,'docs','ASSET_STUDIO_AUDIT.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({records:records.length,catalogs:summary.activeCatalogs,glyphs:ICON_IDS.length,missingGlyphs,assets:assets.length}));
if(missingGlyphs.length||summary.unmappedEffects.length)process.exitCode=1;
