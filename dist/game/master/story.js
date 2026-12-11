// R17 keeps the V3.2 pilot records intact and adds authored content in batches.
import {AREAS,ENEMIES} from '../world.js';
import {log} from '../adventure.js';
import {GOODS} from '../items.js';
import {protectedStack} from '../bag.js';
import {take} from '../trades/state.js';
import {STORY_MAIN_EXPANSION,STORY_SIDE_QUESTS,STORY_NPCS as V2_STORY_NPCS} from './story-content.js';
import {R17_MAIN_REST,R17_SIDE_REST,R17_NPC_REST,R17_CHAPTER_ENDINGS} from './story-r17-full.js';
export const STORY_NPCS=Object.freeze([...V2_STORY_NPCS,...R17_NPC_REST]);

export const LEGACY_STORY_QUESTS=Object.freeze([
 {
  "id": "v31.quest.00.01",
  "chapter": "Tiên Duyên Khởi Nguyên",
  "realm": 0,
  "areaId": "village",
  "legacyMinStage": 0,
  "prerequisite": "",
  "event": "areaEntered",
  "targetId": "village",
  "goal": 1,
  "objective": "Nhặt ngọc giản bên miếu cổ",
  "rewardStones": 10
 },
 {
  "id": "v31.quest.00.02",
  "chapter": "Tiên Duyên Khởi Nguyên",
  "realm": 0,
  "areaId": "village",
  "legacyMinStage": 0,
  "prerequisite": "v31.quest.00.01",
  "event": "enemyDefeated",
  "targetId": "wolf",
  "goal": 1,
  "objective": "Dẹp đàn Thanh Lang bảo vệ đường thuốc",
  "rewardStones": 10
 },
 {
  "id": "v31.quest.00.03",
  "chapter": "Tiên Duyên Khởi Nguyên",
  "realm": 0,
  "areaId": "village",
  "legacyMinStage": 0,
  "prerequisite": "v31.quest.00.02",
  "event": "bossDefeated",
  "targetId": "rootboar",
  "goal": 1,
  "objective": "Sơn Trư Vương giữ mảnh ngọc giản",
  "rewardStones": 10
 },
 {
  "id": "v31.quest.00.04",
  "chapter": "Tiên Duyên Khởi Nguyên",
  "realm": 0,
  "areaId": "village",
  "legacyMinStage": 0,
  "prerequisite": "v31.quest.00.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Đem ngọc giản về Thanh Vân Thôn",
  "rewardStones": 20
 },
 {
  "id": "v31.quest.01.01",
  "chapter": "Phàm Thể Thoát Thai",
  "realm": 1,
  "areaId": "forest",
  "legacyMinStage": 1,
  "prerequisite": "v31.quest.00.04",
  "event": "areaEntered",
  "targetId": "forest",
  "goal": 1,
  "objective": "Theo dấu vết gió đen",
  "rewardStones": 12
 },
 {
  "id": "v31.quest.01.02",
  "chapter": "Phàm Thể Thoát Thai",
  "realm": 1,
  "areaId": "forest",
  "legacyMinStage": 1,
  "prerequisite": "v31.quest.01.01",
  "event": "enemyDefeated",
  "targetId": "thornspider",
  "goal": 3,
  "objective": "Phá lưới độc trong rừng",
  "rewardStones": 12
 },
 {
  "id": "v31.quest.01.03",
  "chapter": "Phàm Thể Thoát Thai",
  "realm": 1,
  "areaId": "forest",
  "legacyMinStage": 1,
  "prerequisite": "v31.quest.01.02",
  "event": "bossDefeated",
  "targetId": "blackwolfking",
  "goal": 1,
  "objective": "Hắc Hùng Bá Chủ chặn đường",
  "rewardStones": 12
 },
 {
  "id": "v31.quest.01.04",
  "chapter": "Phàm Thể Thoát Thai",
  "realm": 1,
  "areaId": "forest",
  "legacyMinStage": 1,
  "prerequisite": "v31.quest.01.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Luyện thể để ổn định linh mạch",
  "rewardStones": 24
 },
 {
  "id": "v31.quest.02.01",
  "chapter": "Thanh Vân Nhập Đạo",
  "realm": 2,
  "areaId": "mountain",
  "legacyMinStage": 5,
  "prerequisite": "v31.quest.01.04",
  "event": "areaEntered",
  "targetId": "mountain",
  "goal": 1,
  "objective": "Lên núi xin truyền thừa",
  "rewardStones": 20
 },
 {
  "id": "v31.quest.02.02",
  "chapter": "Thanh Vân Nhập Đạo",
  "realm": 2,
  "areaId": "mountain",
  "legacyMinStage": 5,
  "prerequisite": "v31.quest.02.01",
  "event": "enemyDefeated",
  "targetId": "jadeacolyte",
  "goal": 3,
  "objective": "Thử kiếm cùng đệ tử tranh mạch",
  "rewardStones": 20
 },
 {
  "id": "v31.quest.02.03",
  "chapter": "Thanh Vân Nhập Đạo",
  "realm": 2,
  "areaId": "mountain",
  "legacyMinStage": 5,
  "prerequisite": "v31.quest.02.02",
  "event": "bossDefeated",
  "targetId": "woodking",
  "goal": 1,
  "objective": "Thanh Vân Yêu Hoàng thức tỉnh",
  "rewardStones": 20
 },
 {
  "id": "v31.quest.02.04",
  "chapter": "Thanh Vân Nhập Đạo",
  "realm": 2,
  "areaId": "mountain",
  "legacyMinStage": 5,
  "prerequisite": "v31.quest.02.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Giải mã phù văn linh căn",
  "rewardStones": 40
 },
 {
  "id": "v31.quest.03.01",
  "chapter": "Thái Cổ Bí Cảnh",
  "realm": 3,
  "areaId": "valley",
  "legacyMinStage": 9,
  "prerequisite": "v31.quest.02.04",
  "event": "areaEntered",
  "targetId": "valley",
  "goal": 1,
  "objective": "Lần theo dấu ngự thú vào đầm",
  "rewardStones": 28
 },
 {
  "id": "v31.quest.03.02",
  "chapter": "Thái Cổ Bí Cảnh",
  "realm": 3,
  "areaId": "valley",
  "legacyMinStage": 9,
  "prerequisite": "v31.quest.03.01",
  "event": "enemyDefeated",
  "targetId": "mossadder",
  "goal": 3,
  "objective": "Dọn bãi độc của Xà Rêu Lục",
  "rewardStones": 28
 },
 {
  "id": "v31.quest.03.03",
  "chapter": "Thái Cổ Bí Cảnh",
  "realm": 3,
  "areaId": "valley",
  "legacyMinStage": 9,
  "prerequisite": "v31.quest.03.02",
  "event": "bossDefeated",
  "targetId": "hydra",
  "goal": 1,
  "objective": "Vạn Thú Chi Vương giữ di vật",
  "rewardStones": 28
 },
 {
  "id": "v31.quest.03.04",
  "chapter": "Thái Cổ Bí Cảnh",
  "realm": 3,
  "areaId": "valley",
  "legacyMinStage": 9,
  "prerequisite": "v31.quest.03.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Mang di vật về nghiên cứu luyện đan",
  "rewardStones": 56
 },
 {
  "id": "v31.quest.04.01",
  "chapter": "Vạn Yêu Tranh Phong",
  "realm": 4,
  "areaId": "ember",
  "legacyMinStage": 13,
  "prerequisite": "v31.quest.03.04",
  "event": "areaEntered",
  "targetId": "ember",
  "goal": 1,
  "objective": "Điều tra dòng dung nham biến dị",
  "rewardStones": 36
 },
 {
  "id": "v31.quest.04.02",
  "chapter": "Vạn Yêu Tranh Phong",
  "realm": 4,
  "areaId": "ember",
  "legacyMinStage": 13,
  "prerequisite": "v31.quest.04.01",
  "event": "enemyDefeated",
  "targetId": "basaltguard",
  "goal": 3,
  "objective": "Ngăn khôi lỗi lò rèn nổi loạn",
  "rewardStones": 36
 },
 {
  "id": "v31.quest.04.03",
  "chapter": "Vạn Yêu Tranh Phong",
  "realm": 4,
  "areaId": "ember",
  "legacyMinStage": 13,
  "prerequisite": "v31.quest.04.02",
  "event": "bossDefeated",
  "targetId": "firedragon",
  "goal": 1,
  "objective": "Xích Viêm Ma Hoàng bộc phát",
  "rewardStones": 36
 },
 {
  "id": "v31.quest.04.04",
  "chapter": "Vạn Yêu Tranh Phong",
  "realm": 4,
  "areaId": "ember",
  "legacyMinStage": 13,
  "prerequisite": "v31.quest.04.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Tái lập giao kèo với linh thú",
  "rewardStones": 72
 },
 {
  "id": "v31.quest.05.01",
  "chapter": "Thần Hồn Cổ Chiến",
  "realm": 5,
  "areaId": "glacier",
  "legacyMinStage": 17,
  "prerequisite": "v31.quest.04.04",
  "event": "areaEntered",
  "targetId": "glacier",
  "goal": 1,
  "objective": "Đọc ký ức trong kính băng",
  "rewardStones": 44
 },
 {
  "id": "v31.quest.05.02",
  "chapter": "Thần Hồn Cổ Chiến",
  "realm": 5,
  "areaId": "glacier",
  "legacyMinStage": 17,
  "prerequisite": "v31.quest.05.01",
  "event": "enemyDefeated",
  "targetId": "iceknight",
  "goal": 3,
  "objective": "Phá trận hộ vệ hàn tinh",
  "rewardStones": 44
 },
 {
  "id": "v31.quest.05.03",
  "chapter": "Thần Hồn Cổ Chiến",
  "realm": 5,
  "areaId": "glacier",
  "legacyMinStage": 17,
  "prerequisite": "v31.quest.05.02",
  "event": "bossDefeated",
  "targetId": "frostwyrm",
  "goal": 1,
  "objective": "Cửu U Băng Long giữ hồn ấn",
  "rewardStones": 44
 },
 {
  "id": "v31.quest.05.04",
  "chapter": "Thần Hồn Cổ Chiến",
  "realm": 5,
  "areaId": "glacier",
  "legacyMinStage": 17,
  "prerequisite": "v31.quest.05.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Ổn định thần hồn trước khi nhập cấm địa",
  "rewardStones": 88
 },
 {
  "id": "v31.quest.06.01",
  "chapter": "Thiên Cơ Di Tích",
  "realm": 6,
  "areaId": "shadow",
  "legacyMinStage": 21,
  "prerequisite": "v31.quest.05.04",
  "event": "areaEntered",
  "targetId": "shadow",
  "goal": 1,
  "objective": "Lần theo hồn ấn đến mộ cổ",
  "rewardStones": 52
 },
 {
  "id": "v31.quest.06.02",
  "chapter": "Thiên Cơ Di Tích",
  "realm": 6,
  "areaId": "shadow",
  "legacyMinStage": 21,
  "prerequisite": "v31.quest.06.01",
  "event": "enemyDefeated",
  "targetId": "soulreaver",
  "goal": 3,
  "objective": "Đối phó Dẫn Hồn Sứ",
  "rewardStones": 52
 },
 {
  "id": "v31.quest.06.03",
  "chapter": "Thiên Cơ Di Tích",
  "realm": 6,
  "areaId": "shadow",
  "legacyMinStage": 21,
  "prerequisite": "v31.quest.06.02",
  "event": "bossDefeated",
  "targetId": "wraithking",
  "goal": 1,
  "objective": "U Minh Quỷ Đế trấn giữ cơ quan",
  "rewardStones": 52
 },
 {
  "id": "v31.quest.06.04",
  "chapter": "Thiên Cơ Di Tích",
  "realm": 6,
  "areaId": "shadow",
  "legacyMinStage": 21,
  "prerequisite": "v31.quest.06.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Thu hồi bản vẽ phong thiên",
  "rewardStones": 104
 },
 {
  "id": "v31.quest.07.01",
  "chapter": "Hư Không Liệt Biến",
  "realm": 7,
  "areaId": "sea",
  "legacyMinStage": 25,
  "prerequisite": "v31.quest.06.04",
  "event": "areaEntered",
  "targetId": "sea",
  "goal": 1,
  "objective": "Vượt biển dò địa mạch nứt",
  "rewardStones": 60
 },
 {
  "id": "v31.quest.07.02",
  "chapter": "Hư Không Liệt Biến",
  "realm": 7,
  "areaId": "sea",
  "legacyMinStage": 25,
  "prerequisite": "v31.quest.07.01",
  "event": "enemyDefeated",
  "targetId": "tidecorsair",
  "goal": 3,
  "objective": "Chặn hải tặc đoạt trận nhãn",
  "rewardStones": 60
 },
 {
  "id": "v31.quest.07.03",
  "chapter": "Hư Không Liệt Biến",
  "realm": 7,
  "areaId": "sea",
  "legacyMinStage": 25,
  "prerequisite": "v31.quest.07.02",
  "event": "bossDefeated",
  "targetId": "deepwhale",
  "goal": 1,
  "objective": "Thôn Thiên Hải Thú gây triều biến",
  "rewardStones": 60
 },
 {
  "id": "v31.quest.07.04",
  "chapter": "Hư Không Liệt Biến",
  "realm": 7,
  "areaId": "sea",
  "legacyMinStage": 25,
  "prerequisite": "v31.quest.07.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Khôi phục trận pháp dẫn đường",
  "rewardStones": 120
 },
 {
  "id": "v31.quest.08.01",
  "chapter": "Vạn Tông Hợp Đạo",
  "realm": 8,
  "areaId": "battlefield",
  "legacyMinStage": 29,
  "prerequisite": "v31.quest.07.04",
  "event": "areaEntered",
  "targetId": "battlefield",
  "goal": 1,
  "objective": "Tìm di tích liên minh cổ",
  "rewardStones": 68
 },
 {
  "id": "v31.quest.08.02",
  "chapter": "Vạn Tông Hợp Đạo",
  "realm": 8,
  "areaId": "battlefield",
  "legacyMinStage": 29,
  "prerequisite": "v31.quest.08.01",
  "event": "enemyDefeated",
  "targetId": "wardrummer",
  "goal": 3,
  "objective": "Phá chiến trận của trống sư",
  "rewardStones": 68
 },
 {
  "id": "v31.quest.08.03",
  "chapter": "Vạn Tông Hợp Đạo",
  "realm": 8,
  "areaId": "battlefield",
  "legacyMinStage": 29,
  "prerequisite": "v31.quest.08.02",
  "event": "bossDefeated",
  "targetId": "ancientmarshal",
  "goal": 1,
  "objective": "Bất Diệt Chiến Đế thử đội hình",
  "rewardStones": 68
 },
 {
  "id": "v31.quest.08.04",
  "chapter": "Vạn Tông Hợp Đạo",
  "realm": 8,
  "areaId": "battlefield",
  "legacyMinStage": 29,
  "prerequisite": "v31.quest.08.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Hợp nhất các mảnh truyền thừa",
  "rewardStones": 136
 },
 {
  "id": "v31.quest.09.01",
  "chapter": "Phàm Giới Đại Kiếp",
  "realm": 9,
  "areaId": "abyss",
  "legacyMinStage": 33,
  "prerequisite": "v31.quest.08.04",
  "event": "areaEntered",
  "targetId": "abyss",
  "goal": 1,
  "objective": "Điều tra vết nứt Thiên Uyên",
  "rewardStones": 76
 },
 {
  "id": "v31.quest.09.02",
  "chapter": "Phàm Giới Đại Kiếp",
  "realm": 9,
  "areaId": "abyss",
  "legacyMinStage": 33,
  "prerequisite": "v31.quest.09.01",
  "event": "enemyDefeated",
  "targetId": "voiddisciple",
  "goal": 3,
  "objective": "Ngăn Đệ Tử Đoạn Không phá địa mạch",
  "rewardStones": 76
 },
 {
  "id": "v31.quest.09.03",
  "chapter": "Phàm Giới Đại Kiếp",
  "realm": 9,
  "areaId": "abyss",
  "legacyMinStage": 33,
  "prerequisite": "v31.quest.09.02",
  "event": "bossDefeated",
  "targetId": "abysslord",
  "goal": 1,
  "objective": "Thiên Uyên Chi Chủ giữ phong ấn",
  "rewardStones": 76
 },
 {
  "id": "v31.quest.09.04",
  "chapter": "Phàm Giới Đại Kiếp",
  "realm": 9,
  "areaId": "abyss",
  "legacyMinStage": 33,
  "prerequisite": "v31.quest.09.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Ổn định địa mạch và chuẩn bị Thiên Kiếp",
  "rewardStones": 152
 },
 {
  "id": "v31.quest.10.01",
  "chapter": "Thiên Môn Tái Khải",
  "realm": 10,
  "areaId": "altar",
  "legacyMinStage": 37,
  "prerequisite": "v31.quest.09.04",
  "event": "areaEntered",
  "targetId": "altar",
  "goal": 1,
  "objective": "Tập hợp di vật tại Phi Thăng Đài",
  "rewardStones": 84
 },
 {
  "id": "v31.quest.10.02",
  "chapter": "Thiên Môn Tái Khải",
  "realm": 10,
  "areaId": "altar",
  "legacyMinStage": 37,
  "prerequisite": "v31.quest.10.01",
  "event": "enemyDefeated",
  "targetId": "cloudwarden",
  "goal": 3,
  "objective": "Vượt thử thách vệ binh Vân Ngọc",
  "rewardStones": 84
 },
 {
  "id": "v31.quest.10.03",
  "chapter": "Thiên Môn Tái Khải",
  "realm": 10,
  "areaId": "altar",
  "legacyMinStage": 37,
  "prerequisite": "v31.quest.10.02",
  "event": "bossDefeated",
  "targetId": "ascensionkeeper",
  "goal": 1,
  "objective": "Thiên Kiếp Hóa Thân thử đạo tâm",
  "rewardStones": 84
 },
 {
  "id": "v31.quest.10.04",
  "chapter": "Thiên Môn Tái Khải",
  "realm": 10,
  "areaId": "altar",
  "legacyMinStage": 37,
  "prerequisite": "v31.quest.10.03",
  "event": "storyChoice",
  "targetId": "chapter_end",
  "goal": 1,
  "objective": "Mở Thiên Môn kết thúc Phàm Giới",
  "rewardStones": 168
 }
].map(Object.freeze));

