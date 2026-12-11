// Generated private family; canonical inputs remain separate.
// inputs-sha256: af1d267f2f8b9cf2f3addaa057d8deacb845f78e93d0adecf9d352293d72b6bf
import {expandRoster} from "./encounters.js";
import {deferredObject} from "./lazy-private.js";
// Generated from the canonical world factory. Do not edit IDs or areas by hand.
// source-sha256: 2a8382a1a4664901f58cf94ebbd4019969d20376b33b04582257431f399335e2
export const AREAS={"village":{"id":"village","name":"Thanh Vân Thôn","stage":0,"density":1,"resource":"mat01","icon":"pagoda","desc":"Đường mòn sau lũy trúc dẫn từ ruộng thuốc tới ngôi miếu bỏ hoang. Dân thôn nhờ người nhập đạo giữ yên đường hái thuốc.","realm":0,"danger":1,"eliteChance":0.14,"hiddenChance":0.012,"enemies":["wolf","fieldrat","fox","golem","reedrook","village_normal_3","village_normal_4","village_normal_5","village_normal_6","village_normal_7","village_normal_8","village_normal_9","village_normal_10","village_normal_11","village_normal_12","village_normal_13","village_elite_1","village_elite_2","village_elite_3","village_elite_4","village_leader_1"],"boss":"rootboar","hidden":"wellspirit"},"forest":{"id":"forest","name":"Hắc Phong Lâm","stage":1,"density":1.1,"resource":"mat03","icon":"leaf","desc":"Gió rít xuyên rừng tùng tối. Dấu vuốt trên vỏ cây vạch đường về hang của bầy sói đen.","realm":1,"danger":2,"eliteChance":0.152,"hiddenChance":0.0138,"enemies":["barklynx","thornspider","ironwoodbear","forestpoacher","windwolf","forest_normal_3","forest_normal_4","forest_normal_5","forest_normal_6","forest_normal_7","forest_normal_8","forest_normal_9","forest_normal_10","forest_normal_11","forest_normal_12","forest_normal_13","forest_elite_1","forest_elite_2","forest_elite_3","forest_elite_4","forest_leader_1"],"boss":"blackwolfking","hidden":"nightmoth"},"mountain":{"id":"mountain","name":"Thanh Vân Sơn","stage":5,"density":1.22,"resource":"mat05","icon":"mountain","desc":"Bậc đá xuyên tầng mây đưa đến rừng tùng nơi linh mạch lộ thiên. Hơi núi nuôi dưỡng các giống linh thú.","realm":2,"danger":3,"eliteChance":0.164,"hiddenChance":0.0156,"enemies":["cloudcrane","pineape","cloudram","jadeacolyte","coppercrow","mountain_normal_3","mountain_normal_4","mountain_normal_5","mountain_normal_6","mountain_normal_7","mountain_normal_8","mountain_normal_9","mountain_normal_10","mountain_normal_11","mountain_normal_12","mountain_normal_13","mountain_elite_1","mountain_elite_2","mountain_elite_3","mountain_elite_4","mountain_leader_1"],"boss":"woodking","hidden":"moonbamboo"},"valley":{"id":"valley","name":"Vạn Thú Cốc","stage":9,"density":1.35,"resource":"mat07","icon":"wolf","desc":"Hơi độc lơ lửng trên đầm lầy. Bầy thú tụ về cốc theo mùa thay vảy của Huyền Xà.","realm":3,"danger":4,"eliteChance":0.176,"hiddenChance":0.0174,"enemies":["mossadder","talonboar","marshfrog","redmantis","valleytamer","valley_normal_3","valley_normal_4","valley_normal_5","valley_normal_6","valley_normal_7","valley_normal_8","valley_normal_9","valley_normal_10","valley_normal_11","valley_normal_12","valley_normal_13","valley_elite_1","valley_elite_2","valley_elite_3","valley_elite_4","valley_leader_1"],"boss":"hydra","hidden":"ambercentipede"},"ember":{"id":"ember","name":"Xích Viêm Sơn Mạch","stage":13,"density":1.49,"resource":"mat09","icon":"flame","desc":"Đá đen trôi trên những dòng dung nham. Lò rèn bỏ hoang vẫn đỏ lửa mỗi khi hỏa long tỉnh giấc.","realm":4,"danger":5,"eliteChance":0.188,"hiddenChance":0.0192,"enemies":["cinderskink","basaltguard","sulfurwasp","coalsmith","magmastag","ember_normal_3","ember_normal_4","ember_normal_5","ember_normal_6","ember_normal_7","ember_normal_8","ember_normal_9","ember_normal_10","ember_normal_11","ember_normal_12","ember_normal_13","ember_elite_1","ember_elite_2","ember_elite_3","ember_elite_4","ember_leader_1"],"boss":"firedragon","hidden":"furnacebird"},"glacier":{"id":"glacier","name":"Huyền Băng Cốc","stage":17,"density":1.65,"resource":"mat11","icon":"drop","desc":"Dưới lớp băng vạn niên còn nguyên dấu chân cổ thú. Tiếng nứt từ lòng hồ báo hiệu ma giao trở mình.","realm":5,"danger":6,"eliteChance":0.2,"hiddenChance":0.021,"enemies":["snowstoat","iceshell","snowvulture","icehermit","iceknight","glacier_normal_3","glacier_normal_4","glacier_normal_5","glacier_normal_6","glacier_normal_7","glacier_normal_8","glacier_normal_9","glacier_normal_10","glacier_normal_11","glacier_normal_12","glacier_normal_13","glacier_elite_1","glacier_elite_2","glacier_elite_3","glacier_elite_4","glacier_leader_1"],"boss":"frostwyrm","hidden":"mirrorseal"},"shadow":{"id":"shadow","name":"U Minh Cấm Địa","stage":21,"density":1.82,"resource":"mat13","icon":"moon","desc":"Đèn dẫn hồn dọc con đường đá đã tắt. Minh khí tuôn lên từ những tấm bia mất tên.","realm":6,"danger":7,"eliteChance":0.212,"hiddenChance":0.0228,"enemies":["ghostbat","tombwight","ashjackal","soulreaver","gravegeneral","shadow_normal_3","shadow_normal_4","shadow_normal_5","shadow_normal_6","shadow_normal_7","shadow_normal_8","shadow_normal_9","shadow_normal_10","shadow_normal_11","shadow_normal_12","shadow_normal_13","shadow_elite_1","shadow_elite_2","shadow_elite_3","shadow_leader_1"],"boss":"wraithking","hidden":"lanternmatron"},"sea":{"id":"sea","name":"Vô Tận Hải","stage":25,"density":2,"resource":"mat15","icon":"drop","desc":"Luồng chảy linh khí tụ dưới quần đảo san hô. Sau mỗi đợt thủy triều, tiếng hát của cự kình lại gần hơn.","realm":7,"danger":8,"eliteChance":0.224,"hiddenChance":0.0246,"enemies":["reefshark","coppercrab","brinejelly","tidecorsair","stormray","sea_normal_3","sea_normal_4","sea_normal_5","sea_normal_6","sea_normal_7","sea_normal_8","sea_normal_9","sea_normal_10","sea_normal_11","sea_normal_12","sea_elite_1","sea_elite_2","sea_elite_3","sea_leader_1"],"boss":"deepwhale","hidden":"pearlsiren"},"battlefield":{"id":"battlefield","name":"Thượng Cổ Chiến Trường","stage":29,"density":2.19,"resource":"mat17","icon":"swords","desc":"Chiến kỳ mục nát vùi giữa biển binh khí. Mỗi hồi trống dưới đất lại gọi một đạo quân gầy dựng từ tàn niệm.","realm":8,"danger":9,"eliteChance":0.236,"hiddenChance":0.0264,"enemies":["rustlancer","carrionmare","bladelocust","wardrummer","siegeox","battlefield_normal_3","battlefield_normal_4","battlefield_normal_5","battlefield_normal_6","battlefield_normal_7","battlefield_normal_8","battlefield_normal_9","battlefield_normal_10","battlefield_normal_11","battlefield_normal_12","battlefield_elite_1","battlefield_elite_2","battlefield_elite_3"],"boss":"ancientmarshal","hidden":"oathbanner"},"abyss":{"id":"abyss","name":"Thiên Uyên","stage":33,"density":2.4,"resource":"mat19","icon":"moon","desc":"Ánh ngày biến mất sau tầng mây đen dưới vực. Các đảo đá trôi dạt kéo thành trận đồ quanh tòa ma điện.","realm":9,"danger":10,"eliteChance":0.248,"hiddenChance":0.0282,"enemies":["riftmarten","inkeel","fallenidol","voiddisciple","shadeyak","abyss_normal_3","abyss_normal_4","abyss_normal_5","abyss_normal_6","abyss_normal_7","abyss_normal_8","abyss_normal_9","abyss_normal_10","abyss_normal_11","abyss_normal_12","abyss_elite_1","abyss_elite_2","abyss_elite_3"],"boss":"abysslord","hidden":"starlesshermit"},"altar":{"id":"altar","name":"Phi Thăng Đài","stage":37,"density":2.64,"resource":"mat20","icon":"sparkle","desc":"Chín tầng thềm ngọc nằm giữa biển mây. Người giữ đài thử kiếm khí của khách trước cổng cổ.","realm":10,"danger":11,"eliteChance":0.26,"hiddenChance":0.03,"enemies":["cloudwarden","dawnfalcon","pearlserpent","gatechallenger","sealkeeper","altar_normal_3","altar_normal_4","altar_normal_5","altar_normal_6","altar_normal_7","altar_normal_8","altar_normal_9","altar_normal_10","altar_normal_11","altar_normal_12","altar_elite_1","altar_elite_2","altar_elite_3"],"boss":"ascensionkeeper","hidden":"starloom"}};
export const ENEMY_IDS=Object.freeze(["wolf","fieldrat","fox","golem","reedrook","rootboar","wellspirit","barklynx","thornspider","ironwoodbear","forestpoacher","windwolf","blackwolfking","nightmoth","cloudcrane","pineape","cloudram","jadeacolyte","coppercrow","woodking","moonbamboo","mossadder","talonboar","marshfrog","redmantis","valleytamer","hydra","ambercentipede","cinderskink","basaltguard","sulfurwasp","coalsmith","magmastag","firedragon","furnacebird","snowstoat","iceshell","snowvulture","icehermit","iceknight","frostwyrm","mirrorseal","ghostbat","tombwight","ashjackal","soulreaver","gravegeneral","wraithking","lanternmatron","reefshark","coppercrab","brinejelly","tidecorsair","stormray","deepwhale","pearlsiren","rustlancer","carrionmare","bladelocust","wardrummer","siegeox","ancientmarshal","oathbanner","riftmarten","inkeel","fallenidol","voiddisciple","shadeyak","abysslord","starlesshermit","cloudwarden","dawnfalcon","pearlserpent","gatechallenger","sealkeeper","ascensionkeeper","starloom","village_normal_3","village_normal_4","village_normal_5","village_normal_6","village_normal_7","village_normal_8","village_normal_9","village_normal_10","village_normal_11","village_normal_12","village_normal_13","village_elite_1","village_elite_2","village_elite_3","village_elite_4","village_leader_1","forest_normal_3","forest_normal_4","forest_normal_5","forest_normal_6","forest_normal_7","forest_normal_8","forest_normal_9","forest_normal_10","forest_normal_11","forest_normal_12","forest_normal_13","forest_elite_1","forest_elite_2","forest_elite_3","forest_elite_4","forest_leader_1","mountain_normal_3","mountain_normal_4","mountain_normal_5","mountain_normal_6","mountain_normal_7","mountain_normal_8","mountain_normal_9","mountain_normal_10","mountain_normal_11","mountain_normal_12","mountain_normal_13","mountain_elite_1","mountain_elite_2","mountain_elite_3","mountain_elite_4","mountain_leader_1","valley_normal_3","valley_normal_4","valley_normal_5","valley_normal_6","valley_normal_7","valley_normal_8","valley_normal_9","valley_normal_10","valley_normal_11","valley_normal_12","valley_normal_13","valley_elite_1","valley_elite_2","valley_elite_3","valley_elite_4","valley_leader_1","ember_normal_3","ember_normal_4","ember_normal_5","ember_normal_6","ember_normal_7","ember_normal_8","ember_normal_9","ember_normal_10","ember_normal_11","ember_normal_12","ember_normal_13","ember_elite_1","ember_elite_2","ember_elite_3","ember_elite_4","ember_leader_1","glacier_normal_3","glacier_normal_4","glacier_normal_5","glacier_normal_6","glacier_normal_7","glacier_normal_8","glacier_normal_9","glacier_normal_10","glacier_normal_11","glacier_normal_12","glacier_normal_13","glacier_elite_1","glacier_elite_2","glacier_elite_3","glacier_elite_4","glacier_leader_1","shadow_normal_3","shadow_normal_4","shadow_normal_5","shadow_normal_6","shadow_normal_7","shadow_normal_8","shadow_normal_9","shadow_normal_10","shadow_normal_11","shadow_normal_12","shadow_normal_13","shadow_elite_1","shadow_elite_2","shadow_elite_3","shadow_leader_1","sea_normal_3","sea_normal_4","sea_normal_5","sea_normal_6","sea_normal_7","sea_normal_8","sea_normal_9","sea_normal_10","sea_normal_11","sea_normal_12","sea_elite_1","sea_elite_2","sea_elite_3","sea_leader_1","battlefield_normal_3","battlefield_normal_4","battlefield_normal_5","battlefield_normal_6","battlefield_normal_7","battlefield_normal_8","battlefield_normal_9","battlefield_normal_10","battlefield_normal_11","battlefield_normal_12","battlefield_elite_1","battlefield_elite_2","battlefield_elite_3","abyss_normal_3","abyss_normal_4","abyss_normal_5","abyss_normal_6","abyss_normal_7","abyss_normal_8","abyss_normal_9","abyss_normal_10","abyss_normal_11","abyss_normal_12","abyss_elite_1","abyss_elite_2","abyss_elite_3","altar_normal_3","altar_normal_4","altar_normal_5","altar_normal_6","altar_normal_7","altar_normal_8","altar_normal_9","altar_normal_10","altar_normal_11","altar_normal_12","altar_elite_1","altar_elite_2","altar_elite_3"]);
// Original catalogue factory; data and alias construction are unchanged.
function buildWorld(){
// Stable IDs are persisted in character saves. Each roster ends with its
// regional guardian and a separate hidden encounter.
const regions = [
  {
    id: 'village', name: 'Thanh Vân Thôn', stage: 0, density: 1, resource: 'mat01', icon: 'pagoda',
    desc: 'Đường mòn sau lũy trúc dẫn từ ruộng thuốc tới ngôi miếu bỏ hoang. Dân thôn nhờ người nhập đạo giữ yên đường hái thuốc.',
    roster: [
      ['wolf', 'Thanh Lang', 'Dã thú', 'normal', 'moc', 'swift', 'slash', 'Sói lông xanh rình bên bờ suối, vồ nhanh rồi lùi vào bụi trúc.', 0],
      ['fieldrat', 'Điền Thử Răng Sắt', 'Dã thú', 'normal', 'tho', 'wall', 'sunder', 'Chuột đồng gặm quặng sắt, dùng răng cửa cắn vỡ giáp mỏng.', 0],
      ['fox', 'Xích Hồ', 'Yêu thú', 'normal', 'hoa', 'caster', 'ember', 'Chóp đuôi đỏ đánh lửa mỗi khi yêu hồ phóng qua bờ ruộng.', 1],
      ['golem', 'Thạch Linh', 'Linh thú hoang dã', 'elite', 'tho', 'wall', 'fortify stun', 'Linh thạch ở miếu cổ hóa hình, ghép đá vụn thành một lớp giáp nặng.', 3],
      ['reedrook', 'Ô Nha Đầu Đàn', 'Dã thú', 'leader', 'kim', 'swift', 'focus slash', 'Đầu đàn quạ mỏ bạc bám theo xe lương và lao xuống từ ngọn đa.', 1],
      ['rootboar', 'Sơn Trư Cổ Thụ', 'Boss khu vực', 'boss', 'moc', 'wall', 'fortify sunder', 'Nanh lợn rừng quấn rễ cổ thụ. Khi bị thương, rễ đan thành giáp bảo vệ thân.', 0, 'shield'],
      ['wellspirit', 'Linh Ngư Giếng Cạn', 'Linh thú hoang dã', 'hidden', 'thuy', 'healer', 'mend frost', 'Mạch nước ngầm dâng lên để lộ cá bạc trăm tuổi, quanh thân phủ sương lạnh.', 1, 'heal']
    ]
  },
  {
    id: 'forest', name: 'Hắc Phong Lâm', stage: 1, density: 1.10, resource: 'mat03', icon: 'leaf',
    desc: 'Gió rít xuyên rừng tùng tối. Dấu vuốt trên vỏ cây vạch đường về hang của bầy sói đen.',
    roster: [
      ['barklynx', 'Miêu Rừng Vân Mộc', 'Dã thú', 'normal', 'moc', 'swift', 'slash', 'Lẫn vào vân gỗ, mèo rừng bật khỏi thân cây để cào sườn đối thủ.', 0],
      ['thornspider', 'Chu Nhện Gai', 'Yêu thú', 'normal', 'moc', 'caster', 'venom', 'Tấm lưới ngang lối mòn nhỏ những giọt độc lên con mồi.', 0],
      ['ironwoodbear', 'Hùng Thiết Bì', 'Dã thú', 'normal', 'tho', 'wall', 'fortify', 'Gấu xám cọ vai vào nhựa tùng, lâu ngày thành lớp da cứng như đá.', 1],
      ['forestpoacher', 'Kẻ Săn Sương Đen', 'Tà tu', 'elite', 'thuy', 'blade', 'weaken sunder', 'Tay săn trộm dùng phấn sương bám lên mắt và kẽ giáp của khách qua rừng.', 1],
      ['windwolf', 'Lang Tiên Phong', 'Yêu thú', 'leader', 'kim', 'swift', 'focus slash', 'Con sói trinh sát của Lang Vương đánh hơi linh lực rồi dẫn đàn đến.', 2],
      ['blackwolfking', 'Hắc Phong Lang Vương', 'Boss khu vực', 'boss', 'kim', 'blade', 'focus sunder slash', 'Khi huyết khí dâng cao, Lang Vương gầm lên và tung những cú vồ dồn dập.', 1, 'fury'],
      ['nightmoth', 'Dạ Điệp Thực Mộng', 'Ma thú', 'hidden', 'moc', 'caster', 'weaken venom', 'Hương bào tử trên cánh bướm đen làm tê tay kiếm sĩ dưới tán tùng.', 2, 'shift']
    ]
  },
  {
    id: 'mountain', name: 'Thanh Vân Sơn', stage: 5, density: 1.22, resource: 'mat05', icon: 'mountain',
    desc: 'Bậc đá xuyên tầng mây đưa đến rừng tùng nơi linh mạch lộ thiên. Hơi núi nuôi dưỡng các giống linh thú.',
    roster: [
      ['cloudcrane', 'Vân Hạc', 'Linh thú hoang dã', 'normal', 'thuy', 'swift', 'frost', 'Hạc bạch đập cánh rắc sương lạnh lên những bậc thềm dốc.', 0],
      ['pineape', 'Tùng Viên', 'Yêu thú', 'normal', 'moc', 'blade', 'stun', 'Linh viên chuyền cành, ném quả tùng nặng vào huyệt vai.', 0],
      ['cloudram', 'Giác Dương Vân Lĩnh', 'Dã thú', 'normal', 'tho', 'wall', 'sunder', 'Cặp sừng xám cày thẳng qua sườn núi, hất tung đá chắn đường.', 1],
      ['jadeacolyte', 'Kiếm Khách Áo Lục', 'Tu sĩ đối địch', 'elite', 'kim', 'blade', 'slash shield', 'Kiếm khách tranh quyền khai mạch dựng kiếm bình trên con dốc hẹp.', 1],
      ['coppercrow', 'Đồng Vũ Ưng', 'Linh thú hoang dã', 'leader', 'kim', 'swift', 'sunder focus', 'Đại bàng rụng một lông đồng mỗi lần bổ qua khe núi.', 2],
      ['woodking', 'Thanh Mộc Yêu Vương', 'Boss khu vực', 'boss', 'moc', 'healer', 'venom mend fortify', 'Thân tùng ngàn năm dẫn nhựa xanh từ linh mạch về những vết kiếm trên vỏ.', 1, 'heal'],
      ['moonbamboo', 'Trúc Ảnh Chân Linh', 'Linh thú hoang dã', 'hidden', 'moc', 'swift', 'shield weaken', 'Bóng trúc tách khỏi vách núi, mượn sương sớm để đổi hướng xuất chiêu.', 2, 'shift']
    ]
  },
  {
    id: 'valley', name: 'Vạn Thú Cốc', stage: 9, density: 1.35, resource: 'mat07', icon: 'wolf',
    desc: 'Hơi độc lơ lửng trên đầm lầy. Bầy thú tụ về cốc theo mùa thay vảy của Huyền Xà.',
    roster: [
      ['mossadder', 'Xà Rêu Lục', 'Yêu thú', 'normal', 'moc', 'caster', 'venom', 'Màu rêu trên vảy che đi dấu trườn dẫn đến ổ rắn nước.', 0],
      ['talonboar', 'Trư Răng Móc', 'Dã thú', 'normal', 'tho', 'blade', 'sunder', 'Cặp nanh cong móc ngược khiến giáp da rách toạc khi bị húc.', 0],
      ['marshfrog', 'Thiềm Thạch Thanh', 'Linh thú hoang dã', 'normal', 'thuy', 'wall', 'stun', 'Tiếng ếch vọng từ bãi đá đánh chấn động nền đất ẩm.', 1],
      ['redmantis', 'Huyết Liêm Đường Lang', 'Ma thú', 'elite', 'kim', 'swift', 'sunder slash', 'Đôi càng đỏ mở ra thành hai lưỡi liềm bén đến tận sống lưng.', 1],
      ['valleytamer', 'Ngự Thú Khách', 'Tu sĩ đối địch', 'leader', 'moc', 'healer', 'mend weaken', 'Kẻ thuần thú dùng tiêu tre dẫn khí độc tụ lại quanh người lạ.', 2],
      ['hydra', 'Tam Đầu Huyền Xà', 'Boss khu vực', 'boss', 'thuy', 'caster', 'venom frost sunder', 'Ba đầu dùng ba dòng linh khí, thay nhau phun nọc và đóng băng bờ đầm.', 1, 'shift'],
      ['ambercentipede', 'Hổ Phách Ngô Công', 'Cổ thú', 'hidden', 'tho', 'wall', 'venom fortify', 'Các đốt giáp hổ phách khép lại khi con rết chui vào đáy hang sâu.', 2, 'shield']
    ]
  },
  {
    id: 'ember', name: 'Xích Viêm Sơn Mạch', stage: 13, density: 1.49, resource: 'mat09', icon: 'flame',
    desc: 'Đá đen trôi trên những dòng dung nham. Lò rèn bỏ hoang vẫn đỏ lửa mỗi khi hỏa long tỉnh giấc.',
    roster: [
      ['cinderskink', 'Thằn Lằn Tàn Lửa', 'Yêu thú', 'normal', 'hoa', 'swift', 'ember', 'Mỗi bước bò để lại một tàn than hồng giữa các khe nham.', 0],
      ['basaltguard', 'Khôi Lỗi Huyền Nham', 'Khôi lỗi', 'normal', 'tho', 'wall', 'fortify', 'Khôi lỗi coi lò bồi thêm đá núi lửa vào vết nứt trên vai.', 0],
      ['sulfurwasp', 'Phong Châm Lưu Hoàng', 'Dã thú', 'normal', 'moc', 'caster', 'venom', 'Kim chích ngả vàng do nhiều đời làm tổ trên miệng phun khí độc.', 1],
      ['coalsmith', 'Hắc Hỏa Tượng Sư', 'Tà tu', 'elite', 'kim', 'blade', 'sunder ember', 'Thợ rèn sa ngã nện búa nung đỏ vào chỗ mềm trên áo giáp.', 1],
      ['magmastag', 'Nham Lộc Liệt Giác', 'Linh thú hoang dã', 'leader', 'hoa', 'blade', 'focus stun', 'Sừng hươu đâm thủng vỏ đá, tuôn lên mạch nhiệt dưới chân đối thủ.', 2],
      ['firedragon', 'Xích Viêm Hỏa Long', 'Boss khu vực', 'boss', 'hoa', 'blade', 'ember focus stun', 'Long lân rực trắng khi hỏa tâm chạm ngưỡng, làm đầm dung nham dậy sóng.', 1, 'fury'],
      ['furnacebird', 'Tàn Dương Xích Tước', 'Cổ thú', 'hidden', 'hoa', 'healer', 'ember mend', 'Giữa đống tro tàn, chim lửa hồi sinh bằng khí nóng từ lò cổ.', 2, 'heal']
    ]
  },
  {
    id: 'glacier', name: 'Huyền Băng Cốc', stage: 17, density: 1.65, resource: 'mat11', icon: 'drop',
    desc: 'Dưới lớp băng vạn niên còn nguyên dấu chân cổ thú. Tiếng nứt từ lòng hồ báo hiệu ma giao trở mình.',
    roster: [
      ['snowstoat', 'Bạch Tuyết Điêu', 'Linh thú hoang dã', 'normal', 'thuy', 'swift', 'frost', 'Chồn tuyết luồn qua nhũ băng, cào những vệt lạnh thấu xương.', 0],
      ['iceshell', 'Băng Giáp Quy', 'Yêu thú', 'normal', 'tho', 'wall', 'shield', 'Mai rùa đóng từng tầng băng trong, khúc xạ ánh sáng từ vách cốc.', 0],
      ['snowvulture', 'Tuyết Thứu', 'Dã thú', 'normal', 'kim', 'swift', 'sunder', 'Đầu mỏ như đục thép của chim thứu bổ xuống từ rìa tuyết lở.', 1],
      ['icehermit', 'Ẩn Sĩ Lam Băng', 'Tu sĩ đối địch', 'elite', 'thuy', 'healer', 'mend frost', 'Người giữ hồ vận băng khí thành kim châm và dùng tuyết dập vết thương.', 1],
      ['iceknight', 'Kỵ Sĩ Hàn Tinh', 'Khôi lỗi', 'leader', 'kim', 'wall', 'fortify stun', 'Khôi lỗi cưỡi chiến mã bằng băng tuần tra vết nứt trên mặt hồ.', 2],
      ['frostwyrm', 'Huyền Băng Ma Giao', 'Boss khu vực', 'boss', 'thuy', 'wall', 'frost shield weaken', 'Ma giao kéo hơi lạnh từ lòng hồ, kết chiến giáp băng trên lớp vảy đen.', 1, 'shield'],
      ['mirrorseal', 'Linh Báo Kính Vực', 'Linh thú hoang dã', 'hidden', 'thuy', 'swift', 'frost focus', 'Bóng báo đi xuyên những vách băng phản chiếu, xuất hiện ở phía ngược ánh trăng.', 2, 'fury']
    ]
  },
  {
    id: 'shadow', name: 'U Minh Cấm Địa', stage: 21, density: 1.82, resource: 'mat13', icon: 'moon',
    desc: 'Đèn dẫn hồn dọc con đường đá đã tắt. Minh khí tuôn lên từ những tấm bia mất tên.',
    roster: [
      ['ghostbat', 'Phệ Âm Bức', 'Ma thú', 'normal', 'thuy', 'swift', 'weaken', 'Tiếng vỗ cánh rỗng hút mất dư âm pháp quyết trong đêm đen.', 0],
      ['tombwight', 'Thi Nô Mộ Đá', 'Khôi lỗi', 'normal', 'tho', 'wall', 'stun', 'Ấn cổ trên trán khiến thi nô vẫn canh cửa mộ đã sụp.', 0],
      ['ashjackal', 'Minh Khuyển Tro Tàn', 'Ma thú', 'normal', 'hoa', 'blade', 'ember', 'Hơi thở ma khuyển mang màu tro xám nhưng thiêu rụi linh phù.', 1],
      ['soulreaver', 'Dẫn Hồn Sứ', 'Ma tu', 'elite', 'moc', 'caster', 'venom weaken', 'Dây chuông cốt rung lên, kéo độc âm quấn quanh người xâm nhập.', 1],
      ['gravegeneral', 'Quỷ Tướng Trấn Bia', 'Tà tu', 'leader', 'kim', 'wall', 'shield sunder', 'Chiến tướng khoác một nửa bia mộ như tấm khiên nặng.', 2],
      ['wraithking', 'U Minh Quỷ Vương', 'Boss khu vực', 'boss', 'moc', 'healer', 'weaken mend venom', 'Quỷ Vương rút minh khí từ phù văn dưới nền mộ để nối lại bóng hình tan vỡ.', 1, 'heal'],
      ['lanternmatron', 'Bà Lão Đèn Xương', 'Ma tu', 'hidden', 'hoa', 'caster', 'ember stun', 'Đèn xương vụt đổi màu, soi rõ kẻ vượt qua hàng bia thứ mười ba.', 2, 'shift']
    ]
  },
  {
    id: 'sea', name: 'Vô Tận Hải', stage: 25, density: 2, resource: 'mat15', icon: 'drop',
    desc: 'Luồng chảy linh khí tụ dưới quần đảo san hô. Sau mỗi đợt thủy triều, tiếng hát của cự kình lại gần hơn.',
    roster: [
      ['reefshark', 'Sa Ngư San Hô', 'Dã thú', 'normal', 'thuy', 'blade', 'slash', 'Vây cá rạch nước thành vệt trắng, lách qua rặng đá ngầm sắc cạnh.', 0],
      ['coppercrab', 'Đồng Giáp Giải', 'Yêu thú', 'normal', 'kim', 'wall', 'fortify', 'Càng cua đóng cặn đồng sau nhiều mùa đào quặng dưới đáy biển.', 0],
      ['brinejelly', 'Thủy Mẫu Độc Lam', 'Linh thú hoang dã', 'normal', 'moc', 'caster', 'venom', 'Tua lam trong suốt bám vào bong bóng khí của người lặn.', 1],
      ['tidecorsair', 'Hải Tặc Truy Phong', 'Tà tu', 'elite', 'kim', 'swift', 'sunder focus', 'Người cầm lái cướp biển nhảy từ mũi thuyền với song đao gỉ muối.', 1],
      ['stormray', 'Lôi Vĩ Kình Đao', 'Cổ thú', 'leader', 'thuy', 'swift', 'stun frost', 'Cá đuối phóng luồng khí tê buốt khi đuôi chạm dòng nước xoáy.', 2],
      ['deepwhale', 'Thâm Hải Cự Kình', 'Boss khu vực', 'boss', 'thuy', 'wall', 'stun mend sunder', 'Cự kình tạo vòng xoáy theo nhịp hát, đổi từ dòng thủy áp sang hơi nóng đáy biển.', 1, 'shift'],
      ['pearlsiren', 'Giao Nữ Ngọc Triều', 'Linh thú hoang dã', 'hidden', 'thuy', 'healer', 'shield mend frost', 'Đường trăng trên con nước ròng mở lối đến vỏ trai chứa linh ngọc của giao nữ.', 2, 'heal']
    ]
  },
  {
    id: 'battlefield', name: 'Thượng Cổ Chiến Trường', stage: 29, density: 2.19, resource: 'mat17', icon: 'swords',
    desc: 'Chiến kỳ mục nát vùi giữa biển binh khí. Mỗi hồi trống dưới đất lại gọi một đạo quân gầy dựng từ tàn niệm.',
    roster: [
      ['rustlancer', 'Mâu Binh Gỉ Đỏ', 'Khôi lỗi', 'normal', 'kim', 'blade', 'sunder', 'Ngọn mâu gãy vẫn tìm khe hở giữa hai tấm giáp theo quân lệnh cũ.', 0],
      ['carrionmare', 'Huyết Sa Chiến Mã', 'Ma thú', 'normal', 'tho', 'swift', 'stun', 'Móng ngựa vô chủ hất cát đỏ về phía những bộ giáp còn hơi ấm.', 0],
      ['bladelocust', 'Đao Dực Trùng', 'Yêu thú', 'normal', 'kim', 'swift', 'slash', 'Cánh côn trùng mài sắc nhờ cọ qua hàng vạn lưỡi đao nằm dưới cát.', 1],
      ['wardrummer', 'Trống Sư Tàn Trận', 'Ma tu', 'elite', 'hoa', 'caster', 'focus weaken', 'Nhịp trống thúc trận làm linh lực địch bấn loạn và đồng đội phẫn nộ.', 1],
      ['siegeox', 'Ngưu Phá Thành', 'Khôi lỗi', 'leader', 'tho', 'wall', 'fortify sunder', 'Cỗ công thành mất người điều khiển vẫn húc vào vật chuyển động gần nhất.', 2],
      ['ancientmarshal', 'Thượng Cổ Chiến Hồn', 'Boss khu vực', 'boss', 'kim', 'blade', 'slash focus shield', 'Tàn hồn thống lĩnh gom kiếm gãy quanh mình, tung đợt xung phong cuối.', 1, 'fury'],
      ['oathbanner', 'Huyết Kỳ Bất Diệt', 'Khôi lỗi', 'hidden', 'hoa', 'wall', 'shield ember', 'Mảnh cờ cầu viện cuốn các mũi tên cổ quanh thân, đỡ thay lưỡi kiếm.', 2, 'shield']
    ]
  },
  {
    id: 'abyss', name: 'Thiên Uyên', stage: 33, density: 2.40, resource: 'mat19', icon: 'moon',
    desc: 'Ánh ngày biến mất sau tầng mây đen dưới vực. Các đảo đá trôi dạt kéo thành trận đồ quanh tòa ma điện.',
    roster: [
      ['riftmarten', 'Liệt Không Điêu', 'Ma thú', 'normal', 'kim', 'swift', 'slash', 'Bóng điêu lóe sáng ở hai mặt vực trước khi vệt cào xuất hiện.', 0],
      ['inkeel', 'Mặc Vân Man', 'Yêu thú', 'normal', 'thuy', 'caster', 'weaken', 'Lươn đen bơi theo dải mây, vẩy giọt mực làm chìm linh tức.', 0],
      ['fallenidol', 'Tượng Thần Sứt Mặt', 'Khôi lỗi', 'normal', 'tho', 'wall', 'shield', 'Tượng cổ phủ rêu vẫn giữ mảnh kết giới bảo vệ đại điện đã đổ.', 1],
      ['voiddisciple', 'Đệ Tử Đoạn Không', 'Ma tu', 'elite', 'hoa', 'blade', 'ember sunder', 'Môn đồ ma điện ép hỏa tuyến vào lưỡi kiếm mảnh để cắt pháp giáp.', 1],
      ['shadeyak', 'Hắc Giác Thôn Vân', 'Cổ thú', 'leader', 'moc', 'healer', 'mend stun', 'Cổ thú hít mây vực để liền vết thương rồi lao đầu qua đảo nổi.', 2],
      ['abysslord', 'Thiên Uyên Ma Tôn', 'Boss khu vực', 'boss', 'hoa', 'caster', 'ember weaken fortify', 'Ma Tôn xoay trận đồ, đổi hướng ngũ khí trào ra từ các đảo đá.', 1, 'shift'],
      ['starlesshermit', 'Vô Tinh Ẩn Ma', 'Ma tu', 'hidden', 'kim', 'swift', 'focus sunder weaken', 'Khi mọi ánh sao vụt tắt, tiếng bước chân của ẩn ma vang trên hư không.', 2, 'fury']
    ]
  },
  {
    id: 'altar', name: 'Phi Thăng Đài', stage: 37, density: 2.64, resource: 'mat20', icon: 'sparkle',
    desc: 'Chín tầng thềm ngọc nằm giữa biển mây. Người giữ đài thử kiếm khí của khách trước cổng cổ.',
    roster: [
      ['cloudwarden', 'Vệ Binh Vân Ngọc', 'Khôi lỗi', 'normal', 'tho', 'wall', 'fortify', 'Giáp ngọc tự kết lại dưới chân cột trời mỗi khi vệ binh chạm thềm.', 0],
      ['dawnfalcon', 'Nhật Dực Chuẩn', 'Linh thú hoang dã', 'normal', 'hoa', 'swift', 'ember', 'Cánh chim phản chiếu ráng bình minh trên các vết khắc của đài.', 0],
      ['pearlserpent', 'Bạch Lân Thiên Xà', 'Cổ thú', 'normal', 'thuy', 'caster', 'frost', 'Mỗi chiếc vảy tích một giọt sương thiên giới, lạnh suốt quanh năm.', 1],
      ['gatechallenger', 'Kiếm Tu Vấn Đỉnh', 'Tu sĩ đối địch', 'elite', 'kim', 'blade', 'sunder focus', 'Người tranh suất thử luyện giấu nhát kiếm thứ hai sau lớp kiếm quang.', 1],
      ['sealkeeper', 'Chấp Ấn Kim Đồng', 'Khôi lỗi', 'leader', 'moc', 'healer', 'mend shield', 'Kim đồng đặt ấn qua từng tầng bậc, gạn linh khí về tâm trận.', 2],
      ['ascensionkeeper', 'Thủ Hộ Giả Phi Thăng Đài', 'Boss khu vực', 'boss', 'kim', 'wall', 'shield stun sunder', 'Thủ hộ giả nhận lực từ chín cột trời, dựng từng lớp kết giới trước cổng đài.', 1, 'shield'],
      ['starloom', 'Cổ Thú Dệt Tinh Hà', 'Cổ thú', 'hidden', 'moc', 'caster', 'mend venom frost', 'Sợi tơ sao nối các cột trời hé lộ linh thú đã ngủ từ buổi đầu Phàm Giới.', 2, 'heal']
    ]
  }
];

const forms = {
  swift:  { hp: 0.79, mp: 0.85, atk: 1.03, def: 0.75, speed: 15 },
  blade:  { hp: 0.95, mp: 0.88, atk: 1.18, def: 0.90, speed: 12 },
  wall:   { hp: 1.28, mp: 0.76, atk: 0.87, def: 1.60, speed: 8 },
  caster: { hp: 0.80, mp: 1.58, atk: 1.10, def: 0.68, speed: 11 },
  healer: { hp: 0.98, mp: 1.45, atk: 0.89, def: 1.05, speed: 10 }
};
const ranks = {
  normal: { hp: 61, atk: 7, def: 3, coins: 6, qi: 8, gear: 0.17 },
  elite:  { hp: 84, atk: 9, def: 4, coins: 11, qi: 13, gear: 0.35 },
  leader: { hp: 98, atk: 10, def: 5, coins: 16, qi: 17, gear: 0.48 },
  boss:   { hp: 132, atk: 11, def: 6, coins: 32, qi: 31, gear: 1 },
  hidden: { hp: 150, atk: 12, def: 7, coins: 44, qi: 39, gear: 1 }
};
const signs = {
  kim: ['swords', 'gold'], moc: ['leaf', 'jade'], thuy: ['drop', 'blue'],
  hoa: ['flame', 'red'], tho: ['mountain', 'purple']
};
const medicine = ['hpPill', 'mpPill', 'essence', 'ragePill', 'guardPill', 'clearPill', 'antidote'];
const drop = (id, min, max, chance, rarity, condition = 'win') => ({ id, min, max, chance, rarity, condition });

function rewards(region, index, rank, realm, stones) {
  const special = rank === 'boss' || rank === 'hidden';
  const scale = 1 + realm * 0.65;
  const qi = Math.round(ranks[rank].qi * scale);
  const secondary = 'mat' + String(1 + ((realm * 2 + index + 1) % 20)).padStart(2, '0');
  const loot = [
    drop('stones', stones, stones, 1, 0),
    drop('qi', qi, Math.ceil(qi * 1.3), 1, 0),
    drop(region.resource, 1, special ? 4 : 2, special ? 1 : 0.38, 1),
    drop(medicine[(realm + index) % medicine.length], 1, special ? 2 : 1, 0.16 + (special ? 0.2 : 0), 1),
    drop('gear', 1, 1, ranks[rank].gear, special ? 2 : 0)
  ];
  if (region.resource !== secondary) loot.push(drop(secondary, 1, special ? 3 : 1, special ? 0.7 : 0.25, 1));
  if (index % 2 === 0) loot.push(drop('herb', 1, 2, 0.42, 0));
  if (rank !== 'normal') loot.push(drop('beastCore', 1, special ? 3 : 1, special ? 1 : 0.45, 2));
  if (special) loot.push(drop('relic', 1, 1, rank === 'hidden' ? 0.8 : 0.38, 3, rank));
  if (rank === 'hidden') loot.push(drop('bossJade', 1, 1, 1, 3, 'hidden'));
  return loot;
}

const AREAS = {};
const ENEMIES = {};

for (const [realm, region] of regions.entries()) {
  const { roster, ...area } = region;
  const boss = roster.find(entry => entry[3] === 'boss')[0];
  const hidden = roster.find(entry => entry[3] === 'hidden')[0];
  AREAS[area.id] = {
    ...area, realm, danger: realm + 1,
    eliteChance: Number((0.14 + realm * 0.012).toFixed(3)),
    hiddenChance: Number((0.012 + realm * 0.0018).toFixed(4)),
    enemies: roster.filter(entry => !['boss', 'hidden'].includes(entry[3])).map(entry => entry[0]),
    boss, hidden
  };
  for (const [index, entry] of roster.entries()) {
    const [id, name, kind, rank, element, form, skillText, desc, offset, phase] = entry;
    const stage = Math.min(40, area.stage + offset);
    const scale = Math.pow(1.12, stage);
    const shape = forms[form], tier = ranks[rank];
    const [icon, color] = signs[element];
    const stones = Math.round(tier.coins * (1 + stage * 0.15));
    const enemy = {
      id, name, desc, area: area.id, stage, kind, rank, element, icon, color,
      hp: Math.round(tier.hp * shape.hp * scale),
      mp: Math.round(22 * shape.mp * scale),
      atk: Math.round(tier.atk * shape.atk * scale),
      def: Math.round(tier.def * shape.def * scale),
      speed: shape.speed + Math.floor(stage / 2),
      skills: skillText.split(' '), stones, loot: rewards(area, index, rank, realm, stones)
    };
    if (phase) enemy.phase = phase;
    ENEMIES[id] = enemy;
  }
}
// Original entry fights retain their recognisable attributes and gate levels.
Object.assign(ENEMIES.wolf, { hp: 36, atk: 5, def: 2, speed: 8, icon: 'wolf' });
Object.assign(ENEMIES.fox, { hp: 72, atk: 10, def: 4, speed: 15, icon: 'flame' });
Object.assign(ENEMIES.golem, { hp: 130, atk: 14, def: 10, speed: 5, icon: 'mountain' });

expandRoster(AREAS,ENEMIES);

return {AREAS,ENEMIES};
}
let state=0;
export let ENEMIES=deferredObject(ENEMY_IDS,materializeWorld);
export function materializeWorld(){
 if(state===2)return ENEMIES;
 if(state===1)throw Error('Recursive world catalog');state=1;
 try{const built=buildWorld().ENEMIES,keys=Object.keys(built);
 if(keys.length!==ENEMY_IDS.length||keys.some((id,i)=>id!==ENEMY_IDS[i]))throw Error('World catalogue metadata is stale.');
 ENEMIES=built;state=2;return ENEMIES;}catch(error){state=0;throw error}
}
export const worldMaterialized=()=>state===2;
