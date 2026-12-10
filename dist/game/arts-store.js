// Generated private family; canonical inputs remain separate.
// inputs-sha256: b69e9116e081f152aa5ef6a5269dc2ef32664f158cfa173cb9cd0e54d3e6259b
import {deferredObject} from "./lazy-private.js";
// Generated from canonical factories; IDs and ordering are persisted contracts.
// source-sha256: f474893232b175bf7f37029655b809f938acf788c5436d54ab015e48d45f60e6
export const CATALOG_IDS={"ARTS":["swordArt1","swordArt2","swordArt3","swordArt4","swordArt5","swordArt6","bodyArt1","bodyArt2","bodyArt3","bodyArt4","bodyArt5","bodyArt6","spellArt1","spellArt2","spellArt3","spellArt4","spellArt5","spellArt6","demonArt1","demonArt2","demonArt3","demonArt4","demonArt5","demonArt6","soulArt1","soulArt2","soulArt3","soulArt4","soulArt5","soulArt6","arrayArt1","arrayArt2","arrayArt3","arrayArt4","arrayArt5","arrayArt6","pillArt1","pillArt2","pillArt3","pillArt4","pillArt5","pillArt6","beastArt1","beastArt2","beastArt3","beastArt4","beastArt5","beastArt6","buddhaArt1","buddhaArt2","buddhaArt3","buddhaArt4","buddhaArt5","buddhaArt6","chaosArt1","chaosArt2","chaosArt3","chaosArt4","chaosArt5","chaosArt6"]};
// Canonical catalogue construction moved intact into a synchronous factory.
function buildArts(){
// The number at the start of each row is part of the save format.
// No spell has an on-cast recursion or a separate combat clock.
const catalog = {
  sword: [
    [1, 'Ngự Kiếm Thuật', 'Dẫn kiếm bằng một sợi linh lực, đâm thẳng vào mục tiêu.', 'kim', 'attack', 4, 2800, 1.32, null, 'ready'],
    [2, 'Thanh Phong Tước Giáp', 'Lướt kiếm dọc mép hộ thuẫn, để lộ sơ hở trên giáp của đối thủ.', 'phong', 'attack', 6, 5800, 1.04, 'break', 'shield'],
    [3, 'Kiếm Tâm Hồi Chiếu', 'Khi trúng đòn, nghe tiếng kiếm ngân để tụ sức cho những nhát chém kế tiếp.', 'quang', 'passive', 6, 9200, 0, 'power', 'hit'],
    [4, 'Lôi Ảnh Truy Phong', 'Ánh kiếm theo sau tia chớp, đánh choáng mục tiêu đang suy kiệt.', 'loi', 'control', 10, 8400, 1.38, 'stun', 'finish'],
    [5, 'Thái Hư Kiếm Mạc', 'Xếp các đường kiếm thành một màn chắn khi sinh mệnh suy giảm.', 'space', 'defense', 11, 10500, 0, 'shield', 'lowHP'],
    [6, 'Vạn Kiếm Tề Phát', 'Thu các luồng kiếm ý đã tích lũy vào một thế hợp kích.', 'kim', 'ultimate', 25, 16800, 2.70, null, 'charge'],
  ],
  body: [
    [1, 'Thiết Sơn Kháo', 'Dồn trọng tâm vào một cú húc vai, lấy sức thân thể đánh thẳng.', 'tho', 'attack', 3, 3400, 1.28, null, 'ready'],
    [2, 'Khai Sơn Kình', 'Truyền kình qua lòng bàn tay, chấn lỏng giáp khi đối thủ đang có thuẫn.', 'kim', 'attack', 6, 6200, 1.14, 'break', 'shield'],
    [3, 'Kim Cương Hộ Thể', 'Luyện khí huyết phủ dưới da, tăng phòng ngự lúc trọng thương.', 'yang', 'defense', 8, 7800, 0, 'guard', 'lowHP'],
    [4, 'Hồi Sơn Chấn', 'Mượn thế va chạm để phản kích, chấn khí làm suy yếu kẻ vừa ra đòn.', 'tho', 'counter', 7, 8900, 0.87, 'weak', 'hit'],
    [5, 'Huyết Hà Tái Sinh', 'Điều khí huyết qua các khiếu để hồi dần sinh mệnh khi mang thương tích.', 'moc', 'heal', 11, 11000, 0, 'regen', 'lowHP'],
    [6, 'Long Tượng Trấn Sơn', 'Lấy thế long tượng giáng một đòn trọng kích, làm choáng Boss nếu trúng.', 'tho', 'ultimate', 23, 17200, 2.25, 'stun', 'boss'],
  ],
  spell: [
    [1, 'Hỏa Cầu Thuật', 'Nén hỏa khí thành một cầu lửa nhỏ, để lại vết thiêu đốt.', 'hoa', 'attack', 5, 4600, 1.02, 'burn', 'ready'],
    [2, 'Huyền Băng Phong Ấn', 'Kết băng quanh chân mục tiêu để ngắt nhịp ra chiêu.', 'bang', 'control', 8, 7200, 0.95, 'freeze', 'ready'],
    [3, 'Minh Lôi Phản Chấn', 'Khi bị đánh trúng, điện tích trong phù chú bật lại thành một tia sét.', 'loi', 'counter', 6, 6500, 1.05, null, 'hit'],
    [4, 'Ngũ Hành Hộ Thuẫn', 'Dẫn thổ khí kết thành thuẫn khi thuật sĩ đang chịu hiệu ứng bất lợi.', 'tho', 'defense', 9, 9100, 0, 'shield', 'debuff'],
    [5, 'Tốn Phong Liệt Ấn', 'Vẽ phù gió xoáy quanh đối thủ có thuẫn, làm suy giảm giáp.', 'phong', 'attack', 13, 9700, 1.60, 'break', 'shield'],
    [6, 'Lôi Đình Thiên Phạt', 'Dồn điện tích thành một đạo thiên lôi, đủ sức làm choáng mục tiêu lớn.', 'loi', 'ultimate', 28, 19200, 2.40, 'stun', 'boss'],
  ],
  demon: [
    [1, 'Huyết Trảo', 'Ngưng huyết khí nơi đầu ngón tay, cào rách giáp ngoài của mục tiêu.', 'amDark', 'attack', 5, 4500, 0.98, 'break', 'ready'],
    [2, 'U Hỏa Triền Thân', 'Gọi tà hỏa bám vào đối thủ khi máu của bản thân xuống thấp.', 'hoa', 'attack', 7, 5900, 1.30, 'burn', 'lowHP'],
    [3, 'Oán Khí Phản Phệ', 'Sau khi trúng đòn, để oán khí luồn ngược theo đòn đánh và đầu độc kẻ địch.', 'yin', 'counter', 6, 9000, 0.78, 'poison', 'hit'],
    [4, 'Huyết Ma Phệ Hồn', 'Cắn vào thần hồn của mục tiêu đang suy kiệt, làm suy yếu đòn phản công.', 'amDark', 'attack', 13, 9700, 1.81, 'weak', 'finish'],
    [5, 'Thiên Ma Giải Thể', 'Khai phóng ma khí khi cận kề tử cảnh, tạm thời tăng công kích.', 'yang', 'support', 12, 11700, 0, 'power', 'lowHP'],
    [6, 'Tu La Tuyệt Mệnh Trảm', 'Hợp huyết sát đã tích lũy thành một nhát ma đao toàn lực.', 'amDark', 'ultimate', 26, 18000, 2.76, null, 'charge'],
  ],
  soul: [
    [1, 'Nhiếp Phách Chỉ', 'Điểm một luồng thần thức vào mi tâm đối thủ để làm yếu đòn đánh.', 'yin', 'control', 5, 5200, 0.88, 'weak', 'ready'],
    [2, 'Dưỡng Hồn Tức', 'Nương theo nhịp thở để hồi dần sinh mệnh khi linh lực sắp cạn.', 'thuy', 'heal', 3, 9300, 0, 'regen', 'lowMP'],
    [3, 'U Kính Hộ Hồn', 'Khi bị đánh trúng, hồn kính ngưng sáng thành một lớp thuẫn.', 'amDark', 'passive', 7, 10700, 0, 'shield', 'hit'],
    [4, 'Trấn Hồn Ấn', 'Khắc hồn ấn lên đối thủ lớn để làm choáng trong chốc lát.', 'yin', 'control', 12, 9300, 1.21, 'stun', 'boss'],
    [5, 'Ly Phách Hàn Quang', 'Dùng hàn quang khóa chặt thần hồn đối thủ khi nó đã suy kiệt.', 'bang', 'control', 14, 11300, 1.57, 'freeze', 'finish'],
    [6, 'Thái Hư Đoạn Niệm', 'Tập trung các niệm lực đã tích lũy, đánh xuyên lớp phòng bị và phá giáp.', 'space', 'ultimate', 24, 17500, 2.13, 'break', 'charge'],
  ],
  array: [
    [1, 'Tàng Phong Trận', 'Dựng trận nhãn chắn gió trước mặt, tạo thuẫn cho người bày trận.', 'phong', 'defense', 6, 7500, 0, 'shield', 'ready'],
    [2, 'Địa Võng Trận', 'Lấy thổ tuyến quấn quanh chân đối thủ đang có thuẫn và làm nó suy yếu.', 'tho', 'control', 7, 6500, 0.96, 'weak', 'shield'],
    [3, 'Hồi Văn Phản Trận', 'Khi bị đánh trúng, phản văn bên trong trận nhãn siết chặt thành hộ thể.', 'kim', 'passive', 5, 8100, 0, 'guard', 'hit'],
    [4, 'Lưỡng Nghi Hàn Trận', 'Khi tích đủ thế trận, nối hai trận nhãn để đóng băng mục tiêu.', 'bang', 'control', 11, 8900, 1.24, 'freeze', 'charge'],
    [5, 'Xích Diệm Tinh Bàn', 'Khóa vị trí Boss trên tinh bàn rồi dẫn lửa thiêu đốt.', 'hoa', 'attack', 16, 11900, 1.65, 'burn', 'boss'],
    [6, 'Cửu Khúc Nghịch Lưu', 'Kích hoạt vòng trận cuối, mượn dòng thời gian quật ngã đối thủ đang suy kiệt.', 'time', 'ultimate', 24, 18200, 2.28, 'stun', 'finish'],
  ],
  pill: [
    [1, 'Đan Hỏa Châm', 'Nén đan hỏa thành một mũi châm, gây sát thương và thiêu đốt.', 'hoa', 'attack', 4, 5100, 0.91, 'burn', 'ready'],
    [2, 'Thanh Mộc Hồi Sinh', 'Dẫn dược lực qua các kinh mạch để hồi sinh mệnh theo từng nhịp.', 'moc', 'heal', 6, 7900, 0, 'regen', 'lowHP'],
    [3, 'Dược Y Hộ Mạch', 'Khi trúng đòn, lớp dược khí bám quanh kinh mạch kết lại thành thuẫn.', 'moc', 'passive', 5, 11900, 0, 'shield', 'hit'],
    [4, 'Tán Linh Dược Vụ', 'Khi linh lực còn thấp, tung một màn sương độc ít tốn sức.', 'yin', 'control', 3, 6400, 0.68, 'poison', 'lowMP'],
    [5, 'Lưu Ly Cố Nguyên', 'Kết lớp đan sa hộ thể khi cơ thể đang chịu hiệu ứng bất lợi.', 'tho', 'defense', 9, 8800, 0, 'guard', 'debuff'],
    [6, 'Cửu Chuyển Đan Hà', 'Hội đủ đan khí rồi dốc lửa trong lô ra thành một dải ráng bỏng.', 'yang', 'ultimate', 20, 15800, 1.94, 'burn', 'charge'],
  ],
  beast: [
    [1, 'Lang Nha Đột', 'Dẫn lang hồn vào đầu quyền để tung một cú vồ mau lẹ.', 'phong', 'attack', 3, 2900, 1.20, null, 'ready'],
    [2, 'Huyền Xà Thổ Tức', 'Mượn hơi thở xà hồn để gieo độc lên đối thủ đã dựng thuẫn.', 'moc', 'control', 6, 5600, 0.97, 'poison', 'shield'],
    [3, 'Hổ Phách Hồi Trảo', 'Hổ hồn phản ứng khi chủ nhân trúng đòn, đánh một trảo vào giáp địch.', 'kim', 'counter', 7, 9300, 0.95, 'break', 'hit'],
    [4, 'Quy Linh Phụ Giáp', 'Gợi ký ức của quy hồn để dựng hộ thể khi máu xuống thấp.', 'thuy', 'defense', 8, 7900, 0, 'guard', 'lowHP'],
    [5, 'Lôi Ưng Liệp Ảnh', 'Mượn nhãn lực lôi ưng để giáng đòn mạnh lên con mồi suy kiệt.', 'loi', 'attack', 14, 8500, 1.99, null, 'finish'],
    [6, 'Bách Thú Chấn Nhạc', 'Tụ tiếng gầm của thú hồn đã cộng hưởng, làm choáng đối thủ bằng sóng âm.', 'tho', 'ultimate', 23, 16500, 2.12, 'stun', 'charge'],
  ],
  buddha: [
    [1, 'Kim Cương Chưởng', 'Đưa dương khí vào lòng bàn tay, tung một chưởng ngắn và chắc.', 'yang', 'attack', 4, 3200, 1.27, null, 'ready'],
    [2, 'Lưu Ly Bảo Tướng', 'Giữ một niệm trong sáng giữa lúc nguy cấp để kết thành thuẫn.', 'quang', 'defense', 7, 8900, 0, 'shield', 'lowHP'],
    [3, 'Từ Tâm Hồi Tức', 'Khi trúng đòn, vận hơi thở từ tâm để hồi dần sinh mệnh.', 'moc', 'passive', 7, 12600, 0, 'regen', 'hit'],
    [4, 'Phạm Âm Trấn Ma', 'Niệm phạm âm trước Boss, áp chế sức tấn công của nó.', 'quang', 'control', 11, 9000, 1.23, 'weak', 'boss'],
    [5, 'Bất Động Minh Vương', 'Ổn định thân ý khi mang hiệu ứng bất lợi để tăng phòng ngự.', 'kim', 'defense', 8, 7100, 0, 'guard', 'debuff'],
    [6, 'Phật Quang Phổ Chiếu', 'Tụ quang vào một ấn quyết, gây sát thương và làm suy yếu mục tiêu.', 'quang', 'ultimate', 22, 16400, 2.08, 'weak', 'charge'],
  ],
  chaos: [
    [1, 'Hư Không Bộ', 'Bước khỏi đường công, để khí không gian ngưng tụ thành thuẫn khi bị áp chế.', 'space', 'move', 7, 8500, 0, 'shield', 'debuff'],
    [2, 'Âm Dương Phân Giới', 'Dùng hai dòng khí trái chiều xé rạn giáp của đối thủ đang có thuẫn.', 'yin', 'attack', 9, 7200, 1.24, 'break', 'shield'],
    [3, 'Tuế Nguyệt Hồi Ba', 'Khi trúng đòn, trả lại một gợn thời gian làm gián đoạn thế đánh của địch.', 'time', 'counter', 9, 13200, 0.77, 'stun', 'hit'],
    [4, 'Thái Sơ Dẫn Khí', 'Gom tàn khí trong lúc linh lực suy kiệt để tạm thời tăng công kích.', 'yang', 'support', 4, 10000, 0, 'power', 'lowMP'],
    [5, 'Tịch Diệt Hàn Tinh', 'Dẫn hàn khí từ khe nứt hư không, đóng băng mục tiêu lớn.', 'bang', 'control', 17, 12500, 1.63, 'freeze', 'boss'],
    [6, 'Hỗn Độn Chi Quang', 'Nén các dòng nguyên tố đã tích đủ thành một tia sáng đánh thẳng vào mục tiêu.', 'chaos', 'ultimate', 32, 21200, 2.80, null, 'charge'],
  ],
};

const selfEffects = new Set(['guard', 'power', 'regen', 'shield']);

const ARTS = Object.freeze(Object.fromEntries(
  Object.entries(catalog).flatMap(([path, rows]) => rows.map(row => {
    const [number, name, desc, element, kind, mp, cd, mul, fx, condition] = row;
    const id = path + 'Art' + number;
    const self = selfEffects.has(fx);
    return [id, Object.freeze({
      id, name, desc, path, element, kind, grade: number - 1, mp, cd, mul, fx,
      self, condition, passive: kind === 'passive' || kind === 'counter',
      target: self ? 'self' : 'enemy',
    })];
  })),
));

return {ARTS};
}
let state=0;
export let ARTS=deferredObject(CATALOG_IDS.ARTS,()=>materializeArts().ARTS);
const tables={ARTS};
export function materializeArts(){
 if(state===2)return tables;if(state===1)throw Error('Recursive arts catalog');state=1;
 try{const built=buildArts();
 for(const name of Object.keys(tables)){const keys=Object.keys(built[name]),expected=CATALOG_IDS[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 ARTS=tables.ARTS=built.ARTS;state=2;return tables;
 }catch(error){state=0;throw error}
}
export const artsMaterialized=()=>state===2;