// Version 3 fences the expanded catalog from older v2 readers without changing saveVersion or DB schema.
export const STORY_STATE_VERSION=3;
export const STORY_QUESTS=Object.freeze([...LEGACY_STORY_QUESTS,...STORY_MAIN_EXPANSION,...R17_MAIN_REST].sort((a,b)=>a.realm-b.realm||(a.id<b.id?-1:a.id>b.id?1:0)));
export const SIDE_QUESTS=Object.freeze([...STORY_SIDE_QUESTS,...R17_SIDE_REST]);
export const ALL_STORY_QUESTS=Object.freeze([...STORY_QUESTS,...SIDE_QUESTS]);
// Endpoints are chapter metadata, not a suffix inferred by consumers. Existing
// endpoints remain historical proof for entitlements earned before a batch.
export const STORY_CHAPTERS=Object.freeze([...new Set(LEGACY_STORY_QUESTS.map(q=>q.realm))].map(realm=>{
 const rows=LEGACY_STORY_QUESTS.filter(q=>q.realm===realm),legacyEndingQuestId=rows.at(-1).id;
 return Object.freeze({realm,chapter:rows[0].chapter,firstQuestId:rows[0].id,legacyEndingQuestId,endingQuestId:R17_CHAPTER_ENDINGS[realm]});
}));
export const STORY_REWARD_BUDGET=STORY_QUESTS.reduce((sum,q)=>sum+q.rewardStones,0);
export const SIDE_REWARD_BUDGET=SIDE_QUESTS.reduce((sum,q)=>sum+q.rewardStones,0);

