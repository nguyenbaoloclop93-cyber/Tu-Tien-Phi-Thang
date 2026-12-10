
export const COMPANION_STRATEGIES={balanced:'Cân bằng',attack:'Tập kích',defense:'Hộ chủ'};
export const BEAST_SLOTS={weapon:'Lợi trảo / binh khí',head:'Thú quan',armor:'Thú giáp',boots:'Túc giáp',neck:'Linh hoàn',ring:'Thú giới',jade:'Huyết ngọc',charm:'Hộ thú phù',shoulder:'Giáp vai',orb:'Mệnh châu'};
export const PUPPET_SLOTS={...BEAST_SLOTS,belt:'Truyền động',mirror:'Hộ tâm cơ'};
export const COMPANION_SKILLS={
 strike:{name:'Liên Kích',level:1,mp:3,cd:3600,kind:'attack',desc:'Đòn riêng của đồng hành, tiêu hao linh lực và hồi chiêu độc lập.'},
 elemental:{name:'Ngũ Hành Tức',level:10,mp:7,cd:7000,kind:'elemental',desc:'Công kích nguyên tố, có lợi thế khi khắc hệ mục tiêu.'},
 support:{name:'Linh Tức Hộ Chủ',level:20,mp:10,cd:12000,kind:'support',desc:'Trị thương cho chủ nhân hoặc tạo lớp hộ thuẫn tùy chiến lược.'},
 ultimate:{name:'Huyết Mạch Cộng Minh',level:40,mp:14,cd:18000,kind:'ultimate',desc:'Đòn huyết mạch mạnh; phối hợp cùng hệ giữa linh thú và khôi lỗi tăng thêm 5%.'}
};
