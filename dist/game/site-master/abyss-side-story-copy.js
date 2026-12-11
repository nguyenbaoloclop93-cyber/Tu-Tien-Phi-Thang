// Presentation for the 30 existing Thien Uyen side IDs only.
// Goals, actors, trial conditions, delivery protections and rewards stay in the catalog.
const text={
 'master.quest.09.side.01':{nameVi:'Mặc An bên cầu mây',desc:'Mây đen che lấp những đảo đá phía dưới, nhưng người dẫn đường vẫn nhớ lối về. Gặp Mặc An tại Cầu Hư Vân để nghe về những đường đã mở trong Thiên Uyên.'},
 'master.quest.09.side.02':{nameVi:'Qua nhịp cầu giữa vực',desc:'Cầu Hư Vân nối đường người đi với các đảo đá lơ lửng quanh ma điện. Hãy ghé cây cầu, nhìn lại điểm nối ấy trước lượt tuần tra tiếp theo.'},
 'master.quest.09.side.03':{nameVi:'Hai bóng lôi điểu trên cầu',desc:'Những bóng chim lẫn trong tầng mây khiến đường qua vực thêm khó đoán. Đánh bại hai Lôi Điểu Thiên Uyên để hoàn tất phần tuần tra nối với Cầu Hư Vân.'},
 'master.quest.09.side.04':{nameVi:'Mảnh phù sau lượt tuần',desc:'Hoa văn trên Tàn Phù Thiên Môn vẫn gợi hình những bậc thềm xa. Giao một Tàn Phù Thiên Môn cho phần vật tư được ghi sau lượt tuần qua cầu.'},
 'master.quest.09.side.05':{nameVi:'Thử sức trước Thiết Vệ',desc:'Đường giữa vực cần được kiểm chứng bằng một trận đấu rõ ràng. Hoàn thành Khai lộ: thắng Thiết Vệ Thiên Uyên tại Cầu Hư Vân theo khảo nghiệm hiện có.'},
 'master.quest.09.side.06':{nameVi:'Lời bia sau tầng mây',desc:'Những đảo đá quanh ma điện cũng có chuyện được lưu trong ký sự. Trò chuyện với Mặc Văn tại Điện Đoạn Giới để nghe người chép bia nối lời đã ghi.'},
 'master.quest.09.side.07':{nameVi:'Y sư giữa vườn mặc liên',desc:'Giữa bóng tối của vực, người chăm thuốc vẫn phải phân biệt độc và hồi phục. Gặp Mặc Tâm tại Vườn Mặc Liên để nghe lời y sư trước những lượt săn.'},
 'master.quest.09.side.08':{nameVi:'Một vòng Vườn Mặc Liên',desc:'Vườn Mặc Liên là chỗ người hái thuốc và người chăm dược điền gặp nhau giữa vùng vực tối. Hãy ghé khu vườn, nối bước đi của mình với phần việc nơi ấy.'},
 'master.quest.09.side.09':{nameVi:'Ba lượt chặn lang dưới mây',desc:'Tiếng chân thú len giữa những lối đất trong vùng Thiên Uyên. Đánh bại ba Lang Thiên Uyên để khép phần tuần tra tiếp theo sau chuyến ghé vườn thuốc.'},
 'master.quest.09.side.10':{nameVi:'Hai tàn phù góp việc vùng',desc:'Vật tư được ghi cho lượt này là hai Tàn Phù Thiên Môn. Giao đủ hai mảnh phù, nối tiếp phần việc đã làm quanh Vườn Mặc Liên và các lối qua vực.'},
 'master.quest.09.side.11':{nameVi:'Khảo nghiệm giữa vườn tối',desc:'Giữ vườn thuốc cũng là một lần kiểm chứng sức mình. Hoàn thành Hộ dược bằng chiến thắng trước Ảnh Thích Thiên Uyên tại Vườn Mặc Liên.'},
 'master.quest.09.side.12':{nameVi:'Hỏi lại lối cầu đã mở',desc:'Sau phần việc trong vườn thuốc, gặp Mặc An tại Cầu Hư Vân. Người dẫn đường vẫn giữ các lối đã mở trong nhật ký để khách qua vực có thể tìm lại.'},
 'master.quest.09.side.13':{nameVi:'Mặc Văn và nét bia cũ',desc:'Điện Đoạn Giới giữ những dấu tích khó nhìn trọn qua một lần ghé. Trò chuyện với Mặc Văn tại Điện Đoạn Giới để nghe tiếp lời người chép bia về vùng này.'},
 'master.quest.09.side.14':{nameVi:'Theo lối Mạch Liệt Không',desc:'Mạch Liệt Không là địa danh nối công việc thợ mỏ với những lối đi quanh vực. Hãy ghé nơi ấy, lần theo chặng đường tiếp sau lời kể bên văn bia.'},
 'master.quest.09.side.15':{nameVi:'Bốn lượt đối mặt cánh ưng',desc:'Cánh ưng lướt qua khoảng trời bị mây đen chia cắt của Thiên Uyên. Đánh bại bốn Ưng Thiên Uyên để hoàn tất phần tuần tra gắn với chặng mạch khoáng.'},
 'master.quest.09.side.16':{nameVi:'Ba mảnh phù sau đường mỏ',desc:'Phần vật tư sau chặng mạch khoáng cần ba Tàn Phù Thiên Môn. Giao đủ ba mảnh phù để khép mục giao hàng đã ghi trong chuỗi việc của vùng.'},
 'master.quest.09.side.17':{nameVi:'Trấn mạch bên dấu phong ấn',desc:'Mạch khoáng có khảo nghiệm riêng, được ghi rõ bằng tên đối thủ. Hoàn thành Trấn mạch: thắng Phong Ấn Sứ Thiên Uyên tại Mạch Liệt Không.'},
 'master.quest.09.side.18':{nameVi:'Lời y sư sau chặng mỏ',desc:'Qua khảo nghiệm nơi mạch khoáng, hãy gặp Mặc Tâm tại Vườn Mặc Liên. Người cần trò chuyện lần này là y sư, vẫn nhắc cân nhắc độc và hồi phục.'},
 'master.quest.09.side.19':{nameVi:'Từ cầu hỏi về điện cổ',desc:'Những lối qua vực đều nối về các điểm đã ghi trong vùng. Trò chuyện với Mặc An tại Cầu Hư Vân để nghe người dẫn đường trước chuyến ghé ma điện.'},
 'master.quest.09.side.20':{nameVi:'Dừng bước ở Điện Đoạn Giới',desc:'Các đảo đá trôi quanh ma điện làm cảnh cũ hiện ra theo từng góc nhìn. Hãy ghé Điện Đoạn Giới, nơi người chép bia và người giữ ấn lưu chuyện của Thiên Uyên.'},
 'master.quest.09.side.21':{nameVi:'Năm lượt trừ yêu thiềm',desc:'Phần tuần tra tiếp theo gọi đúng một đối thủ tinh anh của vực. Đánh bại năm Tinh Anh Yêu Thiềm Thiên Uyên để hoàn tất mục giao chiến đã ghi.'},
 'master.quest.09.side.22':{nameVi:'Bốn tàn phù bên chuyện điện',desc:'Sau những lượt đối phó yêu thiềm, giao bốn Tàn Phù Thiên Môn cho mục vật tư của vùng. Bốn mảnh phù là số lượng cần giao trong phần việc này.'},
 'master.quest.09.side.23':{nameVi:'Kiểm chứng bên chiến bia',desc:'Giữa những dấu bia cũ, bóng điêu lóe ở hai mặt vực trước khi vệt cào hiện ra. Hoàn thành Đọc chiến bia: thắng Liệt Không Điêu tại Điện Đoạn Giới.'},
 'master.quest.09.side.24':{nameVi:'Mặc Văn ghi tiếp lời bia',desc:'Sau khảo nghiệm Đọc chiến bia, trò chuyện với Mặc Văn tại Điện Đoạn Giới. Người chép bia lưu lời giải trong nhật ký để đạo hữu có thể đọc lại.'},
 'master.quest.09.side.25':{nameVi:'Giữ sức cho lượt tuần sau',desc:'Lượt tuần nào cũng cần cân nhắc sức mình trước đường qua vực. Gặp Mặc Tâm tại Vườn Mặc Liên để nghe y sư nói về độc và hồi phục trong vùng.'},
 'master.quest.09.side.26':{nameVi:'Trở lại nhịp Cầu Hư Vân',desc:'Rời lời y sư, đường đi lại nối ra Cầu Hư Vân giữa các đảo đá. Hãy ghé cây cầu để bắt đầu chặng tiếp theo của những phần việc quanh Thiên Uyên.'},
 'master.quest.09.side.27':{nameVi:'Sáu lượt trước thạch khôi',desc:'Đối thủ của lượt tuần này là Tinh Anh Thạch Khôi Thiên Uyên. Đánh bại sáu Tinh Anh Thạch Khôi Thiên Uyên để hoàn tất số trận đã ghi trong mục tuần tra.'},
 'master.quest.09.side.28':{nameVi:'Năm mảnh phù khép đơn',desc:'Giao năm Tàn Phù Thiên Môn cho mục vật tư cuối của chuỗi việc này. Đủ năm mảnh phù là phần giao hàng nối tiếp những lượt đối phó thạch khôi.'},
 'master.quest.09.side.29':{nameVi:'Tượng thần trên lối tuần',desc:'Tượng cổ phủ rêu vẫn giữ mảnh kết giới của đại điện đã đổ. Hoàn thành Tuần bốn lối: thắng Tượng Thần Sứt Mặt tại Cầu Hư Vân trong 75 giây.'},
 'master.quest.09.side.30':{nameVi:'Lời hẹn lại bên cầu mây',desc:'Khép lượt tuần, gặp Mặc An tại Cầu Hư Vân để nghe người dẫn đường. Nhật ký vẫn lưu các lối đã mở và những việc đạo hữu hoàn tất trong Thiên Uyên.'}
};
export const ABYSS_SIDE_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(text).map(([id,row])=>[id,Object.freeze(row)])));
export function withAbyssSideQuestText(quest){return Object.hasOwn(ABYSS_SIDE_QUEST_TEXT,quest.id)?{...quest,...ABYSS_SIDE_QUEST_TEXT[quest.id]}:quest;}