const QUESTS=Object.freeze(Object.fromEntries(ALL_STORY_QUESTS.map(q=>[q.id,q])));
const LEGACY_QUESTS=Object.freeze(Object.fromEntries(LEGACY_STORY_QUESTS.map(q=>[q.id,q])));
const V2_QUESTS=Object.freeze(Object.fromEntries([...LEGACY_STORY_QUESTS,...STORY_MAIN_EXPANSION,...STORY_SIDE_QUESTS].map(q=>[q.id,q])));
const V2_NPCS=Object.freeze(Object.fromEntries(V2_STORY_NPCS.map(n=>[n.id,n])));
const CHAPTERS=Object.freeze(Object.fromEntries(STORY_CHAPTERS.map(ch=>[ch.realm,ch])));
const NPCS=Object.freeze(Object.fromEntries(STORY_NPCS.map(npc=>[npc.id,npc])));
const passiveQuests=ALL_STORY_QUESTS.filter(q=>q.event==='areaEntered'||q.event==='bossDefeated'&&Object.hasOwn(LEGACY_QUESTS,q.id));
const indexed=(events)=>{
 const map=new Map();
 for(const q of ALL_STORY_QUESTS)if(events.includes(q.event)){
  if(!map.has(q.targetId))map.set(q.targetId,[]);
  map.get(q.targetId).push(q);
 }
 return map;
};
const battleQuests=indexed(['enemyDefeated','bossDefeated']),talkQuests=indexed(['npcTalked']);
const own=(o,k)=>!!o&&typeof k==='string'&&Object.hasOwn(o,k);
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
const int=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const stateOf=c=>own(c?.missions,'story')?c.missions.story:undefined;
const claimed=(s,id)=>own(s?.claimed,id)&&s.claimed[id]===true;
const progress=(s,q)=>own(s?.progress,q.id)&&int(s.progress[q.id],0,q.goal)?s.progress[q.id]:0;
const chapterEnding=q=>CHAPTERS[q.realm]?.endingQuestId===q.id;
const completionProof=(s,realm,id)=>own(CHAPTERS,realm)&&[CHAPTERS[realm].endingQuestId,CHAPTERS[realm].legacyEndingQuestId].includes(id)&&claimed(s,id)&&progress(s,QUESTS[id])===QUESTS[id].goal;
const validCompletions=(s,map)=>obj(map)&&Object.keys(map).length<=STORY_CHAPTERS.length&&Object.entries(map).every(([realm,id])=>completionProof(s,realm,id));
const validNpcs=(map,catalog=NPCS)=>obj(map)&&Object.keys(map).length<=Object.keys(catalog).length&&Object.entries(map).every(([id,value])=>own(catalog,id)&&value===true);
const endingForVersion=(ch,version)=>version===2&&ch.realm!==0?ch.legacyEndingQuestId:ch.endingQuestId;

