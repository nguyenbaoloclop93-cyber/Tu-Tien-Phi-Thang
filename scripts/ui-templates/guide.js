// Seven-step self-paced introduction, available from every screen.
import {ico} from './icons.js';
import {esc,action,dialogHead} from './helpers.js';
export const GUIDE=[
 {title:'Sơ Nhập Tiên Môn',desc:'Đạo hiệu, linh căn, thiên phú và độ khó tạo nên lối tu hành của bạn. Mọi lựa chọn đều có điểm mạnh riêng.',page:'character',cta:'Xem nhân vật'},
 {title:'Hấp Thụ Linh Khí',desc:'Tĩnh tọa sinh tu vi liên tục. Mỗi đại cảnh giới có tỷ lệ bạo kích khác nhau; tu vi dư vẫn được giữ lại.',page:'cultivate',cta:'Đến Tu luyện'},
 {title:'Nguyên Liệu Phá Cảnh',desc:'Trong mười cấp đầu của Luyện Thể, chỉ cần đủ nguyên liệu. Bấm "Tìm nguồn" bên cạnh vật phẩm còn thiếu để đến đúng bãi săn.',page:'cultivate',cta:'Xem Đột phá'},
 {title:'Sơ Chiến Yêu Thú',desc:'Chọn đối thủ theo màu cấp bậc. Chiến đấu tính HP, MP, kỹ năng và rủi ro; nhận bảng chiến lợi phẩm sau trận.',page:'combat',cta:'Đến Chiến đấu'},
 {title:'Hành Trang Tu Tiên',desc:'Túi đồ chứa nguyên liệu, đan dược và trang bị. Đọc nguồn xuất hiện và khóa vật phẩm quý trước khi bán hoặc phân giải.',page:'bag',cta:'Mở Túi đồ'},
 {title:'Săn Liên Tục',desc:'Thiết lập số quái, điều kiện dừng, HP tối thiểu và chế độ thu thập. Vẫn có thể chuyển trang khi phiên săn đang diễn ra.',page:'combat',cta:'Xem Săn liên tục'},
 {title:'Tu Đạo Và Mục Tiêu',desc:'Rèn căn cơ, theo dõi Đạo Tâm, điều kiện đại khảo nghiệm. Khi chưa biết cần làm gì, hãy xem mục Tu luyện và nguồn nguyên liệu.',page:'dao',cta:'Vào Tu đạo'}
];
export function guideHtml(index=0){
 const i=Math.min(GUIDE.length-1,Math.max(0,index)),g=GUIDE[i];
 return dialogHead('Cẩm Nang Tu Tiên','Sơ Nhập Tiên Môn · '+(i+1)+'/'+GUIDE.length)+
 '<div class="tutorial-progress" role="progressbar" aria-valuenow="'+(i+1)+'" aria-valuemin="1" aria-valuemax="7"><i style="width:'+((i+1)/GUIDE.length*100)+'%"></i></div>'+
 '<div class="tutorial-art">'+ico(['user','lotus','mountain','swords','bag','compass','pagoda'][i],33)+'</div>'+
 '<h3>'+esc(g.title)+'</h3><p class="guide-copy">'+esc(g.desc)+'</p>'+
 '<div class="rowbuttons">'+(i? action('guidePrev','Trước','left','btn secondary'):'')+action('guideGo:'+g.page,g.cta,'compass')+action(i===GUIDE.length-1?'guideFinish':'guideNext',i===GUIDE.length-1?'Hoàn thành':'Tiếp theo','right','btn primary')+'</div>'+
 '<div class="rowbuttons">'+action('guideClose','Để sau','close','btn glass')+'</div>';
}
