// Recount actual ES-module registries. Design CSV rows are never runtime counts.
// Generates the inventory and R01-R20 development matrix, not release approval.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {VERSION,SAVE_VERSION} from '../dist/game/data.js';
import {DATABASE_VERSION} from '../dist/game/storage.js';
import {STAT_CATALOG} from '../dist/game/master/stat-catalog.js';
import {SKILL_CATALOG} from '../dist/game/master/skill-contract.js';
import {CULTIVATION_PILLS} from '../dist/game/master/pills.js';
import {STORY_QUESTS,SIDE_QUESTS,STORY_NPCS,STORY_REWARD_BUDGET,SIDE_REWARD_BUDGET} from '../dist/game/master/story.js';
import {SKILLS} from '../dist/game/adventure.js';
import {ARTS} from '../dist/game/arts.js';
import {GEAR,GOODS,EQUIP_SLOTS} from '../dist/game/items.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS,PET_SLOTS,PUPPET_SLOTS} from '../dist/game/companions.js';
import {SECTS,SPIRITS} from '../dist/game/systems.js';
import {MERIDIANS,PRIMARY_MERIDIAN_IDS,EXTRAORDINARY_MERIDIAN_IDS} from '../dist/game/traits.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {catalog,HERBS,ORES,TOOLS} from '../dist/game/trades/catalog.js';
import {RECIPES} from '../dist/game/trades/production.js';
import {JOBS} from '../dist/game/trades/state.js';
import {ART_BANNERS} from '../dist/ui/art.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'docs/master-v32');
const ids=x=>Object.keys(x).sort();
const sha=x=>createHash('sha256').update(x).digest('hex');
async function walk(dir){const result=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){if(e.name==='server'||e.name==='.openai'||e.name.startsWith('qa-'))continue;const p=path.join(dir,e.name);if(e.isDirectory())result.push(...await walk(p));else if(e.isFile())result.push(p)}return result.sort();}
async function digest(){const files=await walk(path.join(root,'dist')),h=createHash('sha256');for(const p of files)h.update(path.relative(root,p)+'\0').update(await fs.readFile(p)).update('\0');return {sha256:h.digest('hex'),files:files.length};}
async function readJson(relative){try{return JSON.parse(await fs.readFile(path.join(root,relative),'utf8'))}catch{return null}}
const sourceStart=await digest();
const registry={
 stats:STAT_CATALOG.map(x=>x.id).sort(),activeStats:STAT_CATALOG.filter(x=>x.consumer).map(x=>x.id).sort(),
 basicSkills:ids(SKILLS),arts:ids(ARTS),skills:SKILL_CATALOG.map(x=>x.id).sort(),
 gearTemplates:ids(GEAR),stackItems:ids(GOODS),characterSlots:ids(EQUIP_SLOTS),petSlots:ids(PET_SLOTS),puppetSlots:ids(PUPPET_SLOTS),
 beasts:ids(BEAST_SPECIES),puppets:ids(PUPPET_SPECIES),formations:ids(BATTLE_FORMATIONS),natalArtifacts:ids(NATAL_ARTIFACTS),spirits:ids(SPIRITS),
 meridians:ids(MERIDIANS),primaryMeridians:[...PRIMARY_MERIDIAN_IDS],extraordinaryMeridians:[...EXTRAORDINARY_MERIDIAN_IDS],sects:ids(SECTS),
 storyQuests:STORY_QUESTS.map(x=>x.id).sort(),sideStoryQuests:SIDE_QUESTS.map(x=>x.id).sort(),storyNpcs:STORY_NPCS.map(x=>x.id).sort(),areas:ids(AREAS),enemies:ids(ENEMIES),professions:ids(JOBS),recipes:ids(RECIPES),
 cultivationPills:CULTIVATION_PILLS.map(x=>x.id).sort(),pillRecipes:Object.values(RECIPES).filter(r=>CULTIVATION_PILLS.some(p=>p.id===r.output)).map(x=>x.id).sort(),
 tradeProducts:ids(catalog),herbs:HERBS.map(x=>x.id).sort(),ores:ORES.map(x=>x.id).sort(),professionToolDefinitions:TOOLS.map(x=>x.id).sort()
};
const count=Object.fromEntries(Object.entries(registry).map(([kind,list])=>[kind,list.length]));
count.activeStatConsumers=new Set(STAT_CATALOG.filter(x=>x.consumer).map(x=>x.consumer)).size;
count.deferredStatDefinitions=count.stats-count.activeStats;
count.itemIds=new Set([...registry.gearTemplates,...registry.stackItems]).size;
count.storyChapters=new Set(STORY_QUESTS.map(q=>q.realm)).size;
count.cultivationPillGradeCombinations=count.cultivationPills*6;
const assets=[];
for(const p of await walk(path.join(root,'dist/assets'))){const bytes=await fs.readFile(p);assets.push({path:path.relative(root,p),bytes:bytes.length,sha256:sha(bytes),kind:/\.(png|webp)$/.test(p)?'raster_image':p.endsWith('.woff')?'font':'license_text'})}
const iconSource=await fs.readFile(path.join(root,'dist/ui/icons.js'),'utf8');
const iconIds=[...iconSource.matchAll(/^  ([A-Za-z][A-Za-z0-9]*): /gm)].map(x=>x[1]);
const manifest=await readJson('dist/asset-manifest.json');
const staleManifest=[];
for(const entry of manifest?.entries||[]){try{const bytes=await fs.readFile(path.join(root,'dist',entry.path.replace(/^\.\//,'')));if(sha(bytes)!==entry.sha256)staleManifest.push(entry.id)}catch{staleManifest.push(entry.id)}}
const inventory={schemaVersion:1,generatedAt:new Date().toISOString(),baselineRecoverySha:'7db9ea91d49ef0a222690a77093af7d716eb280b',version:VERSION,saveVersion:SAVE_VERSION,databaseVersion:DATABASE_VERSION,sourceDefinition:'Sorted dist relative paths and bytes, excluding server/, .openai/ and qa-* at every level; path + NUL + bytes + NUL.',sourceStart,
 count,registry,statConsumers:STAT_CATALOG.filter(x=>x.consumer).map(({id,consumer})=>({id,consumer})),
 assets:{files:assets,rasterImages:assets.filter(x=>x.kind==='raster_image').length,fonts:assets.filter(x=>x.kind==='font').length,inlineSvgGlyphs:iconIds.length,inlineSvgIds:iconIds,bannerMappings:ART_BANNERS,shellManifestEntries:manifest?.entries?.length??null,staleManifestEntries:staleManifest,licenseBoundary:'Repository asset provenance plus font-license.txt; no assertion of new external image licenses. JS/CSS manifest entries are not distinct art assets.'},
 absentMasterCatalogs:{authoredTrials:110,professionToolSlots:24},
 partialMasterCatalogs:{npcRegistry:{actual:count.storyNpcs,target:200},mainStoryQuests:{actual:count.storyQuests,target:220},sideQuests:{actual:count.sideStoryQuests,target:330}},
 countBoundary:'Runtime exports counted after module initialization. Grade combinations, aliases, generated UI frames, manifest source files and design-only CSV rows do not become additional gameplay item or art IDs.'};

const P=(id,name,depends,status,implemented,validated,deferred,paths,evidence)=>({id,name,depends,status,fullSpecificationAccepted:false,implemented,validated,deferred,paths,evidence});
const progression='docs/master-v32/PROGRESSION_QA.json';
const story='docs/master-v32/R17_QA.json';
const combat='docs/master/R02_R03_R04_R08_IMPLEMENTATION.md';
const ui='docs/master-v32/UI_RENDER_QA.json';
const browser='docs/master-v32/BROWSER_QA.json';
const economy='docs/master-v32/ECONOMY_FOCUSED_QA.json';
const packages=[
 P('R01','Kiểm kê runtime',[],'BASELINE_RECOVERED_LOCAL_CHECKS',
  ['Phục hồi import closure từ nguồn recovery và 5 module dữ liệu Bách Nghệ; thống nhất version runtime/package.', 'Có kiểm kê ID từ export thật và SHA-256 file asset; build giữ dist là nguồn.'],
  ['Node import toàn bộ game/UI, render và HTTP file đã có kết quả riêng; không dùng catalog tĩnh thay startup.'],
  ['CI và boot browser theo SHA commit cuối; xác minh Preview sau build.'],
  ['package.json','dist/game/trades/materials.js','dist/game/trades/remedies.js','dist/game/trades/sigils.js','dist/game/trades/supplies.js','dist/game/trades/merchants.js','scripts/check-source.mjs'],[ui]),
 P('R02','300 thuộc tính',['R01'],`RUNTIME_PARTIAL_${count.activeStatConsumers}_CONSUMERS`,
  [`300 định nghĩa có ID, ${count.activeStatConsumers} consumer hoạt động, ${count.deferredStatDefinitions} consumer deferred.`, 'Ledger mới có source/target/scope/expiry; add trước multiplyBps; alias/dedup/cap, không cộng lại nguồn legacy.'],
  ['Unit test duplicate, overflow, filter owner/expiry, alias và stats adapter.'],
  [`${count.deferredStatDefinitions} consumer còn lại, nguồn nhận và ma trận tương tác đầy đủ 300 stat.`],
  ['dist/game/master/stat-catalog.js','dist/game/master/modifiers.js','dist/game/stats.js','tests/master-combat-power.test.js'],[combat]),
 P('R03','Engine lực chiến',['R02'],'SHADOW_IMPLEMENTED',
  ['Chạy combat thật trên clone: 4 DPS scenario và EHP, tối đa 60 giây mô phỏng.', 'K calibration theo realm; delta toàn state; đánh dấu censored/lowerBound; UI gọi diễn võ theo yêu cầu.'],
  ['Seed lặp, clone không đổi input; benchmark CPU Node có metadata, không phải FPS browser.'],
  ['Chưa thay LC chính hoặc bộ tối ưu Quick bằng LC shadow; chưa hiệu chỉnh mọi build/realm; cache delta theo revision chưa hoàn chỉnh.'],
  ['dist/game/master/power.js','dist/ui/master-views.js','scripts/master-power-benchmark.mjs','tests/master-combat-power.test.js'],[combat,'docs/master/evidence/power-benchmark.json']),
 P('R04','20 đối thủ',['R02','R03'],'BATTLE_CORE_IMPLEMENTED',
  ['Formation 1–20 với ID instance, capSnapshot, slot triệu hồi trong cap và target snapshot.', 'AoE tổng D×N^0.65; root 32 effect/depth 4; shared cap cho hunt, save validator và UI.', 'Mốc mới theo realm/chương/thắng quy mô trước; giữ quyền legacy.'],
  ['Cap 1–20, dead target, frame partition, nhận thưởng một lần và fixture V0.2 legacy.'],
  ['59 enemy tới mục tiêu 300; authoring wave mới; browser/performance mobile.', 'LC shadow chỉ tham khảo, không dùng như cổng bắt buộc trong đợt này.'],
  ['dist/game/combat.js','dist/game/encounters.js','dist/game/master/battle-unlocks.js','dist/game/hunt.js','dist/game/validate-adventure.js','tests/master-combat-power.test.js'],[combat]),
 P('R05','Một chạm',['R02','R03'],'SAFE_ACTION_CORE_IMPLEMENTED',
  ['Các action đã đăng ký dùng cùng handler manual/quick/auto/offline; preview clone, budget/reserve/revision và receipt.', 'Batch 1–100, thứ tự deterministic, loại thao tác phá hủy/ngẫu nhiên khỏi Quick mặc định.'],
  ['Stress 100 bước, retry sau eviction, ID collision, protected stack, reserve và cancel/reentry.'],
  ['Các controller legacy chưa chuyển hết vào shared contract; không tuyên bố mọi thao tác đã hợp nhất.', 'Đánh giá tối ưu theo LC shadow đã calibrated; browser tương tác và mọi action family còn thiếu.'],
  ['dist/game/master/actions.js','dist/game/master/progression.js','dist/ui/master-views.js','tests/master-action-review.test.js'],[economy]),
 P('R06','UI thống nhất',['R03','R04','R05'],'UI_PARTIAL_BROWSER_BLOCKED',
  ['5 tab di động; 6 stat chính; thanh LC/nâng nhanh, ngân sách, Đan Các, mốc chiến trận/chương truyện.', 'Import preview trước ghi; rate/crit hiển thị theo buff thật; control năng lượng/sửa khôi, hồn lực; fallback màu nhật ký; quest đầu khởi tạo trước save.'],
  ['Node render 19 route và các phân mục, escape tên, đọc UI không sửa state; 50 kiểm tra render/import/HTTP.'],
  ['Viewport 360/390/768/1366, landscape, keyboard, hit target 44px, reduced motion và accessibility trong browser.', 'Owner card/detail drawer chưa đồng nhất toàn bộ hệ thống.'],
  ['dist/ui/views.js','dist/ui/master-views.js','dist/ui/companions-views.js','dist/ui/systems-views.js','dist/master.css','dist/app.js','qa/master-browser.mjs'],[ui,browser,'docs/master-v32/BROWSER_ENVIRONMENT.json']),
 P('R07','Trang bị',['R02','R05'],'EQUIPMENT_PARTIAL_RUNTIME',
  ['112 template, 30 ô nhân vật, 4 ô thú và 4 ô khôi; giữ ID/owner.', 'Quick Equip/cleanGear giữ locked/favorite/preset; transfer có preview/confirm/receipt, nguồn về +0.', 'Quick enhance/refine đếm lần thử đúng ở gần cap; debit lò rèn dùng take/protectedStack giữ quality lots.'],
  ['6 test equipment/UI mới cùng progression/v049: tổng lượt 31 PASS, không skip.', 'Quote stale, đổi slot, protected target/material, retry, cap và lô phẩm chất.'],
  ['Catalog đồ đồng hành 80 pilot chưa có recipe hợp lệ nên chưa bật; chưa đủ mục tiêu 1000 item, 16 loại nâng cấp, 24 ô nghề hoặc owner slots mới.'],
  ['dist/game/equipment.js','dist/game/items.js','dist/game/bag.js','dist/ui/adventure-actions.js','dist/ui/adventure-views.js','tests/master-equipment-ui.test.js'],[progression,'docs/master-v32/PROGRESSION_IMPLEMENTATION.md']),
 P('R08','Kỹ năng',['R02','R04','R05'],'SKILL_CATALOG_PARTIAL',
  ['71 kỹ năng thực: 11 cơ bản + 60 đạo thuật; resource/target/cooldown giữ handler thật.', 'Contract root hiệu ứng và AoE được áp dụng trong combat mới; giữ trận legacy.'],
  ['Registry, mana/cooldown, root/depth và combat partition đã có test.'],
  ['529 kỹ năng tới mục tiêu 600; 12 pilot chưa có mapping runtime; ownerTypes/8 cơ chế và XP formula mới chưa đầy đủ.'],
  ['dist/game/arts.js','dist/game/adventure.js','dist/game/master/skill-contract.js','dist/game/combat.js','tests/master-combat-power.test.js'],[combat]),
 P('R09','Tam Thập Linh Đan',['R01','R02','R05'],'PILL_CORE_IMPLEMENTED_BALANCE_OPEN',
  ['30 ID ổn định, 6 grade/180 tổ hợp, fixed/rate/crit đúng realm; poison, resistance và rational carry.', 'AUTO opt-in, reserve/rare protection; recipe thật và queue escrow; expiry theo thời gian tu luyện.'],
  ['14 test đan gồm 180 tổ hợp thực thi, BigInt, counter cap5, reject không debit, batch/step và receipt eviction.', 'Profile 7 ngày tự kiếm chế 13 đan = 6 dùng + 6 bán + 1 Hoàn mỹ giữ lại; không cấp tài nguyên.'],
  ['Mục tiêu giảm thời gian tiến cảnh không quá 35% chưa xác nhận; matched baseline và cung ứng dài hạn; V4 dùng đan thấp realm vẫn hoãn.'],
  ['dist/game/master/pill-catalog.js','dist/game/master/pills.js','dist/game/trades/production.js','dist/game/engine.js','tests/master-pills-economy.test.js'],[economy,'docs/master-v32/ALCHEMY_APPRENTICE_7D.json','docs/master-v32/ECONOMY_REVIEW.md']),
 P('R10','Linh thú/huyết mạch',['R07','R08'],'COMPANION_PARTIAL_RUNTIME',
  ['44 thú giữ ID/gate cũ, unlockRealm thật, 4 slot hiện hữu.', 'Qi dùng integer carry, không lệch tick nhỏ; chi vật liệu qua take, chỉ đổi/bồi dưỡng ngoài trận.'],
  ['Partition, owner/gate, locked material và save v8; contribution không cộng tăng trưởng lần hai.'],
  ['6 slot mục tiêu, bloodline/evolution tách biệt và catalog vật phẩm thú mới.'],
  ['dist/game/companions.js','dist/ui/companions-views.js','tests/master-progression.test.js'],[progression]),
 P('R11','Khôi lỗi',['R07','R08'],'PUPPET_PARTIAL_RUNTIME',
  ['16 khôi, 4 bộ phận; energy 0–1000, durability; skill trả 5 energy/1 durability.', 'Hồi 2 energy/s có carry; nạp/sửa trả tài nguyên thật; thiếu energy chặn active, giữ passive.'],
  ['No minimum tick grant, repair/recharge bounds/cost, active-only consumption và save.'],
  ['6 slot mục tiêu, catalog core/parts mới và cân bằng sink dài hạn.'],
  ['dist/game/companions.js','dist/game/combat.js','dist/ui/companions-views.js','tests/master-progression.test.js','tests/master-combat-power.test.js'],[progression,combat]),
 P('R12','Chiến linh',['R07','R08'],'SPIRIT_PARTIAL_RUNTIME',
  ['5 chiến linh hiện hữu; soul chung 0–100, skill trả 10, cooldown ít nhất 8s.', 'Swap/open không reset soul; hồi 1/s có carry, soulCrystal hồi tối đa 50.'],
  ['Owner active, cap/carry, swap không refill, combat resource và passive.'],
  ['6 slot chiến linh, trigger/link hoàn chỉnh và toàn bộ ma trận counter/root.'],
  ['dist/game/systems.js','dist/game/combat.js','dist/ui/systems-views.js','tests/master-progression.test.js','tests/master-combat-power.test.js'],[progression,combat]),
 P('R13','Pháp bảo/trận pháp',['R07','R08'],'AURA_ARTIFACT_PARTIAL_RUNTIME',
  ['12 trận pháp, 8 pháp bảo riêng; aura chỉ từ formation sở hữu, tách namespace item relic.', 'Active formation trả 2 MP, artifact trả 3 MP; đổi ngoài trận, giữ passive khi thiếu upkeep.'],
  ['Ownership, upkeep chỉ khi proc thật, không debit lúc inactive.'],
  ['4 slot mỗi loại, nhóm aura highest-only tổng quát và catalog hỗ trợ mới.'],
  ['dist/game/companions.js','dist/game/combat.js','dist/game/synergy.js','tests/master-combat-power.test.js'],[progression,combat]),
 P('R14','Đạo thể/kinh mạch',['R02','R05'],'TWENTY_MERIDIAN_CORE_IMPLEMENTED',
  ['20 tuyến gồm 12 chính kinh và 8 kỳ mạch legacy; DAG/gate/cost theo depth.', 'Dùng chung offer/perform và candidate Quick; Chu Thiên vẫn kiểm đúng 8 ID cũ đạt tầng3.'],
  ['DAG không vòng, không bypass, cost/debit chất lượng, mở mạch9 không mất bonus legacy.'],
  ['Đạo thể/linh căn mở rộng giữ adapter legacy; không có thêm full catalog ngoài các tuyến đã giao.'],
  ['dist/game/traits.js','dist/game/dao-play.js','dist/game/dao-rules.js','dist/game/master/progression.js','tests/master-progression.test.js','tests/dao.test.js'],[progression]),
 P('R15','Bách Nghệ/kinh tế',['R07','R09'],'ECONOMY_PARTIAL_VALIDATION',
  ['8 nghề, 277 recipe runtime gồm 30 recipe đan mới, 30 dược liệu và 20 quặng.', 'Queue escrow/claim, chi phí/thời gian dương, luật material protection và phẩm chất.'],
  ['34 focused tests; ledger/cost/retry; profile tự kiếm ngày1/7/30/90 và profile học đan 7 ngày có kết quả.', 'Bằng chứng 90 ngày có source đổi trong lúc chạy, không dùng cho release exact-SHA.'],
  ['24 tool slots chưa có (8 tool definitions không phải24 slot).', 'Mọi vòng kinh tế, toàn bộ build/độ khó và pacing35% chưa xác nhận; chạy lại mô phỏng sau freeze.'],
  ['dist/game/trades/production.js','dist/game/trades/market.js','dist/game/trades/state.js','dist/game/trades/time.js','scripts/master-economy-review.mjs','scripts/master-alchemy-apprentice.mjs'],[economy,'docs/master-v32/ECONOMY_EVIDENCE.json','docs/master-v32/ALCHEMY_APPRENTICE_7D.json']),
 P('R16','Sơn Hà/tông môn',['R04','R15'],'WORLD_CATALOG_PARTIAL',
  ['11 vùng/241 enemy runtime giữ ID; 10 tông môn gồm5 legacy+5 mới có gate/consumer thật.', 'Mốc đội hình/chương gắn vào world/enemy hiện hữu.'],
  ['10 sect gate, 11 chapter reachability và target FK; battle/hunt có contract cap.'],
  ['44 vùng để đạt55; 110 trial catalog chưa có; pilot11 trial chưa kích hoạt thưởng.'],
  ['dist/game/world.js','dist/game/systems.js','dist/game/hunt.js','dist/game/master/story.js','tests/master-progression.test.js'],[progression,combat]),
 P('R17','Cốt truyện/đồ giám',['R16'],'R17_CATALOG_COMPLETE_QA_PENDING',
  [`${count.storyQuests} main/${count.sideStoryQuests} side/${count.storyNpcs} NPC có mục tiêu, hội thoại và handler thật; 44 main và 22 side pilot giữ ID.`, `11 chương có20 main và30 side mỗi chương; endpoint .20 qua metadata, giữ quyền cũ. Thưởng trọn đời ${STORY_REWARD_BUDGET}LT main +${SIDE_REWARD_BUDGET}LT side; save8/DB3 giữ nguyên, storyv3 đọc được v1/v2 và giữ quyền chương cũ.`],
  ['DAG, catalog references, one-time reward, delivery, NPC replay, receipt và fixture v1/v2 có test; kết quả phải đối chiếu CI đúng SHA. R17_QA.json chỉ là bằng chứng lô 01-03.'],
  [`Còn ${220-count.storyQuests} main, ${330-count.sideStoryQuests} side, ${200-count.storyNpcs} NPC; cân bằng tự kiếm dài hạn, browser/PWA và CI đúng SHA chưa được thay thế bằng Node tests.`, 'Chưa xác nhận phát hành; các gate browser, PWA và cân bằng tự kiếm vẫn cần bằng chứng.'],
  ['dist/game/master/story.js','dist/game/master/story-content.js','dist/game/master/story-r17-full.js','dist/game/master/battle-unlocks.js','dist/game/master/actions.js','dist/game/storage.js','dist/ui/master-views.js','tests/master-story-r17.test.js','tests/master-story-ui.test.js','tests/master-story-v3.test.js'],[story,'docs/master-v32/R17_FULL_IMPLEMENTATION.md']),
 P('R18','Mỹ thuật',['R01'],'EXISTING_ASSETS_RESTORED_PARTIAL',
  ['File ảnh/font có thật; inline SVG fallback và frame rarity tái dùng; banner lazy loading.', 'Shell manifest từ byte thật có path/hash/provenance; cache version theo nội dung.'],
  ['HTTP mọi file runtime và5 image source đang render không404; asset byte/hash nằm trong inventory.'],
  ['Mục tiêu3200 art chưa có;690 ID manifest thiết kế không phải690 file.', 'Không khẳng định license ngoại sinh mới; cần browser/PWA update và asset mapping mọi catalog tương lai.'],
  ['dist/assets','dist/asset-manifest.json','dist/ui/art.js','dist/ui/icons.js','dist/sw.js','scripts/prepare-shell.mjs'],[ui,'docs/master-v32/RUNTIME_INVENTORY.json']),
 P('R19','AUTO/offline/save',['R04','R05','R07','R08','R09','R10','R11','R12','R13','R14','R15','R17','R18'],'PERSISTENCE_CORE_BROWSER_PENDING',
  ['Savev8/DB3, writer lease+epoch+nonce, transaction save/backup/receipt, import preview/recovery.', 'Giữ raw migration và unknown extension; chặn future schema; canonical carry; bounded settlement cùng handler.'],
  ['14 independent Node contract tests: carry/future/roundtrip/lease helper, simulated transactional retry và timed rate/ATK/HP expiry.', '42/42 trong lượt combat/save/squad/turns/dao cuối; action/pill/companion partition có bằng chứng riêng; IndexedDB thực do tích hợp cuối bổ sung, không suy từ test double.'],
  ['Browser nhiều tab/crash/quota/abort/raw archive readback và PWA/account isolation.', 'Timed modifier đã có test batch/step và không hồi máu khi hết hạn; CI đúng SHA cuối vẫn cần chạy.'],
  ['dist/game/storage.js','dist/game/save-session.js','dist/game/settle.js','dist/game/engine.js','tests/master-save-contract.test.js'],['docs/master/R19_INDEPENDENT_REVIEW.md',economy,progression,browser]),
 P('R20','QA/Preview',['R06','R19'],'QA_IN_PROGRESS_NOT_RELEASE_ACCEPTED',
  ['Có test runtime theo lane, báo cáo kinh tế/CPU và script UI render/browser.', 'Workflow kiểm test/lint/build và build Preview; dữ liệu QA chỉ synthetic.'],
  ['Các evidence tại mỗi lane là local working-tree hoặc source hash ghi rõ; không thay required CI exact SHA.'],
  ['CI xanh đúng commit cuối; Preview live smoke/auth; thiết bị/browser/PWA/FPS; gate A–I còn mở.', 'Không suy diễn quyền hoặc trạng thái Beta/STABLE từ kết quả local.'],
  ['.github/workflows/ci.yml','scripts/build-preview.mjs','qa/master-browser.mjs','docs/master-v32'],[ui,browser,economy,progression,combat])
];

const sourceEnd=await digest();inventory.sourceEnd=sourceEnd;inventory.sourceStable=sourceStart.sha256===sourceEnd.sha256;
const reports={};
for(const relative of [ui,browser,economy,progression,story,'docs/master-v32/ECONOMY_EVIDENCE.json','docs/master-v32/ALCHEMY_APPRENTICE_7D.json']){
 const x=await readJson(relative);reports[relative]=x?{available:true,status:x.status||x.sourceStability||x.sourceStatus||'REPORT_AVAILABLE',source:x.sourceEnd||x.sourceDigestEnd||x.source||null,counts:x.results||x.counts||(x.checks?{pass:x.checks.filter(c=>c.status==='PASS').length,fail:x.checks.filter(c=>c.status==='FAIL').length}:x.tests?{tests:x.tests,passed:x.passed,failed:x.failed}:null)}:{available:false};
}
const matrix={schemaVersion:1,generatedAt:inventory.generatedAt,project:'Phàm Giới Vạn Tượng',specification:'Master V3.2 integration following V3.0/V3.1',runtimeVersion:VERSION,overallStatus:'INTEGRATED_DEVELOPMENT_PARTIAL_NOT_RELEASE',source:sourceEnd,sourceStableDuringInventory:inventory.sourceStable,completeSpecificationPackages:0,packagesWithImplementation:packages.length,releaseGate:'NOT_ACCEPTED_BY_THIS_REPORT',counts:count,reports,packages,
 targetGaps:[{kind:'itemIds',target:1000,actual:count.itemIds,remaining:1000-count.itemIds},{kind:'skills',target:600,actual:count.skills,remaining:600-count.skills},{kind:'artAssets',target:3200,actualRasterFiles:inventory.assets.rasterImages,inlineSvgGlyphs:iconIds.length,remaining:null,note:'No one-to-one authored art catalog; reused glyphs/frames and source manifest files are not3200 assets.'},{kind:'enemyIds',target:300,actual:count.enemies,remaining:300-count.enemies},{kind:'npcCatalog',target:200,actual:count.storyNpcs,remaining:200-count.storyNpcs,note:'Authored R17 NPC records with dialogue and interaction; legacy market characters remain separate.'},{kind:'mainStoryQuests',target:220,actual:count.storyQuests,remaining:220-count.storyQuests},{kind:'sideStoryQuests',target:330,actual:count.sideStoryQuests,remaining:330-count.sideStoryQuests},{kind:'authoredWorldTrials',target:110,actual:0,remaining:110,note:'Existing Dao-heart/tower systems are not110 authored Master world trials.'},{kind:'areas',target:55,actual:count.areas,remaining:55-count.areas}],
 interpretation:['Implemented describes executable behavior in this working tree. Validated lists the actual observed subset and its evidence. Deferred lists the remaining specification work.','No package is marked full-specification accepted by this inventory. Counts do not measure development effort or replace gameplay acceptance.','A report hash may be earlier than this inventory; only the frozen integration report can bind all required gates to a commit.']};
await fs.mkdir(out,{recursive:true});
await fs.writeFile(path.join(out,'RUNTIME_INVENTORY.json'),JSON.stringify(inventory,null,2)+'\n');
await fs.writeFile(path.join(out,'PACKAGE_STATUS.json'),JSON.stringify(matrix,null,2)+'\n');
const textCell=x=>String(x).replaceAll('|','\\|').replaceAll('\n',' ');
const line=parts=>'| '+parts.map(textCell).join(' | ')+' |';
let md='# Master V3.2 — ma trận triển khai 20 gói\n\n';
md+='**Trạng thái: bản tích hợp phát triển, còn thiếu phạm vi và nghiệm thu. Không phải 20/20 hoàn tất.** Mỗi gói đã có phần thực thi hoặc công cụ hỗ trợ, nhưng báo cáo này không chứng nhận bất kỳ gói nào đạt toàn bộ specification.\n\n';
md+='Runtime `'+VERSION+'`, save `'+SAVE_VERSION+'`, DB `'+DATABASE_VERSION+'`. Kiểm kê source `'+sourceEnd.sha256+'` ('+sourceEnd.files+' file dưới dist); nguồn '+(inventory.sourceStable?'không đổi':'đã đổi')+' trong lúc kiểm kê. Đây là hash file, không phải kết quả CI trên commit.\n\n';
md+='## Catalog đang chạy\n\n| Nhóm | Runtime thực | Mục tiêu/giới hạn |\n|---|---|---|\n';
for(const row of [
 ['Thuộc tính',`${count.stats} định nghĩa; ${count.activeStatConsumers} consumer`,`${count.deferredStatDefinitions} chưa có consumer`],
 ['Vật phẩm',`${count.itemIds} ID = ${count.gearTemplates} gear + ${count.stackItems} stack`, '1000 mục tiêu; không nhân ID theo grade'],
 ['Kỹ năng',`${count.skills} = ${count.basicSkills} cơ bản + ${count.arts} đạo thuật`,'600 mục tiêu'],
 ['Slot trang bị',`${count.characterSlots} nhân vật; ${count.petSlots} thú; ${count.puppetSlots} khôi`,'6 slot mỗi owner thú/khôi/linh, 4 trận/pháp bảo, 24 tool slot chưa đủ'],
 ['Đồng hành',`${count.beasts} thú; ${count.puppets} khôi; ${count.spirits} chiến linh; ${count.formations} trận; ${count.natalArtifacts} pháp bảo`,'Giữ ID legacy; catalog owner mới chưa hoàn chỉnh'],
 ['Kinh mạch / tông môn',`${count.meridians} =12+8; ${count.sects} tông môn`,'Không tặng tiến độ khi import'],
 ['Thế giới',`${count.areas} vùng; ${count.enemies} địch`,'55 vùng; 300 địch; 110 trial; 200 NPC mục tiêu'],
 ['Cốt truyện',`${count.storyQuests} chính +${count.sideStoryQuests} phụ / ${count.storyChapters} chương; ${count.storyNpcs} NPC; lifetime${STORY_REWARD_BUDGET+SIDE_REWARD_BUDGET}LT`,'220 chính +330 phụ; legacy mq không dùng để lấp số'],
 ['Đan / nghề',`${count.cultivationPills} đan ×6 grade; ${count.pillRecipes} recipe đan; ${count.professions} nghề; ${count.recipes} recipe tổng`,'24 tool slots chưa có; 8 tool definitions không phải slot'],
 ['Mỹ thuật',`${inventory.assets.rasterImages} file ảnh, ${inventory.assets.fonts} font, ${iconIds.length} glyph SVG inline`,'3200 asset mục tiêu; file JS/CSS trong shell không phải art']
 ])md+=line(row)+'\n';
md+='\nToàn bộ ID, consumer, file asset/hash nằm trong [RUNTIME_INVENTORY.json](RUNTIME_INVENTORY.json). Bộ [PACKAGE_STATUS.json](PACKAGE_STATUS.json) chứa dependency, đường dẫn mã và giới hạn theo gói. Kiểm kê được tái tạo bằng `node scripts/master-package-inventory.mjs`.\n\n';
md+='## Trạng thái từng gói\n\n| Gói | Đã thực thi | Đã kiểm chứng | Còn thiếu |\n|---|---|---|---|\n';
for(const p of packages)md+=line([p.id+' '+p.name,p.implemented.join(' '),p.validated.join(' '),p.deferred.join(' ')])+'\n';
md+='\n## Nơi đọc mã và bằng chứng\n\n';
for(const p of packages)md+='### '+p.id+' — '+p.status+'\n\nPhụ thuộc: '+(p.depends.join(', ')||'không')+'.\n\nMã: '+p.paths.map(v=>'`'+v+'`').join(', ')+'.\n\nBằng chứng: '+p.evidence.map(v=>'`'+v+'`').join(', ')+'.\n\n';
md+='## Các giới hạn khi nghiệm thu\n\n- Node render/HTTP kiểm tra chuỗi HTML, module và file; không đo layout, overflow, thao tác, accessibility hoặc IndexedDB trong browser. Browser local bị chặn do thiếu binary và CDN tải chuẩn trả HTTP 403.\n- LC mới ở chế độ shadow, chưa thay công thức LC chính/Quick; yêu cầu LC bắt buộc cho unlock mới chưa kích hoạt.\n- 90 ngày kinh tế có source đổi trong lúc chạy; profile học đan 7 ngày chế 13 viên = 6 dùng + 6 bán + 1 Hoàn mỹ giữ lại, nhưng chưa chứng minh pacing ≤35%.\n- Không tạo ID giả để đạt 1000 item / 600 skill / 3200 asset / 300 enemy / 200 NPC / 220 main / 330 side / 110 trial / 55 area. Các pilot 80 gear / 12 skill / 11 trial chưa đủ contract được giữ ngoài runtime. R17 đủ mục tiêu main/side/NPC; các catalog khác còn thiếu tiếp tục ghi riêng.\n- CI đúng SHA, Preview thật, kiểm mobile/PWA, crash/quota/two-tab và gate phát hành phải nằm trong checkpoint tích hợp cuối. Chứng cứ ở đây không tự mở Beta hoặc STABLE.\n';
await fs.writeFile(path.join(out,'PACKAGE_STATUS.md'),md);
console.log(JSON.stringify({files:['RUNTIME_INVENTORY.json','PACKAGE_STATUS.json','PACKAGE_STATUS.md'],source:sourceEnd,counts:count,fullSpecAccepted:0,packages:packages.length,staleManifest:staleManifest.length}));