export function storyChapterComplete(c,realm){
 if(!int(realm)||!own(CHAPTERS,String(realm)))return false;
 const s=stateOf(c),ch=CHAPTERS[realm];
 if(s?.version===1)return claimed(s,ch.legacyEndingQuestId);
 return [2,STORY_STATE_VERSION].includes(s?.version)&&own(s.completedChapters,String(realm))&&completionProof(s,String(realm),s.completedChapters[realm]);
}
const newStory=()=>({version:STORY_STATE_VERSION,progress:{},claimed:{},lastReceipt:null,lastFightNumber:-1,completedChapters:{},npcs:{}});
function checkedStory(c){
 if(!obj(c.missions))throw Error('Nhật ký nhiệm vụ chưa sẵn sàng.');
 const s=stateOf(c);
 if(s!==undefined&&!validStory(s))throw Error('Nhật ký chương truyện không hợp lệ.');
 return s;
}
function ensureStory(c){
 const s=checkedStory(c);
 if(s===undefined)return c.missions.story=newStory();
 if(s.version===STORY_STATE_VERSION)return s;
 if(s.version===2){
  // v2 already carries proof of every entitlement earned at the old endpoint.
  // Copy it verbatim; never infer new completion from a fresh .04 claim.
  const upgraded={...s,version:STORY_STATE_VERSION};
  if(!validStory(upgraded))throw Error('Không thể cập nhật nhật ký chương truyện. Bản gốc được giữ nguyên.');
  return c.missions.story=upgraded;
 }
 // A conflicting formerly unknown field is preserved by refusing migration,
 // never by overwriting its contents. Other extension fields pass through.
 if(own(s,'completedChapters')&&!validCompletions(s,s.completedChapters)||own(s,'npcs')&&!validNpcs(s.npcs,V2_NPCS))throw Error('Nhật ký có dữ liệu mở rộng chưa tương thích. Bản gốc được giữ nguyên.');
 const completedChapters={...s.completedChapters};
 for(const ch of STORY_CHAPTERS)if(claimed(s,ch.legacyEndingQuestId))completedChapters[ch.realm]=ch.legacyEndingQuestId;
 const upgraded={...s,version:STORY_STATE_VERSION,completedChapters,npcs:{...s.npcs}};
 if(!validStory(upgraded))throw Error('Không thể cập nhật nhật ký chương truyện. Bản gốc được giữ nguyên.');
 return c.missions.story=upgraded;
}
function opened(c,s,q){
 if(c.stage<q.legacyMinStage||q.prerequisite&&!claimed(s,q.prerequisite))return false;
 const ch=CHAPTERS[q.realm];
 // Preserve the original record DAG for historical saves. New chapter entry
 // uses the shared completion contract; previously claimed entries stay open.
 return q.id!==ch.firstQuestId||q.realm===0||claimed(s,q.id)||storyChapterComplete(c,q.realm-1);
}

