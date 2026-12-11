// Authored Phàm Giới districts. Existing area and enemy IDs remain canonical.
// A district is a different route and objective; it shares its regional roster,
// rather than duplicating a creature merely to inflate the enemy catalog.
export const DISTRICT_TYPES=Object.freeze({
 road:{name:'Đường tuần tra',icon:'compass',density:.98,desc:'Bảo vệ đường tiếp tế, gặp trinh sát và mở lối an toàn cho người đi đường.'},
 herbal:{name:'Vườn linh thảo',icon:'leaf',density:1.04,desc:'Tìm mạch nước tưới dược điền, bảo vệ người hái thuốc và nhận đơn dược liệu.'},
 mine:{name:'Mạch khoáng',icon:'gem',density:1.02,desc:'Khảo sát vân quặng, giữ cửa hầm và đưa vật tư đến tổ luyện khí.'},
 ruins:{name:'Di tích',icon:'scroll',density:1.06,desc:'Giải dấu tích trên bia cổ, lần theo người giữ ấn và hoàn thành khảo nghiệm địa phương.'}
});
const LANDMARKS=[
 ['Bến Trúc','Ruộng Ngọc Sương','Gò Thiết Sa','Miếu Cổ'],
 ['Đèo Phong Ngữ','Vườn Dạ Lan','Hầm Thiết Mộc','Đài Lang Ấn'],
 ['Bậc Vân Kiều','Vườn Tùng Lộ','Động Đồng Vân','Kiếm Bia'],
 ['Bờ Trạch Lộ','Đầm Huyết Liên','Hang Hổ Phách','Trụ Tam Xà'],
 ['Lối Hắc Nham','Vườn Xích Chi','Mạch Lưu Hỏa','Lò Cổ'],
 ['Cầu Tuyết Tức','Vườn Băng Liên','Hốc Hàn Tinh','Kính Hồ'],
 ['Đường Dẫn Đăng','Vườn U Lan','Mạch Minh Thạch','Bia Vô Danh'],
 ['Bến Triều Âm','Vườn Hải Chi','Rạn Ngọc San','Điện Thủy Ấn'],
 ['Lối Cờ Gãy','Vườn Huyết Sa','Hầm Binh Thiết','Trống Chiến Cổ'],
 ['Cầu Hư Vân','Vườn Mặc Liên','Mạch Liệt Không','Điện Đoạn Giới'],
 ['Thềm Vấn Đạo','Vườn Thiên Lộ','Mạch Vân Ngọc','Cửu Trụ Đài']
];
export function extendWorld(areas){
 const bases=Object.values(areas).filter(a=>!a.parentId);
 for(const a of bases)for(const [index,[type,spec]] of Object.entries(DISTRICT_TYPES).entries()){
  const id=`master.area.${a.id}.${type}`;
  areas[id]={...a,id,parentId:a.id,districtType:type,name:LANDMARKS[a.realm][index],
   desc:`${LANDMARKS[a.realm][index]} thuộc ${a.name}. ${spec.desc}`,icon:spec.icon,
   density:Number((a.density*spec.density).toFixed(3)),
   enemies:[...a.enemies,...(a.masterEnemies||[])],assetId:`area:${id}`,balanceVersion:1,
   requirements:{parentArea:a.id,minStage:a.stage},
   requiresQuest:`v31.quest.${String(a.realm).padStart(2,'0')}.01`};
 }
 return areas;
}

