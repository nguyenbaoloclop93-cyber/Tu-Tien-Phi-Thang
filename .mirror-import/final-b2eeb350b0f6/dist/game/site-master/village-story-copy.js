// Presentation-only writing for the existing twenty village main quests.
// Legacy objectives, IDs, targets, gates, rewards and save ownership stay intact.
const copy={
 'v31.quest.00.01':{desc:'Một ngọc giản nằm bên miếu cổ. Đặt chân vào Thanh Vân Thôn, ngươi bắt đầu lần theo những nét khắc đã mờ.'},
 'v31.quest.00.02':{desc:'Thanh Lang quấy phá đường thuốc quanh thôn. Giữ lối cho người hái thuốc trước khi tìm tiếp dấu ngọc giản.'},
 'v31.quest.00.03':{desc:'Dấu mảnh ngọc giản dẫn tới Sơn Trư Vương. Đường về thôn chỉ yên khi con thú đầu đàn bị khuất phục.'},
 'v31.quest.00.04':{desc:'Ngọc giản đã về làng, nhưng nét khắc vẫn rời rạc. Lời kể của người quanh thôn sẽ nối tiếp phần còn bỏ ngỏ.'},
 'master.quest.00.main.05':{nameVi:'Lâm An và lối cũ',desc:'Gặp Lâm An ở Bến Trúc để lần theo những lối quanh làng. Ngọc giản mở đầu chuyến đi; người dẫn đường giúp ngươi tìm bước kế.'},
 'master.quest.00.main.06':{nameVi:'Dấu chân ở Bến Trúc',desc:'Bến Trúc nối đường thuốc với lối vào làng. Theo lối Lâm An vừa nhắc, ngươi bắt đầu nhìn dấu cổ giữa sinh hoạt thường ngày.'},
 'master.quest.00.main.07':{nameVi:'Hương thuốc ở Ruộng Ngọc Sương',desc:'Đường tiếp tế dẫn tới Ruộng Ngọc Sương. Gặp Lâm Lan để hiểu vì sao người hái thuốc vẫn lo mỗi lần rời vườn.'},
 'master.quest.00.main.08':{nameVi:'Thanh Lang ngoài đường thuốc',desc:'Lâm Lan vẫn lo đàn Thanh Lang quanh thôn. Dẹp những con thú còn quấy phá để chuyến thuốc của làng được nối lại.'},
 'master.quest.00.main.09':{nameVi:'Lời y sư Lâm Tâm',desc:'Đường thuốc đã bớt hiểm. Tại Ruộng Ngọc Sương, nghe Lâm Tâm nhắc chuyện giữ sinh mệnh trước khi tiếp tục hành trình.'},
 'master.quest.00.main.10':{nameVi:'Theo mạch đến Gò Thiết Sa',desc:'Rời dược điền, ngươi tìm tới Gò Thiết Sa. Những vết đục còn trên lối mạch khoáng gợi lại nét khắc mờ của ngọc giản.'},
 'master.quest.00.main.11':{nameVi:'Bên lò của Lâm Khôi',desc:'Ở Gò Thiết Sa, Lâm Khôi gìn giữ tay nghề của làng. Nghe lời người thợ trước khi tiếp tục bảo vệ tuyến vật tư.'},
 'master.quest.00.main.12':{nameVi:'Dẹp tiếng gặm quanh lối hầm',desc:'Điền Thử Răng Sắt còn phá lối vận chuyển quanh thôn. Dẹp chúng để việc của thợ mỏ và lò Lâm Khôi không bị gián đoạn.'},
 'master.quest.00.main.13':{nameVi:'Trở lại Miếu Cổ',desc:'Đường thuốc và lối hầm đã yên hơn. Trở lại Miếu Cổ, ngươi nhìn ngọc giản cùng những dấu tích của cả ngôi làng.'},
 'master.quest.00.main.14':{nameVi:'Ấn cũ, lời hứa còn nguyên',desc:'Gặp Lâm Ấn tại Miếu Cổ. Người giữ ấn nhắc rằng dấu cổ chỉ có nghĩa khi người tìm đạo tự mình vượt thử thách.'},
 'master.quest.00.main.15':{nameVi:'Khai lộ bằng chính bước chân',desc:'Trở lại Bến Trúc dự khảo nghiệm Khai lộ. Thanh Lang là phép thử đầu tiên cho lời hứa giữ đường mà ngươi vừa nhận.'},
 'master.quest.00.main.16':{nameVi:'Thư tín qua Bến Trúc',desc:'Khai lộ đã hoàn thành. Tìm Lâm Thanh tại Bến Trúc để nghe chuyện thư tín và vật tư nay có thể tiếp tục lên đường.'},
 'master.quest.00.main.17':{nameVi:'Nhịp trận trước Miếu Cổ',desc:'Việc giữ đường còn cần bền sức. Nghe Lâm Trận tại Miếu Cổ nói về linh lực duy trì trước lượt khảo nghiệm kế tiếp.'},
 'master.quest.00.main.18':{nameVi:'Một phút giữ lối',desc:'Dự khảo nghiệm Tiên phong ở Bến Trúc: thắng Điền Thử Răng Sắt trong một phút. Giữ nhịp như lời Lâm Trận dặn.'},
 'master.quest.00.main.19':{nameVi:'Lời Lâm Hạc dưới mái miếu',desc:'Sau hai khảo nghiệm, gặp Lâm Hạc tại Miếu Cổ. Trưởng lão nhắc ngươi giữ căn cơ và lời hứa trước khi luận cảnh giới.'},
 'master.quest.00.main.20':{nameVi:'Khép ký sự Thanh Vân',desc:'Khép ký sự Tiên Duyên Khởi Nguyên: đường thuốc, cửa hầm và lời người trong thôn đã nối những nét ngọc giản thành một hành trình.'}
};
export const VILLAGE_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(copy).map(([id,text])=>[id,Object.freeze(text)])));
export const withVillageQuestText=q=>Object.hasOwn(VILLAGE_QUEST_TEXT,q.id)?{...q,...VILLAGE_QUEST_TEXT[q.id]}:q;