// Presentation reads never initialize, migrate, reward, or reconcile save state.
function questStatus(c,s,q){
 const unlocked=opened(c,s,q),done=claimed(s,q.id),count=progress(s,q);
 const ready=unlocked&&!done&&(count>=q.goal||q.event==='storyChoice');
 return {...q,kind:q.kind||'main',progress:count,unlocked,claimed:done,ready,chapterEnding:chapterEnding(q)};
}
export function storyProgress(c,{kind}={}){
 const s=stateOf(c);
 return ALL_STORY_QUESTS.filter(q=>!kind||(q.kind||'main')===kind).map(q=>questStatus(c,s,q));
}
const npcAvailable=(c,npc)=>c.stage>=npc.legacyMinStage&&c.journey?.area===npc.areaId&&!c.battle&&!c.journey?.farm?.active;
export function storyNpcProgress(c){
 const s=stateOf(c);
 return STORY_NPCS.map(npc=>({...npc,available:npcAvailable(c,npc),met:own(s?.npcs,npc.id)&&s.npcs[npc.id]===true}));
}

// Called after a committed area change or battle result. Each battle serial is
// consumed once, and only defeated enemies in a victorious receipt count.
export function reconcileStory(c,now=c.lastAt){
 const s=ensureStory(c),f=c.journey?.lastFight,n=c.journey?.fights;
 for(const q of passiveQuests){
  if(claimed(s,q.id)||!opened(c,s,q))continue;
  if(q.event==='areaEntered'&&c.journey?.area===q.targetId&&(AREAS[q.targetId]?.stage??Infinity)<=c.stage)s.progress[q.id]=q.goal;
  // Only the original pilot boss objectives accept historical victory flags.
  // A newly authored encounter requires a new defeated-target receipt.
  if(q.event==='bossDefeated'&&own(LEGACY_QUESTS,q.id)&&own(c.journey?.bosses,q.targetId)&&c.journey.bosses[q.targetId])s.progress[q.id]=q.goal;
 }
 if(!f||!int(n)||n<=s.lastFightNumber)return s;
 const receipt=(typeof f.receipt==='string'?f.receipt:('legacy:'+n+':'+f.at)).slice(0,200);
 s.lastFightNumber=n;
 if(receipt===s.lastReceipt)return s;
 s.lastReceipt=receipt;
 if(f.result!=='win')return s;
 const defeated=Array.isArray(f.enemies)?f.enemies.filter(x=>x?.defeated===true&&own(ENEMIES,x.id)).slice(0,20):own(ENEMIES,f.id)?[{id:f.id}]:[];
 const counts=new Map();
 for(const enemy of defeated)counts.set(enemy.id,(counts.get(enemy.id)||0)+1);
 for(const [targetId,count] of counts)for(const q of battleQuests.get(targetId)||[]){
  if(claimed(s,q.id)||!opened(c,s,q))continue;
  s.progress[q.id]=Math.min(q.goal,progress(s,q)+count);
 }
 return s;
}

