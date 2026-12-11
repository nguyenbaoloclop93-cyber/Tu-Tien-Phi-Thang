import {PETS} from '../trades/materials.js';
import {REALMS} from '../data.js';
import {ELEMENTS} from './catalog.js';

export const COMPANION_STRATEGIES={balanced:'Cân bằng',attack:'Tập kích',defense:'Hộ chủ'};
export const BEAST_SLOTS={weapon:'Lợi trảo / binh khí',head:'Thú quan',armor:'Thú giáp',boots:'Túc giáp',neck:'Linh hoàn',ring:'Thú giới',jade:'Huyết ngọc',charm:'Hộ thú phù',shoulder:'Giáp vai',orb:'Mệnh châu'};
export const PUPPET_SLOTS={...BEAST_SLOTS,belt:'Truyền động',mirror:'Hộ tâm cơ'};
export const COMPANION_SKILLS={
 strike:{name:'Liên Kích',level:1,mp:3,cd:3600,kind:'attack',desc:'Đòn riêng của đồng hành, tiêu hao linh lực và hồi chiêu độc lập.'},
 elemental:{name:'Ngũ Hành Tức',level:10,mp:7,cd:7000,kind:'elemental',desc:'Công kích nguyên tố, có lợi thế khi khắc hệ mục tiêu.'},
 support:{name:'Linh Tức Hộ Chủ',level:20,mp:10,cd:12000,kind:'support',desc:'Trị thương cho chủ nhân hoặc tạo lớp hộ thuẫn tùy chiến lược.'},
 ultimate:{name:'Huyết Mạch Cộng Minh',level:40,mp:14,cd:18000,kind:'ultimate',desc:'Đòn huyết mạch mạnh; phối hợp cùng hệ giữa linh thú và khôi lỗi tăng thêm 5%.'}
};
const exclusives=['Sơn Linh Lộc','Thanh Phong Ly','Bích Ngọc Kỳ Lân','Kim Đan Bạch Hổ','Nguyên Hồn Cửu Vĩ','Hóa Thần Huyền Điểu','Hư Không Vân Kình','Hợp Linh Long Mã','Đại Thừa Ngọc Giao','Độ Kiếp Lôi Long'];
const commonNames=['Mộc Linh Miêu','Hỏa Nhãn Viên','Hàn Tuyền Ngư','Kim Giáp Trùng','Thổ Linh Hùng','Ngân Nguyệt Lang','Thanh Vân Tước','Xích Vũ Ưng','Băng Tằm','Tử Điện Lôi Báo','Hoa Linh Điểu','Cổ Nham Quy','Kim Diệm Sư','Thanh Tâm Thỏ','Tinh Hà Lân','Địa Mạch Long','Lưu Ly Điệp','U Minh Miêu','Vạn Tượng Tê','Thiên Âm Hạc','Huyền Hải Côn','Ngũ Sắc Khổng Tước'];
const legacy=PETS.map((p,i)=>[p.id,{id:p.id,name:p.name,realm:Math.floor((p.stage-1)/4)+1,element:p.element,price:p.price,desc:p.use,legacy:true,role:['support','guard','attack'][i%3],exclusiveRealm:null}]);
const signature=exclusives.map((name,i)=>{const realm=i+1,id='beast_exclusive_'+realm;return [id,{id,name,realm,element:ELEMENTS[i%5],price:60+realm*30,exclusiveRealm:realm,legacy:false,role:['guard','attack','support'][i%3],desc:'Linh thú truyền thừa riêng của '+REALMS[realm]+'. Thuần dưỡng bằng khế ước cảnh giới; vẫn có thể sưu tầm khi đã vượt cảnh giới.'}];});
const common=commonNames.map((name,i)=>{const realm=1+Math.floor(i*10/commonNames.length),id='beast_wild_'+(i+1);return [id,{id,name,realm,element:ELEMENTS[(i+2)%5],price:40+realm*25,exclusiveRealm:null,legacy:false,role:['attack','support','guard'][i%3],desc:'Linh thú hoang dã ở vùng '+REALMS[realm]+'. Trứng linh thú ấp theo thời gian; có thể luyện cấp, tiến hóa và phối hợp ngũ hành.'}];});
export const BEASTS=Object.freeze(Object.fromEntries([...legacy,...signature,...common]));
const puppetKinds=['Hộ Pháp','Phá Quân','Linh Cơ','Trấn Sơn','Phi Kiếm'];
const puppetTiers=['Thanh Đồng','Huyền Thiết','Tử Kim','Vạn Tượng'];
export const PUPPETS=Object.freeze(Object.fromEntries(puppetTiers.flatMap((tier,t)=>puppetKinds.map((kind,i)=>{
 const id='puppet_'+(t*5+i+1),realm=Math.min(10,3+t*2+Math.floor(i/3));
 return [id,{id,name:tier+' '+kind,realm,element:ELEMENTS[i],price:100+realm*50,role:['guard','attack','support','guard','attack'][i],desc:'Cơ quan '+kind+' dùng linh hạch để hoạt động. Xuất chiến riêng một khôi lỗi, tối đa 12 trang bị; hết năng lượng sẽ dừng hành động.'}];
}))));