export const NPC_ROLES=Object.freeze([
 ['guide','Dẫn đường','road','Các lối đi nối về trung tâm. Ta ghi lại đường đã mở để đạo hữu không lạc bước.'],
 ['scout','Trinh sát','road','Ta theo dõi đàn thú ở đường tiếp tế. Hạ mục tiêu trong nhiệm vụ rồi trở lại báo tin.'],
 ['courier','Trạm dịch','road','Đường thông thì thư tín và vật tư mới đến được nơi. Hãy giúp ta khảo sát chặng kế.'],
 ['guard','Tuần vệ','road','Một trận thắng phải giữ được người hộ tống. Khảo nghiệm của ta yêu cầu thắng trong giới hạn đã ghi.'],
 ['herbalist','Dược sư','herbal','Mỗi linh thảo có mùa và phẩm. Vật liệu khóa hoặc yêu thích sẽ được giữ lại khi giao hàng.'],
 ['gardener','Dược điền','herbal','Nước và rễ cùng nuôi cây. Vật tư giao tới đây dùng cho dược điền của vùng.'],
 ['physician','Y sư','herbal','Độc và hồi phục cần được cân nhắc riêng. Đừng dùng đan quý chỉ để thử một lượt săn.'],
 ['alchemist','Đan sư','herbal','Ba dòng đan tu luyện có tác dụng khác nhau. Ta chỉ nhận nguyên liệu được ghi rõ trong đơn.'],
 ['miner','Thợ mỏ','mine','Vân quặng cho biết cửa hầm an toàn. Hãy dẹp mục tiêu gần mạch khoáng trước.'],
 ['smith','Luyện khí sư','mine','Trang bị phải hợp chủ thể và vị trí. Bảo vệ vật liệu quý trước khi cường hóa.'],
 ['artisan','Cơ quan sư','mine','Cơ quan cần vật liệu, năng lượng và sửa chữa. Không có vận hành vô hạn miễn phí.'],
 ['merchant','Thương nhân','mine','Giá trị đơn giao hàng và số lượng được ghi trong nhiệm vụ, nhận thưởng một lần.'],
 ['scribe','Người chép bia','ruins','Mỗi văn bia kể một phần lịch sử vùng. Ta lưu lời giải vào nhật ký để đạo hữu đọc lại.'],
 ['keeper','Người giữ ấn','ruins','Ấn không mở bằng sức mạnh vay mượn. Hãy hoàn thành khảo nghiệm đang có tên trong nhật ký.'],
 ['historian','Sử quan','ruins','Một dấu tích có nhiều lời kể. Khám phá các địa điểm rồi nối chúng thành một câu chuyện.'],
 ['ritualist','Trận sư','ruins','Trận pháp hỗ trợ đội hình nhưng vẫn cần linh lực duy trì. Hãy theo dõi cả tài nguyên lẫn sinh mệnh.'],
 ['wanderer','Khách vân du','road','Ta đi qua các khu vực Phàm Giới. Những đường mới vẫn thuộc vùng đất này, chưa mở sang giới khác.'],
 ['elder','Trưởng lão','ruins','Giữ căn cơ, giữ lời hứa, rồi mới luận cảnh giới. Kết thúc chương khi các việc trong vùng đã hoàn thành.']
]);
const SURNAMES=['Lâm','Tống','Vân','Mạc','Viêm','Hàn','Uông','Hải','Lục','Mặc','Thiên'];
const GIVEN=['An','Dực','Thanh','Khang','Lan','Nhu','Tâm','Đan','Sơn','Khôi','Cơ','Bảo','Văn','Ấn','Sử','Trận','Du','Hạc'];
export function createNpcCatalog(areas){
 const result=[];
 for(const a of Object.values(areas).filter(a=>!a.parentId))NPC_ROLES.forEach(([role,title,type,line],i)=>{
  const id=`master.npc.${a.id}.${role}`,areaId=`master.area.${a.id}.${type}`;
  result.push({id,nameVi:`${SURNAMES[a.realm]} ${GIVEN[i]}`,title,role,realm:a.realm,areaId,
   realmGate:a.stage,owner:'world',version:1,status:'active',assetId:`npc:${id}`,
   dialogue:[`${title} ${SURNAMES[a.realm]} ${GIVEN[i]} tại ${areas[areaId].name}: ${line}`,`${a.desc} Ta sẽ giữ nhật ký về những việc đạo hữu hoàn tất ở đây.`],
   requirements:{areaId},effects:[{type:'dialogue',event:'npcTalked',targetId:id}],costs:{}});
 });
 result.push({id:'master.npc.village.storyteller',nameVi:'Kỷ Vọng',title:'Người kể chuyện',role:'historian',realm:0,areaId:'village',realmGate:0,owner:'world',version:1,status:'active',assetId:'npc:master.npc.village.storyteller',dialogue:['Ngọc giản bên miếu cổ mở đầu hành trình. Mỗi chương có việc chính và việc giúp dân vùng.','Hội thoại có thể đọc lại; phần thưởng của một nhiệm vụ chỉ nhận một lần.'],requirements:{areaId:'village'},effects:[{type:'dialogue',event:'npcTalked',targetId:'master.npc.village.storyteller'}],costs:{}});
 result.push({id:'master.npc.altar.witness',nameVi:'Tề Chứng Đạo',title:'Chứng đạo nhân',role:'keeper',realm:10,areaId:'altar',realmGate:37,owner:'world',version:1,status:'active',assetId:'npc:master.npc.altar.witness',dialogue:['Cửu trụ ghi lại hành trình qua mười một vùng Phàm Giới. Chưa có cánh cổng sang một thế giới mới trong khảo nghiệm này.','Hãy kiểm tra những mục tiêu còn lại trước khi kết chương Phi Thăng Đài.'],requirements:{areaId:'altar'},effects:[{type:'dialogue',event:'npcTalked',targetId:'master.npc.altar.witness'}],costs:{}});
 return Object.freeze(result.map(Object.freeze));
}

const TRIAL_TYPES=[
 ['scout','Khai lộ','road',0,1,90000,'win'],['swift','Tiên phong','road',1,1,60000,'time'],
 ['herb','Hộ dược','herbal',2,1,90000,'win'],['clear','Thanh độc','herbal',3,1,75000,'time'],
 ['ore','Trấn mạch','mine',4,1,90000,'win'],['guard','Hộ khoáng','mine',5,1,60000,'time'],
 ['tablet','Đọc chiến bia','ruins',6,1,90000,'win'],['seal','Giữ pháp ấn','ruins',7,1,45000,'time'],
 ['route','Tuần bốn lối','road',8,1,75000,'time'],['guardian','Vấn đạo địa phương','ruins',9,1,90000,'win']
];
export function createTrialCatalog(areas,enemies){
 const rows=[];
 for(const a of Object.values(areas).filter(a=>!a.parentId))TRIAL_TYPES.forEach(([key,name,type,index,count,timeMs,condition],n)=>{
  const roster=[...(a.masterEnemies||[]),...a.enemies].filter(id=>enemies[id]&&!['boss','hidden'].includes(enemies[id].rank));
  const enemyId=roster[index%roster.length];
  rows.push(Object.freeze({id:`master.trial.${a.id}.${key}`,nameVi:`${name} · ${a.name}`,realm:a.realm,realmGate:a.stage,
   areaId:`master.area.${a.id}.${type}`,enemyId,count,timeMs,condition,version:1,status:'active',
   prerequisite:n?`master.trial.${a.id}.${TRIAL_TYPES[n-1][0]}`:'',
   desc:`Thắng ${enemies[enemyId].name} tại ${areas[`master.area.${a.id}.${type}`].name}${condition==='time'?` trong ${timeMs/1000} giây`:''}.`,
   rewardStones:15+(a.realm*8)+n*2,repeatPolicy:'replay_no_extra_reward',assetId:`trial:${a.id}:${key}`}));
 });
 return Object.freeze(rows);
}
