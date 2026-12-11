import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {finalizeInventory} from './finalize-inventory.mjs';

const root=process.argv[2];
const out=process.argv[4];
const sourceSHA=process.argv[3],retainedSourceSHA=process.argv[5]||'6ce98f096e007f14751ab1fb2f6693817710ad0b';
if(!root||!out||!/^([a-f0-9]{40})$/.test(sourceSHA||''))throw Error('Supply checkout, immutable SOURCE_SHA and new output directory');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=p=>fs.readFileSync(path.join(root,p));
const git=args=>{try{return execFileSync('git',args,{cwd:root,maxBuffer:16*1024*1024});}catch(error){throw Error('Local Git read failed ('+(error.code||error.status||'unknown')+'): '+args.join(' '));}};
const json=p=>JSON.parse(read(p));
const load=p=>import(pathToFileURL(path.join(root,p)));
const rowHash=p=>({path:p,bytes:read(p).length,sha256:hash(read(p))});
const tree=(sha,dir)=>git(['ls-tree','-r','--name-only',sha,'--',dir]).toString().trim().split('\n').filter(Boolean);
const files=(dir)=>fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(dir+'/'+e.name):[dir+'/'+e.name]);
const headAtStart=git(['rev-parse','HEAD']).toString().trim();
if(headAtStart!==sourceSHA)throw Error('Frozen SOURCE must be the actual checkout HEAD at audit start');
const runtimeDiff=git(['diff',sourceSHA,'--name-only','--','dist']).toString().trim();
if(runtimeDiff)throw Error('Working runtime differs from the requested exact source');
const auditInputPaths=['tests/helpers/skill-art-fixture.js','docs/master-v32/SITE_ITEM_ASSETS_MANIFEST.json','docs/master-v32/R21_VILLAGE_PORTRAIT_MANIFEST.json','art-source/master-r21/village-portraits-generation.json'];
const auditInputs=auditInputPaths.map(p=>({...rowHash(p),gitBlobSHA256:hash(git(['show',sourceSHA+':'+p]))}));
if(auditInputs.some(x=>x.sha256!==x.gitBlobSHA256))throw Error('Audit fixture/manifest differs from exact source');
const ownerPaths=tree(sourceSHA,'dist').filter(p=>(p.startsWith('dist/game/')||p.startsWith('dist/ui/'))&&p.endsWith('.js')).concat(tree(sourceSHA,'dist').filter(p=>p.endsWith('.css')),['dist/app.js']);
const owners=ownerPaths.map(p=>({...rowHash(p),gitBlobSHA256:hash(git(['show',sourceSHA+':'+p]))}));
if(owners.some(x=>x.sha256!==x.gitBlobSHA256))throw Error('Owner source differs from exact source before audit');
fs.mkdirSync(out,{recursive:true});
for(const name of ['R21_RUNTIME_ASSET_INVENTORY.json','R21_RUNTIME_ASSET_INVENTORY.json.gz','R21_ASSET_IDENTITY_SUMMARY.json','DURABLE_ARTIFACT_MAP.json'])if(fs.existsSync(path.join(out,name)))throw Error('Preserve prior audit output: '+name);

