// Policy 5 fences clients without the Site pill, story and battle extensions.
// SaveVersion 8, IndexedDB 3 and the verified Beta cultivation rules stay intact.
export const OPT_VERSION=6;
export const CULTIVATION_RULESET='beta-a69dd2d';
export const AUTOMATION_INTERVAL=5000;
export const JOURNAL_LIMIT=120;
export const DAY_MS=86400000;
export const DAY_OFFSET=7*3600000;
export const STRATEGIES=Object.freeze({
 cultivation:{id:'cultivation',name:'Chuyên tu',description:'Ưu tiên tu luyện và chuẩn bị đột phá.',weights:{cultivation:80,combat:5,equipment:5,companions:5,reserve:5}},
 combat:{id:'combat',name:'Chiến đấu',description:'Ưu tiên hồi phục, chiến đấu và trang bị.',weights:{cultivation:15,combat:50,equipment:20,companions:10,reserve:5}},
 hoard:{id:'hoard',name:'Tích lũy',description:'Giữ phần lớn ngân sách để tích trữ tài nguyên.',weights:{cultivation:20,combat:15,equipment:5,companions:5,reserve:55}},
 companion:{id:'companion',name:'Đồng hành',description:'Ưu tiên linh thú và khôi lỗi đã sở hữu.',weights:{cultivation:15,combat:10,equipment:10,companions:60,reserve:5}},
 balanced:{id:'balanced',name:'Cân bằng',description:'Phân bổ đều giữa tiến cảnh, chiến đấu và hỗ trợ.',weights:{cultivation:30,combat:20,equipment:20,companions:20,reserve:10}},
 custom:{id:'custom',name:'Tùy chỉnh',description:'Tự đặt năm trọng số, tổng bằng 100.',weights:{cultivation:20,combat:20,equipment:20,companions:20,reserve:20}}
});
const field=(key,label,type,min,max,choices)=>({key,label,type,...(min!==undefined?{min,max}:{}),...(choices?{choices}:{})});
const number=(key,label,min,max)=>field(key,label,'number',min,max);
const target=(key,label)=>field(key,label,'text');
const select=(key,label,choices)=>field(key,label,'select',undefined,undefined,choices);
const limit=number('limit','Tối đa mỗi ngày',1,999);
const definitions=[
 ['Tu luyện theo chế độ','cultivation',true,{mode:'steady'},[select('mode','Chế độ',['quick','steady','perfect'])]],
 ['Đột phá đủ điều kiện','cultivation',false,{minChance:90,minGrade:1},[number('minChance','Cơ hội tối thiểu (%)',0,100),number('minGrade','Phẩm đan tối thiểu',1,6)]],
 ['Tĩnh tâm theo mục tiêu','cultivation',false,{target:60},[number('target','Đạo tâm mục tiêu',0,100)]],
 ['Rèn căn cơ','cultivation',false,{target:5},[number('target','Căn cơ mục tiêu',1,5)]],
 ['Dùng đan tu luyện','cultivation',false,{item:'essence',limit:3},[select('item','Đan',['essence']),limit]],
 ['Hồi phục sinh mệnh','combat',false,{threshold:35,item:'hpPill',limit:10},[number('threshold','Dưới HP (%)',1,100),select('item','Đan',['hpPill']),limit]],
 ['Hồi phục linh lực','combat',false,{threshold:25,item:'mpPill',limit:10},[number('threshold','Dưới MP (%)',1,100),select('item','Đan',['mpPill']),limit]],
 ['Săn quái khu vực','combat',false,{area:'',maxBattles:10},[target('area','ID khu vực (trống: hiện tại)'),number('maxBattles','Số trận mỗi ngày',1,10000)]],
 ['Khiêu chiến Boss đã chọn','combat',false,{enemy:'',limit:1},[target('enemy','ID Boss bắt buộc'),limit]],
 ['Phái linh thú thám hiểm','companions',false,{beast:''},[target('beast','ID linh thú (trống: phù hợp)')]],
 ['Thu hoạch hoạt động hoàn tất','cultivation',true,{},[]],
 ['Nhận nhiệm vụ hoàn tất','cultivation',true,{},[]],
 ['Nhận thành tựu hoàn tất','cultivation',true,{},[]],
 ['Nhận thưởng đồ giám','cultivation',true,{},[]],
 ['Cường hóa trang bị đang mặc','equipment',false,{target:5,limit:5},[number('target','Cấp mục tiêu',1,50),limit]],
 ['Tinh luyện trang bị đang mặc','equipment',false,{target:3,limit:5},[number('target','Cấp mục tiêu',1,25),limit]],
 ['Phân giải đồ dư an toàn','equipment',false,{maxRarity:0,limit:10},[number('maxRarity','Phẩm tối đa',0,2),limit]],
 ['Nâng pháp bảo ưu tiên','equipment',false,{artifact:'',kind:'level',target:5,limit:3},[target('artifact','ID pháp bảo'),select('kind','Nâng',['level','refine','awakening','spirit']),number('target','Cấp mục tiêu',1,50),limit]],
 ['Cho linh thú ăn','companions',false,{beast:'',limit:3},[target('beast','ID linh thú'),limit]],
 ['Nâng kỹ năng linh thú','companions',false,{beast:'',skill:'strike',target:2,limit:2},[target('beast','ID linh thú'),select('skill','Kỹ năng',['strike','elemental','support','ultimate']),number('target','Cấp mục tiêu',1,10),limit]],
 ['Tiếp năng khôi lỗi','companions',false,{puppet:'',threshold:25,limit:3},[target('puppet','ID khôi lỗi'),number('threshold','Dưới năng lượng (%)',0,99),limit]],
 ['Huấn luyện khôi lỗi','companions',false,{puppet:'',target:10,limit:3},[target('puppet','ID khôi lỗi'),number('target','Cấp mục tiêu',1,600),limit]],
 ['Nâng trận pháp','equipment',false,{formation:'',index:0,target:3,limit:3},[target('formation','ID trận pháp'),number('index','0: lõi; 1–4: trận kỳ',0,4),number('target','Cấp mục tiêu',1,25),limit]],
 ['Mua vật tư thiết yếu','combat',false,{allowlist:['hpPill','mpPill'],stock:3,limit:3},[field('allowlist','Danh sách cho phép','list'),number('stock','Tồn kho mục tiêu',1,99),limit]]
];
export const AUTO_CATALOG=Object.freeze(Object.fromEntries(definitions.map(([name,category,enabled,options,fields],i)=>{
 const id='AUTO-'+String(i+1).padStart(2,'0');return [id,{id,name,description:name+'; dùng điều kiện và chi phí gốc của trò chơi.',category,defaultEnabled:enabled,options,fields}];
})));
export const ESSENTIAL_ITEMS=Object.freeze(['hpPill','mpPill','herb','mat01','essence']);
export const DOMICILE_BUILDINGS=Object.freeze({
 meditation:{id:'meditation',name:'Tĩnh thất',description:'Mỗi cấp tăng 0,5% tốc độ tu luyện; tối đa 5%.'},
 field:{id:'field',name:'Linh điền',description:'Mỗi cấp tăng 0,3% sinh mệnh; thu hoạch linh dược tối đa một lần mỗi ngày.'},
 forge:{id:'forge',name:'Luyện khí phòng',description:'Mỗi cấp tăng 0,3% phòng ngự; tối đa 3%.'},
 array:{id:'array',name:'Tụ linh trận',description:'Mỗi cấp tăng 0,5% linh lực; tối đa 5%.'}
});
export const ENCOUNTER_KINDS=Object.freeze({
 cultivation:{name:'Linh quang tu luyện',description:'Lĩnh ngộ một lượng tu vi có giới hạn.'},
 herb:{name:'Linh dược hiện thế',description:'Hái hai linh dược; giữ nguyên mọi tài nguyên cũ.'},
 ruins:{name:'Di tích cổ',description:'Tìm một Cường Hóa Thạch trong di tích.'},
 merchant:{name:'Hành thương',description:'Đổi 4 linh thạch lấy một linh dược. Có thể bỏ qua.'},
 phenomenon:{name:'Thiên tượng',description:'Quan sát thiên tượng để tăng một điểm minh tâm, tối đa 100.'},
 beast:{name:'Dấu vết linh thú',description:'Tìm một Yêu đan phục vụ đồng hành.'}
});