// The shared action transaction persists the marker and reward together. All
// guards precede migration; a rejected or repeated claim leaves state intact.
export function claimStoryQuest(c,id,now=c.lastAt){
 if(!own(QUESTS,id))throw Error('Chương truyện không tồn tại.');
 const q=QUESTS[id],before=checkedStory(c);
 if(claimed(before,id))return {id,claimed:false,rewardStones:0,reason:'already_claimed'};
 const row=questStatus(c,before,q);
 if(!row.ready)throw Error(!row.unlocked?'Hãy hoàn thành chương trước và đạt cảnh giới yêu cầu.':'Mục tiêu chương truyện chưa hoàn thành.');
 const stones=String(BigInt(c.stones)+BigInt(q.rewardStones));
 const s=ensureStory(c);
 // Fence any pending result before the claim unlocks its successor. One fight
 // cannot retroactively complete a quest that was locked when it occurred.
 reconcileStory(c,now);
 s.progress[id]=q.goal;s.claimed[id]=true;c.stones=stones;
 if(chapterEnding(q)&&!own(s.completedChapters,String(q.realm)))s.completedChapters[q.realm]=id;
 const message=(q.kind==='side'?'Chuyện bên đường · ':'Chương truyện · ')+q.objective+' (+'+q.rewardStones+' linh thạch).';
 log(c,'system',message,now);
 reconcileStory(c,now);
 return {id,claimed:true,rewardStones:q.rewardStones,message,chapterComplete:storyChapterComplete(c,q.realm)};
}