// Import the canonical engine first, without running any gameplay action.
const engine=await load('dist/game/engine.js');
const {GEAR,GOODS}=await load('dist/game/items.js');
const {AREAS,ENEMIES}=await load('dist/game/world.js');
const {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS}=await load('dist/game/companions.js');
const {SPIRITS}=await load('dist/game/systems.js');
const {SCROLLS}=await load('dist/game/scrolls.js');
const {MERIDIANS}=await load('dist/game/traits.js');
const {MASTER_SKILL_BY_ID}=await load('dist/game/site-master/skill-catalog.js');
const {STAT_BY_ID}=await load('dist/game/site-master/stat-catalog.js');
const {NPC_BY_ID,TRIAL_BY_ID,CAMPAIGN_QUESTS}=await load('dist/game/site-master/campaign-catalog.js');
const {STORY_QUESTS}=await load('dist/game/site-master/story.js');
const {CULTIVATION_PILLS}=await load('dist/game/cultivation-pill-catalog.js');
const {EFFECTS}=await load('dist/game/adventure.js');
const {AVATARS}=await load('dist/game/data.js');
const {MASTER_ASSET_BINDINGS,MASTER_ASSET_DESCRIPTORS,artForMaster,masterArtThumb,masterRegionBanner,installMasterArtFallback}=await load('dist/ui/master-art.js');
const {ITEM_ASSETS}=await load('dist/ui/item-asset-map.js');
const {NPC_PORTRAITS}=await load('dist/ui/npc-portrait-map.js');
const {ENEMY_PORTRAITS}=await load('dist/ui/enemy-portrait-map.js');
const {AREA_ILLUSTRATIONS}=await load('dist/ui/area-art-map.js');
const {ICON_IDS,hasIcon,ico}=await load('dist/ui/icons.js');
const {BANNER_ART,AREA_ART,ENTITY_ART,EFFECT_ART}=await load('dist/ui/asset-studio.js');
const {ART_BANNERS,renderItemArt,renderItemGlyph,renderEntityArt,effectChip}=await load('dist/ui/art.js');
const {masterSkillIcon,masterSkillView,masterSkillControls,masterCombatGrid,masterEnemyDetail}=await load('dist/ui/master-skill-views.js');
const {readSave,DATABASE_VERSION}=await load('dist/game/storage.js');
const {skillArtCharacter,skillArtDetailSample}=await load('tests/helpers/skill-art-fixture.js');
const table=rows=>Object.fromEntries(rows.map(x=>[x.id,x]));
const catalogs={item:{...GEAR,...GOODS},skill:MASTER_SKILL_BY_ID,enemy:ENEMIES,area:AREAS,npc:NPC_BY_ID,quest:table([...STORY_QUESTS,...CAMPAIGN_QUESTS]),trial:TRIAL_BY_ID,beast:BEAST_SPECIES,puppet:PUPPET_SPECIES,formation:BATTLE_FORMATIONS,artifact:NATAL_ARTIFACTS,spirit:SPIRITS,meridian:MERIDIANS,stat:STAT_BY_ID,scroll:SCROLLS,effect:Object.fromEntries(Object.entries(EFFECTS).map(([id,name])=>[id,{id,name}])),avatar:AVATARS};
const catalogSources={item:['dist/game/items.js'],skill:['dist/game/site-master/skill-catalog.js'],enemy:['dist/game/world.js'],area:['dist/game/world.js'],npc:['dist/game/site-master/world-catalog.js','dist/game/site-master/campaign-catalog.js',...ownerPaths.filter(p=>p.startsWith('dist/game/site-master/')&&p.endsWith('-npc-dialogue.js')).sort()],quest:['dist/game/site-master/story.js','dist/game/site-master/campaign-catalog.js'],trial:['dist/game/site-master/world-catalog.js','dist/game/site-master/campaign-catalog.js'],beast:['dist/game/companions.js'],puppet:['dist/game/companions.js'],formation:['dist/game/companions.js'],artifact:['dist/game/companions.js'],spirit:['dist/game/systems.js'],meridian:['dist/game/traits.js'],stat:['dist/game/site-master/stat-catalog.js'],scroll:['dist/game/scrolls.js'],effect:['dist/game/adventure.js'],avatar:['dist/game/data.js']};
const checks=[],problems=[],bindings=[];
function localPath(ref){
 if(typeof ref!=='string'||!ref.startsWith('./')||/[\\%?#\x00-\x20]/.test(ref)||ref.includes('..')||/^[a-z]+:/i.test(ref))return null;
 const p='dist/'+ref.slice(2),absolute=path.resolve(root,p),dist=path.resolve(root,'dist')+path.sep;
 if(!absolute.startsWith(dist)||!fs.existsSync(absolute)||!fs.lstatSync(absolute).isFile())return null;
 const real=fs.realpathSync(absolute);if(!real.startsWith(dist))return null;
 return p;
}
for(const [kind,catalog] of Object.entries(catalogs)){
 const expected=Object.keys(catalog).sort(),mapped=Object.keys(MASTER_ASSET_BINDINGS[kind]||{}).sort();
 const missing=expected.filter(id=>!mapped.includes(id)),unknown=mapped.filter(id=>!Object.hasOwn(catalog,id));
 checks.push({kind,catalogCount:expected.length,bindingCount:mapped.length,missingCatalogBindings:missing,orphanBindingIds:unknown,catalogSources:catalogSources[kind],catalogJSONSHA256:hash(JSON.stringify(catalog))});
 for(const id of expected){
  const art=artForMaster(kind,id);if(!art){problems.push({kind,id,reason:'unresolved'});continue;}
  const display=art.preferredImage||art,fallback=art.icon,displayPath=localPath(display.path),descriptorPath=localPath(art.path),html=masterArtThumb(kind,id,44);
  const imagePath=display.type==='image'?displayPath:null;
  const status=display.type==='glyph'?'VALID_REUSED_GLYPH':display.shared?'VALID_SHARED_IMAGE':'VALID_DEDICATED_IMAGE';
  const row={logicalId:kind+':'+id,kind,id,name:catalog[id].nameVi||catalog[id].name||catalog[id].objective||id,status,descriptor:{assetId:art.assetId,type:art.type,path:descriptorPath,rawPath:art.path,icon:fallback,sharing:art.sharing,shared:art.shared,width:art.width,height:art.height},effective:{assetId:display.assetId,type:display.type,path:displayPath,rawPath:display.path,sharing:display.sharing,shared:display.shared,width:display.width,height:display.height,preferred:!!art.preferredImage},validation:{knownGlyph:hasIcon(fallback),pathSafeAndPresent:!!displayPath,descriptorPathSafeAndPresent:!!descriptorPath,renderedSvg:(html.match(/<svg\b/g)||[]).length,renderedImages:(html.match(/<img\b/g)||[]).length,exactImageReference:imagePath?html.includes('src="'+display.path+'"'):true,htmlSHA256:hash(html)}};
  if(!row.validation.knownGlyph||!displayPath||!descriptorPath||!row.validation.exactImageReference)problems.push({kind,id,reason:'binding/path/render-invalid'});
  bindings.push(row);
 }
}
const physicalPaths=files('dist').filter(p=>/\.(svg|webp|png|jpe?g|gif|avif|woff2?|ttf|otf|mp3|ogg|wav|m4a|flac)$/i.test(p)).sort();
const physical=physicalPaths.map(p=>({...rowHash(p),gitBlobSHA256:hash(git(['show',sourceSHA+':'+p])),extension:path.extname(p).slice(1),effectiveLogicalIds:bindings.filter(x=>x.effective.path===p).map(x=>x.logicalId),descriptorLogicalIds:bindings.filter(x=>x.descriptor.path===p).map(x=>x.logicalId)}));
for(const x of physical)if(x.sha256!==x.gitBlobSHA256)problems.push({path:x.path,reason:'physical-image-differs-from-source'});
const hashes=new Map();for(const p of physical){if(!hashes.has(p.sha256))hashes.set(p.sha256,[]);hashes.get(p.sha256).push(p.path);}
const duplicateByteGroups=[...hashes.values()].filter(x=>x.length>1);
const baselineImages=tree(retainedSourceSHA,'dist/assets').filter(p=>/\.(svg|webp|png|jpe?g|gif|avif)$/i.test(p)).sort();
const retention=baselineImages.map(p=>({path:p,baselineSHA256:hash(git(['show',retainedSourceSHA+':'+p])),currentSHA256:fs.existsSync(path.join(root,p))?hash(read(p)):null}));
const imageDiff={baseSHA:retainedSourceSHA,filesCompared:retention.length,removed:retention.filter(x=>!x.currentSHA256),modified:retention.filter(x=>x.currentSHA256&&x.currentSHA256!==x.baselineSHA256),added:physical.filter(x=>['svg','webp','png','jpg','jpeg','gif','avif'].includes(x.extension)&&!baselineImages.includes(x.path)).map(x=>x.path),rows:retention};
const sourcePack=json('docs/master-v32/SITE_ITEM_ASSETS_MANIFEST.json');
const svgRows=sourcePack.assets.map(a=>{const id=a.catalogRefs[0].slice('item:'.length),p='dist/assets/items/'+id+'.svg';return {id,logicalId:'item:'+id,path:a.path,sha256:hash(read(a.path)),expectedSHA256:a.sha256,bytes:read(a.path).length,expectedBytes:a.bytes,hashMatches:hash(read(a.path))===a.sha256,bytesMatch:read(a.path).length===a.bytes,pathExact:a.path===p,mapExact:ITEM_ASSETS[id]==='./assets/items/'+id+'.svg',catalogExists:Object.hasOwn(catalogs.item,id),idSafe:/^[A-Za-z0-9_-]+$/.test(id),effectivePath:artForMaster('item',id)?.preferredImage?.path||null};});
const mappingTables={item:Object.keys(ITEM_ASSETS).length,npc:Object.keys(NPC_PORTRAITS).length,enemy:Object.keys(ENEMY_PORTRAITS).length,area:Object.keys(AREA_ILLUSTRATIONS).length};

// Runtime presentation probes on disposable valid characters only.
const c=skillArtCharacter(),before=structuredClone(c),page=masterSkillView(c,{});readSave(c);
const skillSample=skillArtDetailSample(),high=skillArtCharacter(true),highBefore=structuredClone(high);let detailWrites=0;const detailRows=[];
const {ownedSkillOwners}=await load('dist/game/site-master/skill-state.js');
for(const id of skillSample){const skill=MASTER_SKILL_BY_ID[id],owner=ownedSkillOwners(high).find(o=>skill.ownerTypes.includes(o.type))?.id||'character';let html='';const controller=masterSkillControls({ctx:{},get:()=>high,show:x=>html=x,mutate:async()=>{detailWrites++;},refresh:()=>{},notify:()=>{}});await controller.handle('masterSkillDetail:'+owner+':'+id);detailRows.push({id,owner,glyph:artForMaster('skill',id).icon,svg:(html.match(/<svg\b/g)||[]).length,images:(html.match(/<img\b/g)||[]).length,exactMarker:html.includes('data-skill-art="'+id+'"'),htmlSHA256:hash(html)});}
const iconInvalids=[null,undefined,'__proto__','constructor','../escape.svg','skill:slash','slash@4','x" onerror="bad','<script>bad</script>'].map(value=>{const html=masterSkillIcon(value,44);return {value:String(value),knownFallback:html.includes(ico('sparkle',24)),images:(html.match(/<img\b/g)||[]).length,noExecutableMarkup:!/<(?:script|img)\b|\s(?:src|href|onerror)="/.test(html)};});
const lifecycle=[];
for(const [kind,id] of [['item','kiemTruc'],['npc','master.npc.forest.guide'],...['guide','herbalist','smith','keeper'].map(role=>['npc','master.npc.village.'+role]),['enemy','ascensionkeeper'],['area','master.area.village.ruins']]){
 const listeners={},region=kind==='area',frame={dataset:{},matches:s=>s===(region?'.master-region-art':'.master-art-thumb,.master-art-frame')},img={style:{},parentElement:frame,complete:false,naturalWidth:0,matches:s=>s===(region?'img.master-region-image':'img.master-art-image')};let installs=0;
 const fakeRoot={querySelectorAll:()=>[img],addEventListener:(type,fn,capture)=>{listeners[type]=fn;installs++;}};
 installMasterArtFallback(fakeRoot);installMasterArtFallback(fakeRoot);const loading=!frame.dataset.imageReady;img.complete=true;img.naturalWidth=256;listeners.load({target:img});const loaded=frame.dataset.imageReady==='true';img.naturalWidth=0;listeners.error({target:img});const failed=!frame.dataset.imageReady;img.naturalWidth=256;installMasterArtFallback(fakeRoot);const readyBeforeReconcile=!!frame.dataset.imageReady;
 const {reconcileMasterArt}=await load('dist/ui/master-art.js');reconcileMasterArt(fakeRoot);
 lifecycle.push({kind,id,listenerInstalls:installs,loadingFallback:loading,loadedImage:loaded,errorFallback:failed,cachedRefresh:frame.dataset.imageReady==='true',retryRequestsMade:0,kindOfProbe:'Stub DOM lifecycle only; not browser decode/network'});
}
const glyphHistogram={};for(const x of bindings.filter(x=>x.kind==='skill'))glyphHistogram[x.descriptor.icon]=(glyphHistogram[x.descriptor.icon]||0)+1;
const physicalFilesAfter=physical.map(x=>({path:x.path,sha256:hash(read(x.path)),unchangedSinceStart:hash(read(x.path))===x.sha256}));
if(physicalFilesAfter.some(x=>!x.unchangedSinceStart))throw Error('Physical image changed during audit');
const ownerFilesAfter=owners.map(x=>({...rowHash(x.path),unchangedSinceStart:hash(read(x.path))===x.sha256}));
if(ownerFilesAfter.some(x=>!x.unchangedSinceStart))throw Error('Owner changed during audit');
const report={schemaVersion:1,taskId:'R21-FRESH-ASSET-ACCEPTANCE-INVENTORY',sourceSHA,comparisonSourceSHA:retainedSourceSHA,checkout:root,createdAtUtc:new Date().toISOString(),method:'Fresh imports bound to the supplied immutable runtime owners and read-only renderers. No image generation or source mutation. Historical inventory counts are not reused as current evidence.',headObservedAtStart:headAtStart,headObservedAtEnd:git(['rev-parse','HEAD']).toString().trim(),auditInputFiles:auditInputs,ownerFilesBefore:owners,ownerFilesAfter,summary:{logicalBindings:bindings.length,descriptorCount:MASTER_ASSET_DESCRIPTORS.length,catalogCounts:Object.fromEntries(checks.map(x=>[x.kind,x.catalogCount])),effectiveImageBindings:bindings.filter(x=>x.effective.type==='image').length,effectiveGlyphBindings:bindings.filter(x=>x.effective.type==='glyph').length,effectiveImageFiles:new Set(bindings.filter(x=>x.effective.type==='image').map(x=>x.effective.path)).size,declaredInlineGlyphs:ICON_IDS.length,physicalFileCounts:Object.fromEntries([...new Set(physical.map(x=>x.extension))].map(ext=>[ext,physical.filter(x=>x.extension===ext).length])),physicalBytesByType:Object.fromEntries([...new Set(physical.map(x=>x.extension))].map(ext=>[ext,physical.filter(x=>x.extension===ext).reduce((n,x)=>n+x.bytes,0)])),problems:problems.length,duplicatePhysicalByteGroups:duplicateByteGroups.length},catalogValidation:checks,problems,bindings,physicalFiles:physical,physicalFilesAfter,duplicatePhysicalByteGroups:duplicateByteGroups,source377:{manifest:rowHash('docs/master-v32/SITE_ITEM_ASSETS_MANIFEST.json'),originalPack:sourcePack.source_pack,meaning:'Current bytes compared against the preserved original-per-file manifest and immutable baseline Git blobs. ZIP was not re-fetched for this audit.',mappingCount:Object.keys(ITEM_ASSETS).length,actualItemSvgFiles:physical.filter(x=>x.path.startsWith('dist/assets/items/')&&x.extension==='svg').length,rows:svgRows},mappingTables,exactNpcPortraitMap:NPC_PORTRAITS,baselineImageRetention:imageDiff,uiProbes:{skills:{freshPage:{cards:(page.match(/<article\b/g)||[]).length,svg:(page.match(/<svg\b/g)||[]).length,images:(page.match(/<img\b/g)||[]).length,markers:(page.match(/data-skill-art=/g)||[]).length,htmlSHA256:hash(page),unchangedSave:JSON.stringify(c)===JSON.stringify(before)},catalogIds:Object.keys(MASTER_SKILL_BY_ID).length,glyphHistogram,detailSamples:detailRows,detailWrites,detailSaveUnchanged:JSON.stringify(high)===JSON.stringify(highBefore),invalidIconFallback:iconInvalids,saveVersion:c.saveVersion,databaseVersion:DATABASE_VERSION},lifecycle},auxiliaryPresentation:{banners:BANNER_ART,legacyAreaArt:AREA_ART,entityArt:ENTITY_ART,effectArt:EFFECT_ART,artBanners:ART_BANNERS},nextStep:'Compare retained image identity with committed R20 inventory and R15 decoder evidence, and decode the four exact approved additions freshly. Actual browser/source release remains a separate gate.',browserClaim:false,publicationPerformed:false,sourceModified:false};

finalizeInventory({root,out,report,git,files,read});
