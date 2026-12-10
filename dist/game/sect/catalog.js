// V0.5: durable local-only sect identifiers. No extra combat/stat multiplier.
export const SECT_VERSION=1;
export const LIMITS=Object.freeze({dailyTasks:3,dailyDonationPoints:60,buildingsMax:5,maxDisciples:9,receipts:64,points:1000000000,switchMs:6*3600000});
export const DAY_MS=86400000,DAY_OFFSET=7*3600000;
function freeze(value){if(value&&typeof value==='object'){for(const child of Object.values(value))freeze(child);Object.freeze(value)}return value}
export const SECTS=freeze({
 thanhvan:{id:'thanhvan',name:'Thanh Vân Kiếm Tông',description:'Đồng môn rèn kiếm, tuần tra và bảo vệ sơn môn. Mọi căn cơ đều có thể gia nhập.',stage:5,bookId:'sword3'},
 linhduoc:{id:'linhduoc',name:'Linh Dược Cốc',description:'Cùng chăm linh dược, dưỡng tâm và trao đổi kinh nghiệm tu hành.',stage:5,bookId:'spell3'},
 thiencong:{id:'thiencong',name:'Thiên Công Môn',description:'Tôn trọng nghề nghiệp, rèn luyện thân thể và chế tạo khí cụ.',stage:5,bookId:'body3'}
});
export const SECT_RANKS=freeze([
 {name:'Tạp dịch đệ tử',merit:0,stage:5},{name:'Ngoại môn đệ tử',merit:60,stage:5},
 {name:'Nội môn đệ tử',merit:180,stage:9},{name:'Hạch tâm đệ tử',merit:420,stage:9},
 {name:'Chân truyền đệ tử',merit:900,stage:13},{name:'Chấp sự',merit:1800,stage:17},
 {name:'Trưởng lão',merit:3600,stage:21},{name:'Thái thượng trưởng lão',merit:7200,stage:25},
 {name:'Tông chủ',merit:0,stage:13},{name:'Lão tổ',merit:900,stage:29}
]);
export const TASKS=freeze({
 cultivate:{id:'cultivate',name:'Tĩnh tu hộ đạo',description:'Sau khi nhận việc, tu luyện đủ 5 phút thực tế.',metric:'cultivate',target:5,stage:5,route:'cultivate',points:15},
 hunt:{id:'hunt',name:'Trừ yêu hộ môn',description:'Sau khi nhận việc, thắng 3 trận chiến bằng hệ thống chiến đấu.',metric:'battle',target:3,stage:5,route:'combat',points:15},
 gather:{id:'gather',name:'Thu thập vật tư',description:'Sau khi nhận việc, hoàn tất 2 lượt thu thập thảo dược hoặc quặng.',metric:'gather',target:2,stage:5,route:'professions',points:15},
 craft:{id:'craft',name:'Bách nghệ tương trợ',description:'Sau khi nhận việc, hoàn tất một mẻ chế tạo bằng nghề đã học.',metric:'craft',target:1,stage:5,route:'professions',points:15}
});
export const DONATIONS=freeze({
 herb04_hoi_xuan:{id:'herb04_hoi_xuan',name:'Hồi Xuân Thảo',unitQuantity:2,unitPoints:1},
 herb04_tu_linh:{id:'herb04_tu_linh',name:'Tụ Linh Thảo',unitQuantity:2,unitPoints:1},
 ore04_dong:{id:'ore04_dong',name:'Quặng Đồng Đỏ',unitQuantity:2,unitPoints:1},
 ore04_thiet:{id:'ore04_thiet',name:'Quặng Thiết',unitQuantity:2,unitPoints:1},
 mat01:{id:'mat01',name:'Cường Hóa Thạch',unitQuantity:2,unitPoints:1}
});
export const SHOP=freeze({
 healing:{id:'healing',name:'Linh thảo',description:'Đổi 1 Linh thảo; giữ nguyên cách dùng hiện tại.',kind:'item',itemId:'herb',quantity:1,points:8,stock:3,minRank:0,minStage:5},
 refine:{id:'refine',name:'Tinh Luyện Sa',description:'Vật tư cho tinh luyện trang bị.',kind:'item',itemId:'refineDust',quantity:1,points:18,stock:2,minRank:1,minStage:5},
 spirit:{id:'spirit',name:'Linh Tủy',description:'Vật tư cho pháp bảo và đồng hành.',kind:'item',itemId:'spiritEssence',quantity:1,points:20,stock:2,minRank:1,minStage:5},
 pages:{id:'pages',name:'Công Pháp Tàn Quyển',description:'Dùng nâng công pháp theo luật đã có.',kind:'item',itemId:'scrollPage',quantity:1,points:24,stock:2,minRank:2,minStage:9},
 sectbook:{id:'sectbook',name:'Bí tịch bản môn',description:'Nhận một bản bí tịch; cần học bằng điều kiện và chi phí hiện có.',kind:'book',bookId:null,quantity:1,points:80,stock:1,minRank:2,minStage:9},
 insight:{id:'insight',name:'Ngộ Đạo Thạch',description:'Dành cho những phiên lĩnh ngộ đã mở.',kind:'item',itemId:'insightStone',quantity:1,points:30,stock:1,minRank:3,minStage:9}
});
export const BUILDINGS=freeze({
 hall:{id:'hall',name:'Chính Điện',description:'Mỗi cấp mở thêm hai chỗ đệ tử, tối đa chín; tăng bổng lộc tông chủ.',baseCost:50,itemId:'ore04_thiet',itemPerLevel:3},
 library:{id:'library',name:'Tàng Kinh Các',description:'Cấp 1 mở bí tịch của tông môn riêng. Mỗi cấp giảm một điểm cống hiến khi đổi hàng.',baseCost:40,itemId:'herb04_tu_linh',itemPerLevel:3},
 workshop:{id:'workshop',name:'Bách Nghệ Đường',description:'Mỗi hai cấp tăng một nguyên liệu khi đệ tử hoàn tất công việc, tối đa ba.',baseCost:60,itemId:'ore04_dong',itemPerLevel:4}
});
export const ROLES=freeze({
 herb:{id:'herb',name:'Dược đồng',description:'Chăm sóc dược điền và mang về Hồi Xuân Thảo.',assignmentId:'herbs'},
 miner:{id:'miner',name:'Khoáng công',description:'Khảo sát mạch quặng và mang về Quặng Đồng Đỏ.',assignmentId:'ore'},
 scribe:{id:'scribe',name:'Chấp bút',description:'Tu sửa văn phòng và chuẩn bị Tụ Linh Thảo cho đồng môn.',assignmentId:'supplies'}
});
export const ASSIGNMENTS=freeze({
 herbs:{id:'herbs',name:'Chăm dược điền',roleId:'herb',durationMs:30*60000,itemId:'herb04_hoi_xuan'},
 ore:{id:'ore',name:'Khảo sát khoáng mạch',roleId:'miner',durationMs:45*60000,itemId:'ore04_dong'},
 supplies:{id:'supplies',name:'Chuẩn bị vật tư',roleId:'scribe',durationMs:60*60000,itemId:'herb04_tu_linh'}
});
export const FOUND_COST=freeze({stones:'500',items:{ore04_thiet:10,herb04_tu_linh:10},contribution:0});