export function talkStoryNpc(c,id,now=c.lastAt){
 if(!own(NPCS,id))throw Error('Nhân vật chưa có trong đồ giám.');
 const npc=NPCS[id],before=checkedStory(c);
 if(!npcAvailable(c,npc))throw Error('Hãy đến đúng khu vực và kết thúc trận hoặc phiên săn trước khi trò chuyện.');
 const quests=(talkQuests.get(id)||[]).filter(q=>!claimed(before,q.id)&&opened(c,before,q)&&progress(before,q)<q.goal);
 const met=own(before?.npcs,id)&&before.npcs[id]===true;
 if(met&&!quests.length)return {id,talked:false,progressed:[],dialogue:npc.dialogue,rewardStones:0,reason:'already_met'};
 const s=ensureStory(c);s.npcs[id]=true;
 for(const q of quests)s.progress[q.id]=q.goal;
 log(c,'system','Trò chuyện cùng '+npc.name+'.',now);
 return {id,talked:true,progressed:quests.map(q=>q.id),dialogue:npc.dialogue,rewardStones:0};
}

export function deliverStoryQuest(c,id,now=c.lastAt){
 if(!own(QUESTS,id)||QUESTS[id].event!=='itemDelivered')throw Error('Nhiệm vụ không yêu cầu giao vật phẩm.');
 const q=QUESTS[id],before=checkedStory(c);
 if(claimed(before,id)||progress(before,q)===q.goal)return {id,delivered:false,items:{},rewardStones:0,reason:'already_delivered'};
 if(!opened(c,before,q))throw Error('Hãy hoàn thành nhiệm vụ trước và đạt cảnh giới yêu cầu.');
 if(c.battle||c.journey?.farm?.active||c.journey?.area!==q.areaId||q.npcId&&(!own(NPCS,q.npcId)||!npcAvailable(c,NPCS[q.npcId])))throw Error('Hãy đến đúng khu vực và kết thúc trận hoặc phiên săn trước khi giao vật phẩm.');
 if(!own(GOODS,q.targetId)||protectedStack(c,q.targetId)||c.trades?.favorite?.[q.targetId])throw Error('Vật phẩm đang khóa, yêu thích hoặc được bảo vệ.');
 if(!int(c.inventory?.[q.targetId],q.goal,999999999))throw Error('Chưa đủ vật phẩm để giao trọn yêu cầu.');
 // take() updates quantity, quality lots and alchemy marks together. Commit the
 // affected fields only after every debit and the quest marker have succeeded.
 const draft=structuredClone(c),s=ensureStory(draft);
 take(draft,q.targetId,q.goal);
 s.progress[id]=q.goal;
 if(q.npcId)s.npcs[q.npcId]=true;
 log(draft,'system','Đã giao '+q.goal+' '+GOODS[q.targetId].name+' · '+q.objective+'.',now);
 c.inventory=draft.inventory;c.trades.qualities=draft.trades.qualities;c.trades.marks=draft.trades.marks;
 c.missions.story=draft.missions.story;c.logs=draft.logs;
 return {id,delivered:true,items:{[q.targetId]:q.goal},rewardStones:0};
}

