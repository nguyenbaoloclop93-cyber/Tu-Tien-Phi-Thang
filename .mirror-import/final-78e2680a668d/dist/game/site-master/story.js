import {withVillageQuestText} from './village-story-copy.js';
import {withForestQuestText} from './forest-story-copy.js';
import {withMountainQuestText} from './mountain-story-copy.js';
import {withValleyQuestText} from './valley-story-copy.js';
import {withEmberQuestText} from './ember-story-copy.js';
import {withGlacierQuestText} from './glacier-story-copy.js';
import {withShadowQuestText} from './shadow-story-copy.js';
import {withSeaQuestText} from './sea-story-copy.js';
import {withBattlefieldQuestText} from './battlefield-story-copy.js';
import {withAbyssQuestText} from './abyss-story-copy.js';
import {withAltarQuestText} from './altar-story-copy.js';
import {missionReward} from './mission-rewards.js';
// Authored V3.2 chapter pilot. Stable quest IDs are retained from the design catalog.
import {AREAS,ENEMIES} from '../world.js';
import {log} from '../adventure.js';
import {reconcileCampaign} from './campaign.js';
import {STORY_STATE_VERSION,STORY_CHAPTERS,storyChapterComplete,validChapterProofs,upgradeStoryPolicy} from './chapter-policy.js';
export {STORY_STATE_VERSION,STORY_CHAPTERS,storyChapterComplete};

export const STORY_QUESTS=Object.freeze([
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
].map(q=>Object.freeze(withAltarQuestText(withAbyssQuestText(withBattlefieldQuestText(withSeaQuestText(withShadowQuestText(withGlacierQuestText(withEmberQuestText(withValleyQuestText(withMountainQuestText(withForestQuestText(withVillageQuestText(q))))))))))))));

const QUESTS=Object.freeze(Object.fromEntries(STORY_QUESTS.map(q=>[q.id,q])));
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=a&&n<=b;

export const STORY_REWARD_BUDGET=2450;
const newStory=()=>({version:STORY_STATE_VERSION,progress:{},claimed:{},lastReceipt:null,lastFightNumber:-1,completedChapters:{}});
function ensureStory(c){
 if(!c.missions)throw Error('Nhật ký nhiệm vụ chưa sẵn sàng.');
 if(c.missions.story&&!validStory(c.missions.story,c.missions.campaign))throw Error('Nhật ký chương truyện không hợp lệ.');
 if(!c.missions.story)c.missions.story=newStory();
 return upgradeStoryPolicy(c);
}
const opened=(c,s,q)=>c.stage>=q.legacyMinStage&&(!q.prerequisite||s?.claimed?.[q.prerequisite]===true)
 &&(q.realm===0||q.id!==STORY_CHAPTERS[q.realm].firstQuestId||s?.claimed?.[q.id]===true||storyChapterComplete(c,q.realm-1));

// Presentation reads never initialize, reward, or reconcile save state.
export function storyProgress(c){
 const s=c.missions?.story;
 return STORY_QUESTS.map(q=>{
  const unlocked=opened(c,s,q),claimed=s?.claimed?.[q.id]===true;
  const progress=Math.min(q.goal,s?.progress?.[q.id]||0);
  const ready=unlocked&&!claimed&&(progress>=q.goal||q.event==='storyChoice');
  return {...q,baseRewardStones:q.rewardStones,rewardStones:missionReward(c,q.rewardStones),progress,unlocked,claimed,ready};
 });
}

