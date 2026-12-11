// Generated private family; canonical inputs remain separate.
// inputs-sha256: 73fa795276e0506da9fe89ef018f6ab8f21b2f74d5001a938414c4c84219fdd0
import {deferredArray} from "../lazy-private.js";
// Generated from the unchanged canonical constructor.
// source-sha256: 352510a144b599b827de8596a7b8e54f67a8ee0dc3b993f263267e747b6b49d9
export const ARRAY_IDS={"PILLS":["hpPill","mpPill","essence","ragePill","guardPill","clearPill","antidote","rootPill","channelPill","insightPill","basePill","spiritPill","bodyPill","purePill","marrowPill","bloodSealPill","lotusHeartPill","dewPill","tidalPill","fiveQiPill","foundationGatePill","goldCorePill","nascentSoulPill","soulGatePill","voidGatePill","unityGatePill","greatVehiclePill","thunderGatePill","jadeRootPill","fiveRootPill","ironSinewPill","riverChannelPill","moonSoulPill","thunderEdgePill","turtleGuardPill","vaporPurgePill","pineLifePill","craneLifePill","quietBreathPill","clearMirrorPill","condenseGatePill","ascendGatePill"],"FURNACES":["clayFurnace","copperFurnace","springFurnace","emberFurnace","herbalFurnace","frostFurnace","thunderFurnace","sunFurnace"],"FLAMES":["hearthFire","herbalFlame","redFlame","goldFlame","blueFlame","windFlame","frostFlame","moonFlame","thunderFlame","sunFlame"]};
export const EAGER_ROWS={"FURNACES":[{"id":"clayFurnace","name":"Lô Gốm Thanh Vân","stage":5,"element":"tho","price":5,"bonus":1},{"id":"copperFurnace","name":"Tam Túc Đồng Lô","stage":6,"element":"kim","price":18,"bonus":2},{"id":"springFurnace","name":"Bích Tuyền Lô","stage":9,"element":"thuy","price":42,"bonus":3},{"id":"emberFurnace","name":"Xích Diệm Lô","stage":13,"element":"hoa","price":86,"bonus":4},{"id":"herbalFurnace","name":"Bách Thảo Lô","stage":17,"element":"moc","price":155,"bonus":5},{"id":"frostFurnace","name":"Hàn Ngọc Song Nhĩ Lô","stage":21,"element":"bang","price":245,"bonus":6},{"id":"thunderFurnace","name":"Tử Lôi Bát Quái Lô","stage":29,"element":"loi","price":520,"bonus":7},{"id":"sunFurnace","name":"Cửu Dương Văn Hỏa Lô","stage":37,"element":"yang","price":880,"bonus":8}],"FLAMES":[{"id":"hearthFire","name":"Phàm Hỏa Than Tùng","stage":5,"element":"tho","price":1,"bonus":1},{"id":"herbalFlame","name":"Mộc Tâm Linh Hỏa","stage":5,"element":"moc","price":14,"bonus":2},{"id":"redFlame","name":"Xích Sa Linh Hỏa","stage":6,"element":"hoa","price":24,"bonus":3},{"id":"goldFlame","name":"Kim Sa Địa Hỏa","stage":9,"element":"kim","price":46,"bonus":4},{"id":"blueFlame","name":"Bích Tuyền Địa Hỏa","stage":13,"element":"thuy","price":78,"bonus":5},{"id":"windFlame","name":"Thanh Lam Phong Hỏa","stage":17,"element":"phong","price":130,"bonus":6},{"id":"frostFlame","name":"Hàn Liên Băng Diễm","stage":21,"element":"bang","price":215,"bonus":7},{"id":"moonFlame","name":"Nguyệt Âm Lãnh Hỏa","stage":25,"element":"yin","price":325,"bonus":8},{"id":"thunderFlame","name":"Tử Tiêu Lôi Hỏa","stage":29,"element":"loi","price":510,"bonus":9},{"id":"sunFlame","name":"Triều Dương Kim Diễm","stage":33,"element":"yang","price":720,"bonus":10}]};
// Canonical construction; kept byte-for-byte inside this deferred function.
function buildRemedies(){
// stage is the index in STAGES. Breakthrough remedies unlock at the last
// phase before the named realm. They support the normal breakthrough roll.
// For existing IDs the legacy item/ritual implementation remains authoritative.
const pills = [
  // id, name, stage, kind, power, element, price, herb index, ore index
  ['hpPill', 'Hồi Xuân Đan', 5, 'heal', 35, 'moc', 3, 1, 0],
  ['mpPill', 'Hồi Linh Đan', 5, 'mana', 35, 'thuy', 3, 2, 1],
  ['essence', 'Tụ Khí Đan', 5, 'qi', 12, 'tho', 8, 0, 2],
  ['ragePill', 'Bạo Khí Đan', 5, 'attack', 24, 'hoa', 5, 4, 4],
  ['guardPill', 'Kim Cương Đan', 5, 'guard', 30, 'kim', 5, 3, 0],
  ['clearPill', 'Thanh Tâm Đan', 5, 'calm', 10, 'thuy', 7, 5, 1],
  ['antidote', 'Giải Độc Đan', 5, 'purge', 6, 'moc', 2, 6, 2],
  ['rootPill', 'Tẩy Linh Đan', 9, 'root', 2, 'thuy', 4, 7, 8],
  ['channelPill', 'Khai Mạch Đan', 9, 'channel', 2, 'kim', 5, 8, 3],
  ['insightPill', 'Ngộ Đạo Đan', 9, 'soul', 2, 'phong', 6, 9, 6],
  ['basePill', 'Cố Bản Đan', 9, 'body', 2, 'tho', 7, 10, 7],
  ['spiritPill', 'Dưỡng Hồn Đan', 9, 'soul', 3, 'yin', 8, 11, 5],
  ['bodyPill', 'Luyện Thể Đan', 0, 'body', 1, 'tho', 9, 3, 2],
  ['purePill', 'Thanh Tâm Đan cao cấp', 13, 'calm', 15, 'thuy', 10, 12, 8],
  ['marrowPill', 'Tẩy Tủy Đan', 9, 'body', 3, 'moc', 11, 13, 1],

  ['bloodSealPill', 'Chỉ Huyết Đan', 5, 'heal', 18, 'tho', 2, 6, 0],
  ['lotusHeartPill', 'Liên Tâm Tục Mệnh Đan', 17, 'heal', 62, 'moc', 24, 16, 8],
  ['dewPill', 'Thanh Lộ Đan', 5, 'mana', 19, 'thuy', 2, 2, 0],
  ['tidalPill', 'Triều Sinh Đan', 17, 'mana', 60, 'thuy', 22, 17, 10],
  ['fiveQiPill', 'Ngũ Khí Triều Nguyên Đan', 21, 'qi', 18, 'tho', 42, 18, 13],

  ['foundationGatePill', 'Trúc Cơ Đan', 8, 'break', 4, 'tho', 16, 7, 4],
  ['goldCorePill', 'Kết Kim Đan', 12, 'break', 5, 'kim', 28, 10, 5],
  ['nascentSoulPill', 'Ngưng Anh Đan', 16, 'break', 6, 'thuy', 46, 13, 7],
  ['soulGatePill', 'Hóa Thần Đan', 20, 'break', 7, 'quang', 70, 16, 9],
  ['voidGatePill', 'Luyện Hư Đan', 24, 'break', 8, 'space', 102, 18, 11],
  ['unityGatePill', 'Hợp Thể Đan', 28, 'break', 9, 'tho', 148, 21, 13],
  ['greatVehiclePill', 'Đại Thừa Đan', 32, 'break', 10, 'phong', 208, 24, 15],
  ['thunderGatePill', 'Độ Kiếp Đan', 36, 'break', 11, 'loi', 285, 27, 17],

  ['jadeRootPill', 'Bích Linh Nhuận Căn Đan', 13, 'root', 3, 'moc', 20, 7, 9],
  ['fiveRootPill', 'Ngũ Hành Quy Căn Đan', 25, 'root', 5, 'tho', 60, 21, 13],
  ['ironSinewPill', 'Kim Cân Ngọc Cốt Đan', 17, 'body', 4, 'kim', 32, 13, 11],
  ['riverChannelPill', 'Bách Xuyên Thông Mạch Đan', 21, 'channel', 4, 'thuy', 37, 22, 10],
  ['moonSoulPill', 'Nguyệt Phách An Hồn Đan', 25, 'soul', 5, 'yin', 48, 23, 12],
  ['thunderEdgePill', 'Lôi Phong Đan', 21, 'attack', 31, 'loi', 31, 24, 14],
  ['turtleGuardPill', 'Huyền Giáp Đan', 21, 'guard', 38, 'tho', 33, 20, 11],
  ['vaporPurgePill', 'Hóa Độc Đan', 9, 'purge', 16, 'moc', 13, 12, 5],
  ['pineLifePill', 'Thanh Tùng Diên Thọ Đan', 13, 'life', 1, 'moc', 55, 16, 9],
  ['craneLifePill', 'Quy Hạc Trường Xuân Đan', 33, 'life', 3, 'yang', 205, 29, 18],
  ['quietBreathPill', 'Tĩnh Tức Đan', 5, 'calm', 4, 'phong', 3, 5, 0],
  ['clearMirrorPill', 'Minh Kính Định Tâm Đan', 25, 'calm', 22, 'quang', 49, 26, 16],
  ['condenseGatePill', 'Ngưng Khí Đan', 4, 'break', 3, 'tho', 10, 0, 0],
  ['ascendGatePill', 'Phi Thăng Đan', 40, 'break', 12, 'loi', 400, 28, 17],
];

const PILLS = pills.map(([id,name,stage,kind,power,element,price,herb,mineral]) =>
  ({id,name,stage,kind,power,element,price,herb,mineral}));

function tools(rows) {
  return rows.map(([id,name,stage,element,price,bonus]) => ({id,name,stage,element,price,bonus}));
}

const FURNACES = tools([
  ['clayFurnace', 'Lô Gốm Thanh Vân', 5, 'tho', 5, 1],
  ['copperFurnace', 'Tam Túc Đồng Lô', 6, 'kim', 18, 2],
  ['springFurnace', 'Bích Tuyền Lô', 9, 'thuy', 42, 3],
  ['emberFurnace', 'Xích Diệm Lô', 13, 'hoa', 86, 4],
  ['herbalFurnace', 'Bách Thảo Lô', 17, 'moc', 155, 5],
  ['frostFurnace', 'Hàn Ngọc Song Nhĩ Lô', 21, 'bang', 245, 6],
  ['thunderFurnace', 'Tử Lôi Bát Quái Lô', 29, 'loi', 520, 7],
  ['sunFurnace', 'Cửu Dương Văn Hỏa Lô', 37, 'yang', 880, 8],
]);

const FLAMES = tools([
  ['hearthFire', 'Phàm Hỏa Than Tùng', 5, 'tho', 1, 1],
  ['herbalFlame', 'Mộc Tâm Linh Hỏa', 5, 'moc', 14, 2],
  ['redFlame', 'Xích Sa Linh Hỏa', 6, 'hoa', 24, 3],
  ['goldFlame', 'Kim Sa Địa Hỏa', 9, 'kim', 46, 4],
  ['blueFlame', 'Bích Tuyền Địa Hỏa', 13, 'thuy', 78, 5],
  ['windFlame', 'Thanh Lam Phong Hỏa', 17, 'phong', 130, 6],
  ['frostFlame', 'Hàn Liên Băng Diễm', 21, 'bang', 215, 7],
  ['moonFlame', 'Nguyệt Âm Lãnh Hỏa', 25, 'yin', 325, 8],
  ['thunderFlame', 'Tử Tiêu Lôi Hỏa', 29, 'loi', 510, 9],
  ['sunFlame', 'Triều Dương Kim Diễm', 33, 'yang', 720, 10],
]);

return {PILLS,FURNACES,FLAMES};
}
let state=0;
export let PILLS=deferredArray(ARRAY_IDS.PILLS.length,()=>materializeRemedies().PILLS);
export const FURNACES=EAGER_ROWS.FURNACES;
export const FLAMES=EAGER_ROWS.FLAMES;
const arrays={PILLS,FURNACES,FLAMES};
export function materializeRemedies(){
 if(state===2)return arrays;if(state===1)throw Error('Recursive remedies catalog');state=1;
 try{const built=buildRemedies();
 for(const [name,rows] of Object.entries(built)){const expected=ARRAY_IDS[name];if(rows.length!==expected.length||rows.some((row,i)=>row.id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 PILLS=arrays.PILLS=built.PILLS;state=2;return arrays;
 }catch(error){state=0;throw error}
}
export const remediesMaterialized=()=>state===2;