export function validStory(s){
 if(!obj(s)||!['version','progress','claimed','lastReceipt','lastFightNumber'].every(k=>own(s,k))||![1,2,STORY_STATE_VERSION].includes(s.version)||!obj(s.progress)||!obj(s.claimed)||!int(s.lastFightNumber,-1)||!(s.lastReceipt===null||typeof s.lastReceipt==='string'&&s.lastReceipt.length<=200))return false;
 const catalog=s.version===1?LEGACY_QUESTS:s.version===2?V2_QUESTS:QUESTS,capacity=Object.keys(catalog).length;
 if(Object.keys(s.progress).length>capacity||Object.keys(s.claimed).length>capacity)return false;
 if(!Object.entries(s.progress).every(([id,n])=>own(catalog,id)&&int(n,0,catalog[id].goal)&&(catalog[id].event!=='itemDelivered'||n===0||n===catalog[id].goal)))return false;
 if(!Object.entries(s.claimed).every(([id,v])=>own(catalog,id)&&v===true&&progress(s,catalog[id])===catalog[id].goal&&(!catalog[id].prerequisite||claimed(s,catalog[id].prerequisite))))return false;
 if(s.version===1)return true;
 if(!own(s,'completedChapters')||!validCompletions(s,s.completedChapters)||!own(s,'npcs')||!validNpcs(s.npcs,s.version===2?V2_NPCS:NPCS))return false;
 // A completion marker preserves entitlement across future catalog batches;
 // it must be backed by a fully claimed current or historical ending quest.
 if(!STORY_CHAPTERS.every(ch=>!claimed(s,endingForVersion(ch,s.version))||own(s.completedChapters,String(ch.realm))))return false;
 return STORY_CHAPTERS.every(ch=>ch.realm===0||!claimed(s,ch.firstQuestId)||storyChapterComplete({missions:{story:s}},ch.realm-1));
}