// Called after a committed area change or battle result. Each battle serial is
// consumed once, and only defeated enemies in a victorious receipt count.
export function reconcileStory(c,now=c.lastAt){
 if(c.missions?.campaign)reconcileCampaign(c,now);
 // Older snapshots may not own the v0.4.9 mission subsystem. Settling an
 // existing fight must not initialize unrelated systems or reject that save.
 if(!c.missions)return undefined;
 const s=ensureStory(c),f=c.journey?.lastFight,n=c.journey?.fights;
 for(const q of STORY_QUESTS){
  if(s.claimed[q.id]||!opened(c,s,q))continue;
  if(q.event==='areaEntered'&&c.journey?.area===q.targetId&&(AREAS[q.targetId]?.stage??Infinity)<=c.stage)s.progress[q.id]=q.goal;
  // A recorded legacy boss victory remains useful; no historical count is
  // fabricated for ordinary enemies and no currency is granted here.
  if(q.event==='bossDefeated'&&c.journey?.bosses?.[q.targetId])s.progress[q.id]=q.goal;
 }
 if(!f||!int(n)||n<=s.lastFightNumber)return s;
 const receipt=typeof f.receipt==='string'?f.receipt:('legacy:'+n+':'+f.at);
 if(receipt===s.lastReceipt)return s;
 s.lastFightNumber=n;s.lastReceipt=receipt.slice(0,200);
 if(f.result!=='win')return s;
 const defeated=Array.isArray(f.enemies)?f.enemies.filter(x=>x?.defeated&&own(ENEMIES,x.id)).slice(0,20):own(ENEMIES,f.id)?[{id:f.id}]:[];
 for(const q of STORY_QUESTS){
  if(s.claimed[q.id]||!opened(c,s,q)||!['enemyDefeated','bossDefeated'].includes(q.event))continue;
  const count=defeated.filter(x=>x.id===q.targetId).length;
  if(count)s.progress[q.id]=Math.min(q.goal,(s.progress[q.id]||0)+count);
 }
 return s;
}

// The state mutation and one-time claim marker are persisted by the shared
// action transaction. Repeating a claim is a no-op, including after reload.
export function claimStoryQuest(c,id,now=c.lastAt){
 if(!own(QUESTS,id))throw Error('Chương truyện không tồn tại.');
 const q=QUESTS[id];
 const before=c.missions?.story;
 if(before&&!validStory(before,c.missions?.campaign))throw Error('Nhật ký chương truyện không hợp lệ.');
 if(before?.claimed[id])return {id,claimed:false,rewardStones:0,reason:'already_claimed'};
 const row=storyProgress(c).find(x=>x.id===id);
 if(!row.ready)throw Error(!row.unlocked?'Hãy hoàn thành chương trước và đạt cảnh giới yêu cầu.':'Mục tiêu chương truyện chưa hoàn thành.');
 const rewardStones=missionReward(c,q.rewardStones),stones=String(BigInt(c.stones)+BigInt(rewardStones));
 const s=ensureStory(c);
 s.progress[id]=q.goal;s.claimed[id]=true;c.stones=stones;
 const message='Chương truyện · '+q.objective+' (+'+rewardStones+' linh thạch).';
 log(c,'system',message,now);
 reconcileStory(c,now);
 return {id,claimed:true,rewardStones,message,chapterComplete:storyChapterComplete(c,q.realm)};
}

export function validStory(s,campaign){
 if(!obj(s)||![1,STORY_STATE_VERSION].includes(s.version)||!obj(s.progress)||!obj(s.claimed)||!int(s.lastFightNumber,-1)||!(s.lastReceipt===null||typeof s.lastReceipt==='string'&&s.lastReceipt.length<=200))return false;
 if(Object.keys(s.progress).length>44||Object.keys(s.claimed).length>44)return false;
 if(!Object.entries(s.progress).every(([id,n])=>own(QUESTS,id)&&int(n,0,QUESTS[id].goal)))return false;
 if(!Object.entries(s.claimed).every(([id,v])=>own(QUESTS,id)&&v===true))return false;
 // An imported chapter cannot bypass its prerequisites or create a claim
 // without the associated completed objective. Unknown extension keys remain.
 if(!Object.keys(s.claimed).every(id=>s.progress[id]===QUESTS[id].goal&&(!QUESTS[id].prerequisite||s.claimed[QUESTS[id].prerequisite]===true)))return false;
 if(s.version===1)return true;
 if(!validChapterProofs(s,campaign))return false;
 const c={missions:{story:s,campaign}};
 return STORY_CHAPTERS.every(ch=>(ch.realm===0||!claimedFirst(s,ch)||storyChapterComplete(c,ch.realm-1))
  &&(!campaign?.claimed?.[ch.endingQuestId]||own(s.completedChapters,String(ch.realm))));
}
const claimedFirst=(s,ch)=>s.claimed[ch.firstQuestId]===true;
