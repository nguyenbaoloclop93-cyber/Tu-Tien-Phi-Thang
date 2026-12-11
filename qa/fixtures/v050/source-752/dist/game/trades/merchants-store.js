// Generated private family; canonical inputs remain separate.
// inputs-sha256: 8432ec9da69f6189af93c877107707aa8ba9a18f8c8ac949bd2a567c58df584b
import {deferredArray} from "../lazy-private.js";
// Generated from the unchanged canonical constructor.
// source-sha256: 7c382834287f85f30ea254bc5639b0b7cb14408ac25d27a8c988cd20412341e6
export const ARRAY_IDS={"GUILDS":["thanhVan","bachThao","linhKhi","vanBao","thienCo","tuHai"],"ORDERS":["tv_medicine","tv_stones","tv_kettle","tv_guard","tv_patrol","bt_seedbed","bt_broth","bt_room","bt_field","bt_still","lk_mould","lk_bell","lk_quench","lk_seal","lk_ward","vb_case","vb_restore","vb_mount","vb_guard","vb_scroll","tc_chart","tc_lens","tc_ink","tc_plate","tc_night","th_cargo","th_crew","th_ship","th_mist","th_vault"],"TROPHIES":["herbBasket","herbTrail","oreVein","kilnLight","busyHands","pillScent","forgeSong","arrayKeeper","sealKeeper","herbGarden","beastFriend","relicEye","heavenLines","oathBound","spiritVoice","marketHello","marketLedger","auctionSeat","orderSeal","trustedHand","twoCallings","eightCallings","rareFind"],"TOOLS":["tool_alchemy","tool_smith","tool_formation","tool_talisman","tool_garden","tool_beast","tool_appraise","tool_divine"]};
export const EAGER_ROWS={"TOOLS":[{"id":"tool_alchemy","name":"Muôi Thanh Đồng","job":"alchemy","description":"Muôi cán dài giúp chia đều linh dịch giữa các viên đan khi kết mẻ."},{"id":"tool_smith","name":"Búa Tôi Sao","job":"smith","description":"Mặt búa hai độ cong dùng ép tạp chất và gò cạnh khí phôi."},{"id":"tool_formation","name":"Thước Định Phương","job":"formation","description":"Các rãnh nam châm chỉ hướng đặt trận kỳ và đo khoảng cách đến trận nhãn."},{"id":"tool_talisman","name":"Bút Lông Hạc","job":"talisman","description":"Ngòi tụ linh mặc để nét phù liên tục khi chuyển từ móc sang triện."},{"id":"tool_garden","name":"Liềm Vành Trăng","job":"garden","description":"Mũi liềm mảnh tách rễ linh thảo mà giữ nguyên phần thân thuốc."},{"id":"tool_beast","name":"Sáo Trúc Dẫn Thú","job":"beast","description":"Ống sáo phát âm trầm để linh thú quen dần với hơi thở chủ nhân."},{"id":"tool_appraise","name":"Kính Chiếu Văn","job":"appraise","description":"Hai lớp kính xoay làm hiện những nét khắc chìm dưới lớp phong ấn."},{"id":"tool_divine","name":"La Bàn Thất Tinh","job":"divine","description":"Bảy chốt đồng đánh dấu vị trí sao mỗi khi suy diễn thiên cơ."}]};
// Canonical construction; kept byte-for-byte inside this deferred function.
function buildMerchants(){
// Guild IDs are persisted in orders, reputation and NPC transaction history.
const GUILDS = [
  {id:'thanhVan', name:'Thanh Vân Thương Hội', stage:0, specialty:'herb', description:'Quầy dưới chân Thanh Vân Sơn thu mua thảo dược và vật tư cho người mới nhập đạo.'},
  {id:'bachThao', name:'Bách Thảo Đường', stage:1, specialty:'pill', description:'Y quán bên ruộng thuốc đặt dược liệu theo mùa, nhận cả mẻ đan vừa xuất lô.'},
  {id:'linhKhi', name:'Linh Khí Các', stage:5, specialty:'ore', description:'Các lò bên khe nước mua quặng theo mẻ để rèn khí phôi, tu bổ lưỡi kiếm và chuông trận.'},
  {id:'vanBao', name:'Vạn Bảo Các', stage:9, specialty:'refined', description:'Kho bảo vật nhận nguyên liệu tinh chế để giám định, phục dựng và niêm phong cổ khí.'},
  {id:'thienCo', name:'Thiên Cơ Các', stage:13, specialty:'charm', description:'Nhà quan tinh đặt phù và linh chất để ghi thiên tượng, hiệu chỉnh bàn suy diễn.'},
  {id:'tuHai', name:'Tứ Hải Thương Hội', stage:17, specialty:'refined', description:'Đoàn thuyền buôn thu gom các lô hàng ghép chuyến và tiếp tế cho bến xa.'}
];

// Quality zero accepts any grade. Gathered bulk goods use that grade by design.
const order = (id,name,npc,guild,category,index,quantity,quality,rep,minutes) =>
  ({id,name,npc,guild,category,index,quantity,quality,rep,minutes});
const ORDERS = [
  order('tv_medicine','Gói thuốc cho phu gánh','Bà Năm giữ quầy','thanhVan','herb',0,2,0,1,90),
  order('tv_stones','Vá bậc đá đầu sơn môn','Đào thạch tượng','thanhVan','ore',0,3,0,1,120),
  order('tv_kettle','Nhóm bếp trạm nghỉ','Hòa đầu bếp','thanhVan','refined',0,1,0,2,180),
  order('tv_guard','Hòm thuốc của đội tuần','Cai tuần An','thanhVan','pill',0,1,0,2,240),
  order('tv_patrol','Ấn phù cho chòi gác','Lâm thủ đài','thanhVan','charm',0,2,0,2,300),
  order('bt_seedbed','Gây giống ở vườn sau','Nhược Lan dược đồng','bachThao','herb',1,4,0,2,180),
  order('bt_broth','Sắc thang ngày mưa','Bạch dược sư','bachThao','herb',3,3,0,2,210),
  order('bt_room','Bổ sung tủ dược ngoại viện','Lương y Mộc','bachThao','pill',1,2,0,3,240),
  order('bt_field','Quân nhu cho đội hái thuốc','Chỉ huy Trúc','bachThao','pill',4,2,1,4,360),
  order('bt_still','Hiệu chỉnh nồi chưng','Thợ đồng Liên','bachThao','refined',3,2,0,3,240),
  order('lk_mould','Lót khuôn chuôi kiếm','Trịnh thợ cả','linhKhi','ore',2,5,0,2,210),
  order('lk_bell','Đúc chuông báo canh','Sư phụ Ngạn','linhKhi','ore',4,4,0,3,240),
  order('lk_quench','Mẻ tôi khí phôi','Thiết Hành','linhKhi','refined',6,2,0,4,300),
  order('lk_seal','Niêm phong đường dẫn hỏa','Liễu quản lò','linhKhi','charm',3,2,1,4,360),
  order('lk_ward','Trấn hộ xưởng rèn','Đỗ hộ pháp','linhKhi','charm',5,1,1,5,420),
  order('vb_case','Đóng hộp đựng di vật','Thợ mộc Dư','vanBao','refined',8,3,0,4,360),
  order('vb_restore','Tu bổ tay cầm cổ khí','Tần phục chế','vanBao','ore',7,3,0,4,360),
  order('vb_mount','Dựng bệ soi bảo quang','Giám sư Ninh','vanBao','refined',11,2,0,5,420),
  order('vb_guard','Trực kho qua đêm','Quách quản kho','vanBao','pill',9,3,1,5,480),
  order('vb_scroll','Niêm kiện thư họa quý','Từ thư lại','vanBao','charm',7,2,2,6,600),
  order('tc_chart','Ghi chép tinh đồ','Huyền sử quan','thienCo','charm',4,3,1,5,360),
  order('tc_lens','Mài thấu kính vọng tinh','Tăng giám đài','thienCo','ore',10,3,0,5,420),
  order('tc_ink','Lọc mực viết thiên thư','Thư sinh Châu','thienCo','herb',12,4,0,6,480),
  order('tc_plate','Khắc vòng độ số','Du tượng sư','thienCo','refined',15,3,0,6,540),
  order('tc_night','Bổ trợ ca đo trường canh','Viên đài chủ','thienCo','pill',16,2,2,7,660),
  order('th_cargo','Gom hàng cho chuyến đầu nguồn','Đường chủ Ích','tuHai','refined',10,5,0,5,480),
  order('th_crew','Bồi dưỡng đoàn áp tiêu','Hà tiêu đầu','tuHai','pill',13,4,1,6,540),
  order('th_ship','Vật tư vá đáy linh chu','Thủy công Bình','tuHai','ore',12,5,0,6,600),
  order('th_mist','Hộ tống qua bến sương','Thuyền trưởng Hạc','tuHai','charm',9,3,2,7,660),
  order('th_vault','Mẻ hàng niêm két viễn thương','Mạc đại chưởng quỹ','tuHai','refined',18,3,0,8,720)
];

const trophy = (id,name,description,counter,target,stones) => ({id,name,description,counter,target,stones});
const TROPHIES = [
  trophy('herbBasket','Giỏ thuốc đầu tiên','Hoàn tất một lượt thu thập.','gather',1,3),
  trophy('herbTrail','Thuộc đường hái thuốc','Tích lũy 40 lượt thu thập.','gather',40,22),
  trophy('oreVein','Tiếng cuốc trong núi','Hoàn tất 12 lượt khai khoáng.','mine',12,14),
  trophy('kilnLight','Đỏ lửa khai lò','Chế tạo thành công mẻ đầu tiên.','craft',1,5),
  trophy('busyHands','Bàn tay bách nghệ','Tích lũy 60 lượt chế tạo thành công.','craft',60,48),
  trophy('pillScent','Hương đan qua ngõ','Luyện đan thành công 10 lần.','alchemy',10,16),
  trophy('forgeSong','Tiếng búa dưới trăng','Luyện khí thành công 10 lần.','smith',10,20),
  trophy('arrayKeeper','Người giữ trận nhãn','Đạt 5 lượt vận hành trận pháp.','formation',5,15),
  trophy('sealKeeper','Bút điểm chu sa','Đạt 8 lượt chế phù.','talisman',8,16),
  trophy('herbGarden','Vườn xuân no nhựa','Thu hoạch linh điền 8 lần.','garden',8,18),
  trophy('beastFriend','Bàn tay thuần dưỡng','Đạt 5 lượt chăm sóc linh thú.','beast',5,15),
  trophy('relicEye','Mắt sáng nhìn châu','Giám định 6 cổ vật.','appraise',6,19),
  trophy('heavenLines','Người đọc tinh bàn','Hoàn tất 5 lần suy diễn.','divine',5,21),
  trophy('oathBound','Lời thề bản mệnh','Lần đầu kết liên với pháp bảo bản mệnh.','bond',1,25),
  trophy('spiritVoice','Tiếng vọng trong khí','Ghi nhận lần phát triển khí linh đầu tiên.','spirit',1,30),
  trophy('marketHello','Khai trương thuận lợi','Hoàn tất 5 giao dịch thương hội.','trade',5,8),
  trophy('marketLedger','Sổ tay thương khách','Hoàn tất 50 giao dịch thương hội.','trade',50,28),
  trophy('auctionSeat','Một chỗ tại bảo hội','Hoàn thành một giao dịch đấu giá.','auction',1,18),
  trophy('orderSeal','Dấu triện giao hàng','Giao đúng yêu cầu của 3 đơn hàng.','order',3,18),
  trophy('trustedHand','Khách quen sáu nẻo','Hoàn thành tổng cộng 30 đơn hàng.','order',30,65),
  trophy('twoCallings','Hai nghề trong tay','Học được 2 nghề khác nhau.','professions',2,12),
  trophy('eightCallings','Thông hiểu bách nghệ','Học đủ 8 nghề.','professions',8,85),
  trophy('rareFind','Cơ duyên trong đất','Tìm được kỳ vật đầu tiên.','treasure',1,25)
];

const TOOLS = [
  {id:'tool_alchemy',name:'Muôi Thanh Đồng',job:'alchemy',description:'Muôi cán dài giúp chia đều linh dịch giữa các viên đan khi kết mẻ.'},
  {id:'tool_smith',name:'Búa Tôi Sao',job:'smith',description:'Mặt búa hai độ cong dùng ép tạp chất và gò cạnh khí phôi.'},
  {id:'tool_formation',name:'Thước Định Phương',job:'formation',description:'Các rãnh nam châm chỉ hướng đặt trận kỳ và đo khoảng cách đến trận nhãn.'},
  {id:'tool_talisman',name:'Bút Lông Hạc',job:'talisman',description:'Ngòi tụ linh mặc để nét phù liên tục khi chuyển từ móc sang triện.'},
  {id:'tool_garden',name:'Liềm Vành Trăng',job:'garden',description:'Mũi liềm mảnh tách rễ linh thảo mà giữ nguyên phần thân thuốc.'},
  {id:'tool_beast',name:'Sáo Trúc Dẫn Thú',job:'beast',description:'Ống sáo phát âm trầm để linh thú quen dần với hơi thở chủ nhân.'},
  {id:'tool_appraise',name:'Kính Chiếu Văn',job:'appraise',description:'Hai lớp kính xoay làm hiện những nét khắc chìm dưới lớp phong ấn.'},
  {id:'tool_divine',name:'La Bàn Thất Tinh',job:'divine',description:'Bảy chốt đồng đánh dấu vị trí sao mỗi khi suy diễn thiên cơ.'}
];

return {GUILDS,ORDERS,TROPHIES,TOOLS};
}
let state=0;
export let GUILDS=deferredArray(ARRAY_IDS.GUILDS.length,()=>materializeMerchants().GUILDS);
export let ORDERS=deferredArray(ARRAY_IDS.ORDERS.length,()=>materializeMerchants().ORDERS);
export let TROPHIES=deferredArray(ARRAY_IDS.TROPHIES.length,()=>materializeMerchants().TROPHIES);
export const TOOLS=EAGER_ROWS.TOOLS;
const arrays={GUILDS,ORDERS,TROPHIES,TOOLS};
export function materializeMerchants(){
 if(state===2)return arrays;if(state===1)throw Error('Recursive merchants catalog');state=1;
 try{const built=buildMerchants();
 for(const [name,rows] of Object.entries(built)){const expected=ARRAY_IDS[name];if(rows.length!==expected.length||rows.some((row,i)=>row.id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 GUILDS=arrays.GUILDS=built.GUILDS;ORDERS=arrays.ORDERS=built.ORDERS;TROPHIES=arrays.TROPHIES=built.TROPHIES;state=2;return arrays;
 }catch(error){state=0;throw error}
}
export const merchantsMaterialized=()=>state===2;
