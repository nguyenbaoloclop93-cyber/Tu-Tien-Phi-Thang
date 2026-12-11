// Authored dialogue for the eighteen existing Huyền Băng Cốc NPCs.
// Presentation only; identities, objectives, gates, costs and rewards are unchanged.
const lines={
  "master.npc.glacier.guide": [
    "Dấu chân cổ thú vẫn nằm dưới băng, nhưng ta chỉ đường cho người đang bước qua Cầu Tuyết Tức hôm nay.",
    "Nếu từ Vườn Băng Liên trở ra mà tiếng nứt dưới hồ khiến ngươi lạc hướng, hãy nhận lại lối trên cầu trước khi đi về Kính Hồ."
  ],
  "master.npc.glacier.scout": [
    "Vệt móng lạnh giữa các nhũ băng là dấu Bạch Tuyết Điêu luồn qua; đôi chồn ấy đang chắn lối người hái thuốc.",
    "Ta còn nhìn cả rìa tuyết lở, nơi Tuyết Thứu bổ chiếc mỏ như thép xuống đường tuần, chứ không chỉ những dấu thú dưới chân."
  ],
  "master.npc.glacier.courier": [
    "Ở ngoài những chuyện bị giữ trong băng vẫn có người đợi thư, nên ta phải nhớ đường thông chứ không chỉ nhớ chuyện xưa.",
    "Cầu Tuyết Tức nối chặng tiếp tế với người trong cốc; bóng một con đường dưới mặt băng không đưa được vật tư đến nơi."
  ],
  "master.npc.glacier.guard": [
    "Trong Khai lộ, ngươi phải thắng Thiết Vệ Huyền Băng Cốc đang đứng trước mặt, không phải chiếc bóng giáp soi dưới cầu.",
    "Lượt Tuần bốn lối đối mặt Tuyết Thứu chỉ có bảy mươi lăm giây; khoảng tuyết trắng quanh cầu chẳng làm hạn ấy dài thêm."
  ],
  "master.npc.glacier.herbalist": [
    "Băng giữ dấu chân rất lâu, còn linh thảo ở Vườn Băng Liên vẫn phải xét đúng mùa và phẩm, không thể nhìn vẻ ngoài mà đoán.",
    "Đơn hai phần Quỷ Vụ Sa cần cát u minh, không phải cây vừa hái trong vườn; nguyên liệu đã khóa hoặc yêu thích vẫn được giữ khi giao."
  ],
  "master.npc.glacier.gardener": [
    "Nhìn những luống Băng Liên này, ta nhớ tới mạch nước và bộ rễ cần chăm hơn là hình bóng đẹp trên mặt hồ.",
    "Vườn có yên gió cũng chưa hết việc: khảo nghiệm Hộ dược vẫn đặt Ảnh Thích Huyền Băng Cốc giữa lối qua các luống cây."
  ],
  "master.npc.glacier.physician": [
    "Ngươi từng chịu rét được không có nghĩa vết thương hiện giờ đã ổn; hãy phân biệt độc với điều cần hồi phục trước khi dùng đan.",
    "Sơn Viên Hàn Sương còn dùng độc và phá giáp, nên đừng mở đan quý chỉ để thử một lượt săn trên tuyết."
  ],
  "master.npc.glacier.alchemist": [
    "Ba dòng đan tu luyện không chung một tác dụng; cái rét của cốc chẳng khiến ngươi có thể chọn chúng thay cho nhau.",
    "Nếu vừa từ Hốc Hàn Tinh về, hãy đọc lại đơn ba phần Quỷ Vụ Sa trước khi lấy hàng, kẻo bàn tay quen chọn quặng lại chọn nhầm."
  ],
  "master.npc.glacier.miner": [
    "Ánh băng dội vào Hốc Hàn Tinh làm vân đá như đổi hướng; ta phải nhìn chính mặt quặng mới biết lối hầm nào còn dùng được.",
    "Hai Băng Giáp Quy chặn đường vào hầm, lớp mai trong của chúng hắt sáng như đá; đừng vì nhìn thấy ánh quặng mà coi lối đã thông."
  ],
  "master.npc.glacier.smith": [
    "Ta rèn đồ cho người còn sống cầm lấy, nên khí cụ ở Hốc Hàn Tinh phải hợp chủ thể và vị trí, dù bóng nó trên băng đẹp đến đâu.",
    "Trước lúc cường hóa, giữ riêng vật liệu quý mà ngươi cần bảo vệ; ánh phản chiếu không nói hộ giá trị thứ sắp đem dùng."
  ],
  "master.npc.glacier.artisan": [
    "Kỵ Sĩ Hàn Tinh tuần những vết nứt trên lưng băng mã là khôi lỗi, chứ không phải dấu chân cổ thú bỗng sống lại.",
    "Cơ quan ngươi mang theo vẫn cần vật liệu, năng lượng và sửa chữa; chuyện cũ nằm nguyên trong băng không khiến nó vận hành miễn phí."
  ],
  "master.npc.glacier.merchant": [
    "Ở chặng cuối đơn hàng cần năm phần Quỷ Vụ Sa, không phải một túi quặng chỉ vì ngươi vừa ghé Hốc Hàn Tinh.",
    "Ngươi có thể đọc lại nhật ký giữa mùa tuyết bao nhiêu lần cũng được, còn một đơn đã nhận thưởng thì không được thanh toán thêm."
  ],
  "master.npc.glacier.scribe": [
    "Chữ soi dưới Kính Hồ chỉ là bóng của văn bia; ta chép từ dấu tích trên bờ, không lấy một hình phản chiếu làm lời giải.",
    "Khi kể lại lần đối mặt Bạch Tuyết Điêu bên chiến bia, hãy tách vệt móng mình vừa thấy khỏi ký ức mặt hồ gợi lên để nhật ký giữ đúng hôm nay."
  ],
  "master.npc.glacier.keeper": [
    "Kính Hồ có thể trả về bóng dáng người xưa, nhưng không ai trong bóng ấy đứng vào khảo nghiệm đang ghi tên trong nhật ký thay ngươi.",
    "Hãy đem sức mình tới thử thách hiện tại; nhớ một trận thắng cũ giữa cốc băng chưa phải đã vượt qua trận trước mắt."
  ],
  "master.npc.glacier.historian": [
    "Dấu chân cổ thú dưới băng và bước người trở về Cầu Tuyết Tức đều thuộc chuyện của cốc, nhưng chúng không cùng một thời điểm.",
    "Muốn nối lời kể bên Kính Hồ với Hốc Hàn Tinh, ngươi nên xem vân đá thật ở mạch quặng, đừng để một bóng chữ kể thay mọi địa điểm."
  ],
  "master.npc.glacier.ritualist": [
    "Giữa những tiếng vọng cũ ở Kính Hồ, ta vẫn phải nhìn lượng linh lực đang nuôi trận, vì một nét vẽ nguyên vẹn không tự giữ được đội hình.",
    "Theo dõi cả tài nguyên lẫn sinh mệnh của mình trước khi mải nghe tiếng nứt dưới hồ; ma giao trở mình không chờ người dùng trận định thần."
  ],
  "master.npc.glacier.wanderer": [
    "Đi giữa cầu tuyết, vườn thuốc và mạch quặng, ta thấy người trong cốc còn lo những việc hôm nay dù dấu xưa nằm khắp dưới băng.",
    "Đừng nhận một ký ức xa lạ trong Kính Hồ làm cửa sang giới khác; đường ta đang đi vẫn nối những khu vực Phàm Giới."
  ],
  "master.npc.glacier.elder": [
    "Giữ căn cơ cũng là nhớ những người còn sống đang đợi lời mình đã hứa, thay vì chỉ ngoái nhìn chuyện bị băng lưu lại.",
    "Khi các việc ở cốc đã xong, hãy khép ký sự bằng ý chí của chính ngươi rồi bước tiếp, để quá khứ được nhớ mà không giữ chân người đi."
  ]
};

export const GLACIER_NPC_DIALOGUE=Object.freeze(Object.fromEntries(Object.entries(lines).map(([id,dialogue])=>[id,Object.freeze(dialogue)])));
export function withGlacierNpcDialogue(npc){const dialogue=Object.hasOwn(GLACIER_NPC_DIALOGUE,npc.id)?GLACIER_NPC_DIALOGUE[npc.id]:null;return dialogue?Object.freeze({...npc,dialogue}):npc;}
