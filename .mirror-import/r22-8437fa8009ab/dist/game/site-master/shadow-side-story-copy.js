// Presentation only for the thirty existing U Minh Cấm Địa side quests.
// Canonical objectives, resource debits, rewards and prerequisites stay intact.
const rows={
 'master.quest.06.side.01':{nameVi:'Người nhớ lối khi đèn tắt',desc:'Hỏi Uông An tại Đường Dẫn Đăng về các ngả còn thông. Đèn dẫn hồn đã tắt, nhưng ông vẫn nhớ từng lối để khách qua đây không bước mãi trong minh khí.'},
 'master.quest.06.side.02':{nameVi:'Theo hàng chân đèn im',desc:'Đến Đường Dẫn Đăng, lần theo đường đá cạnh những chân đèn lặng tối. Dưới lớp bụi, lối tiếp tế vẫn nối về nơi có người chờ bước chân trở lại.'},
 'master.quest.06.side.03':{nameVi:'Độc dưới lớp giáp tối',desc:'Hạ hai Thiết Giáp Trùng U Minh trong cấm địa. Chúng dùng độc và làm choáng; chớ để một lần khựng bước biến hàng đèn tắt thành đoạn đường không thể vượt.'},
 'master.quest.06.side.04':{nameVi:'Khối sắt trĩu qua miền mộ',desc:'Giao một khối Mẫu Thiết Biển Sâu theo đơn. Sắt đặc từ biển sâu nặng hơn quặng trên cạn, kéo nếp túi trĩu xuống giữa lớp minh khí lững lờ.'},
 'master.quest.06.side.05':{nameVi:'Giáp sắt bên chân đèn',desc:'Hoàn thành Khai lộ: thắng Thiết Vệ U Minh Cấm Địa tại Đường Dẫn Đăng. Tiếng giáp chạm nhau phá khoảng lặng vốn chỉ có những chân đèn không sáng.'},
 'master.quest.06.side.06':{nameVi:'Kể một chặng có người qua',desc:'Tìm Uông Văn tại Bia Vô Danh để kể về đoạn đường vừa đi. Giữa những tấm bia mất tên, người chép sử vẫn lưu lại chuyện của kẻ còn trở về.'},
 'master.quest.06.side.07':{nameVi:'Một lời hỏi về thương tích',desc:'Gặp Uông Tâm tại Vườn U Lan, hỏi về độc và hồi phục. Y sư không tìm lời đáp trong những tiếng gọi từ mộ; ông nhắc chăm chút cho người đang chịu thương.'},
 'master.quest.06.side.08':{nameVi:'Luống cây bên miền tịch',desc:'Đến Vườn U Lan để nhìn những luống thuốc giữa cấm địa. Rễ cây vẫn cần nước, người hái thuốc vẫn qua lại, dù các ngọn đèn ngoài đường đã nguội từ lâu.'},
 'master.quest.06.side.09':{nameVi:'Mãng thú nối liền vết thương',desc:'Hạ ba Cự Mãng U Minh trong cấm địa. Chúng biết hồi phục và gây suy yếu; lời y sư trở nên gần gũi khi vết thương đối thủ liền lại ngay trước mắt.'},
 'master.quest.06.side.10':{nameVi:'Hai khối sắt qua vườn tối',desc:'Giao hai khối Mẫu Thiết Biển Sâu theo đơn đã nhận. Bên những luống thuốc mảnh mai, sức nặng của sắt nhắc rằng việc tiếp tế còn nhiều thứ phải mang.'},
 'master.quest.06.side.11':{nameVi:'Bóng lướt ngang luống u lan',desc:'Hoàn thành Hộ dược: thắng Ảnh Thích U Minh Cấm Địa tại Vườn U Lan. Cú phá giáp của kẻ ẩn trong bóng tối khiến một chuyến qua vườn chẳng hề yên ả.'},
 'master.quest.06.side.12':{nameVi:'Một lối về còn được nhớ',desc:'Trao đổi với Uông An tại Đường Dẫn Đăng sau chặng vườn thuốc. Những gì vừa trải qua giúp câu chuyện về con đường có thêm người kể, không chỉ tiếng vọng.'},
 'master.quest.06.side.13':{nameVi:'Khoảng trống giữa nét khắc',desc:'Gặp Uông Văn tại Bia Vô Danh để nghe phần lịch sử còn đọc được. Có những chỗ tên đã mòn, nhưng lời chép về mảnh đất này vẫn chưa phải dừng lại.'},
 'master.quest.06.side.14':{nameVi:'Vân đá chìm trong minh khí',desc:'Đến Mạch Minh Thạch để khảo sát lối hầm giữa minh khí sát nền. Vân quặng còn hiện trên đá, như những nét chưa bị xóa ở một nơi quá nhiều bia mất tên.'},
 'master.quest.06.side.15':{nameVi:'Lửa động giữa cửa hầm',desc:'Hạ bốn Sơn Viên U Minh trong cấm địa. Chúng dùng đòn chém và hỏa pháp; ánh lửa giao chiến vụt lên giữa vùng đất tưởng chỉ còn tro lạnh.'},
 'master.quest.06.side.16':{nameVi:'Ba tiếng sắt chạm nhau',desc:'Giao ba khối Mẫu Thiết Biển Sâu theo đơn. Tiếng những khối sắt nặng chạm nhau gợi công việc đang tiếp diễn, đối lại sự im lìm của các cửa mộ quanh vùng.'},
 'master.quest.06.side.17':{nameVi:'Hàn ý giữa mạch minh thạch',desc:'Hoàn thành Trấn mạch: thắng Phong Ấn Sứ U Minh Cấm Địa tại Mạch Minh Thạch. Giữa minh khí trong hầm, băng pháp của đối thủ ép người qua đường chậm lại.'},
 'master.quest.06.side.18':{nameVi:'Rời hầm để hỏi y sư',desc:'Gặp Uông Tâm tại Vườn U Lan sau chặng mạch quặng. Tiếng kim loại và hàn ý còn vương trong trí nhớ; cuộc trao đổi đưa sự chú ý trở về chuyện dưỡng thương.'},
 'master.quest.06.side.19':{nameVi:'Hỏi lối tới nơi mất tên',desc:'Hỏi Uông An tại Đường Dẫn Đăng về hướng đi đến Bia Vô Danh. Trong cấm địa, người dẫn đường gọi rõ từng chốn, dù tên trên những tấm bia đã không còn.'},
 'master.quest.06.side.20':{nameVi:'Đứng trước bia không người nhận',desc:'Đến Bia Vô Danh, nơi minh khí tràn lên quanh những nét khắc thiếu tên. Một người có thể bị quên, nhưng dấu tích họ để lại vẫn khiến khách qua đường dừng bước.'},
 'master.quest.06.side.21':{nameVi:'Lớp chắn của yêu thiềm',desc:'Hạ năm Yêu Thiềm U Minh trong cấm địa. Chúng dùng hộ thể và làm choáng; tiếng bước chân chợt đứt quãng sau mỗi lần đối mặt giữa minh khí.'},
 'master.quest.06.side.22':{nameVi:'Bốn khối sắt trước bia cũ',desc:'Giao bốn khối Mẫu Thiết Biển Sâu theo đơn. Sức nặng nằm rõ trong tay giữa miền đầy bóng mờ, như công việc nhỏ vẫn nối người qua đường với nhau.'},
 'master.quest.06.side.23':{nameVi:'Đôi cánh cuốn lời khỏi bia',desc:'Hoàn thành Đọc chiến bia: thắng Phệ Âm Bức tại Bia Vô Danh. Tiếng cánh rỗng hút mất dư âm pháp quyết, để lời chưa kịp dứt tan vào khoảng tối bên bia.'},
 'master.quest.06.side.24':{nameVi:'Lời kể ở lại sau tiếng cánh',desc:'Trao đổi với Uông Văn tại Bia Vô Danh sau cuộc thử sức. Dư âm có thể bị đôi cánh cuốn đi, nhưng người chép bia vẫn lắng nghe câu chuyện vừa trải qua.'},
 'master.quest.06.side.25':{nameVi:'Bình đan chưa cần mở',desc:'Tìm Uông Tâm tại Vườn U Lan, nghe lời nhắc giữ đan quý cho lúc cần. Giữa miền mộ tối, bình tĩnh trước một lượt săn cũng là cách quý trọng sinh mệnh.'},
 'master.quest.06.side.26':{nameVi:'Chân đèn đón lượt tuần mới',desc:'Đến Đường Dẫn Đăng để bắt đầu chặng tuần tiếp theo. Những ngọn đèn vẫn chưa sáng; tiếng bước chân trên đá là điều người đi cùng một lối còn nghe được.'},
 'master.quest.06.side.27':{nameVi:'Hỏa pháp trong thân đá',desc:'Hạ sáu Thạch Khôi U Minh trong cấm địa. Chúng vận hỏa pháp và gây suy yếu; thân đá bất động trong bóng tối có thể che một đòn phép đang chờ phát ra.'},
 'master.quest.06.side.28':{nameVi:'Năm khối sắt cuối chặng',desc:'Giao năm khối Mẫu Thiết Biển Sâu theo đơn của chặng này. Đặt xuống gánh sắt nặng, người đi đường còn nghe tiếng kim loại vang giữa những chân đèn cũ.'},
 'master.quest.06.side.29':{nameVi:'Hơi tro đuổi dọc đường đèn',desc:'Hoàn thành Tuần bốn lối: thắng Minh Khuyển Tro Tàn tại Đường Dẫn Đăng trong 75 giây. Hơi thở màu tro của ma khuyển vẫn đủ sức thiêu rụi linh phù.'},
 'master.quest.06.side.30':{nameVi:'Thêm người gọi đúng lối về',desc:'Gặp Uông An tại Đường Dẫn Đăng sau lượt tuần. Các tấm bia còn thiếu tên, nhưng những người vừa gặp vẫn có thể gọi nhau và nhớ đường trở lại.'}
};

export const SHADOW_SIDE_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(rows).map(([id,text])=>[id,Object.freeze(text)])));
export function withShadowSideQuestText(q){const text=Object.hasOwn(SHADOW_SIDE_QUEST_TEXT,q.id)?SHADOW_SIDE_QUEST_TEXT[q.id]:null;return text?Object.freeze({...q,...text}):q;}
