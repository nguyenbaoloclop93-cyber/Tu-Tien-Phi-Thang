// Four existing Thanh Vân Thôn voices. Dialogue only: IDs and owners stay canonical.
export const VILLAGE_NPC_DIALOGUE=Object.freeze({
 'master.npc.village.guide':Object.freeze([
  'Từ Bến Trúc, lối sau lũy trúc nối ruộng thuốc với Miếu Cổ. Những nhánh nhỏ ấy đều có đường về thôn; cứ nhớ nơi mình đã qua.',
  'Ta ghi các lối đã mở và những việc đạo hữu làm cho thôn. Ngọc giản mở đầu chuyến đi, còn bước kế tiếp nằm trên đường trước mặt.'
 ]),
 'master.npc.village.herbalist':Object.freeze([
  'Mỗi linh thảo có mùa và phẩm. Ở Ruộng Ngọc Sương, công chăm cây còn trông vào lối đi yên ổn cho người hái thuốc.',
  'Khi giao vật tư, món đã khóa hoặc đánh dấu yêu thích vẫn được giữ lại. Đừng lẫn phần muốn gửi đi với phần đạo hữu đang dành riêng.'
 ]),
 'master.npc.village.smith':Object.freeze([
  'Vật tư từ Gò Thiết Sa đến lò cũng qua đường người đi. Ta giữ tay nghề ở đây; đạo hữu giữ yên tuyến ấy thì việc rèn mới liền mạch.',
  'Đồ rèn phải đúng chủ thể, đúng vị trí mới dùng được. Trước khi cường hóa, đạo hữu nhớ bảo vệ phần vật liệu quý còn muốn để dành.'
 ]),
 'master.npc.village.keeper':Object.freeze([
  'Miếu Cổ còn dấu chữ và ấn cũ, nhưng lời hứa của người tới đây phải được giữ bằng việc làm. Khảo nghiệm đang ghi trong nhật ký có mục tiêu nào thì hãy hoàn tất đúng mục tiêu ấy.',
  'Người trước để lại dấu trên bia; người sau nối câu chuyện bằng những việc đã làm. Ta giữ ấn, còn nhật ký sẽ nhắc đạo hữu phần việc đang mở.'
 ])
});
export function withVillageNpcDialogue(npc){
 const dialogue=Object.hasOwn(VILLAGE_NPC_DIALOGUE,npc.id)?VILLAGE_NPC_DIALOGUE[npc.id]:null;
 return dialogue?Object.freeze({...npc,dialogue}):npc;
}
