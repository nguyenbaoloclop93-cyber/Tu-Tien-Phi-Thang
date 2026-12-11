// R17 batch 01. Authored additions use existing regions, enemies and inventory IDs.
// Keep this module data-only: world -> encounters -> story already forms a cycle.
const freeze = value => {
 if (value && typeof value === 'object') {
  Object.values(value).forEach(freeze);
  Object.freeze(value);
 }
 return value;
};

const REGIONS = freeze([
 {areaId:'village',chapter:'Tiên Duyên Khởi Nguyên',legacyMinStage:0},
 {areaId:'forest',chapter:'Phàm Thể Thoát Thai',legacyMinStage:1},
 {areaId:'mountain',chapter:'Thanh Vân Nhập Đạo',legacyMinStage:5},
 {areaId:'valley',chapter:'Thái Cổ Bí Cảnh',legacyMinStage:9},
 {areaId:'ember',chapter:'Vạn Yêu Tranh Phong',legacyMinStage:13},
 {areaId:'glacier',chapter:'Thần Hồn Cổ Chiến',legacyMinStage:17},
 {areaId:'shadow',chapter:'Thiên Cơ Di Tích',legacyMinStage:21},
 {areaId:'sea',chapter:'Hư Không Liệt Biến',legacyMinStage:25},
 {areaId:'battlefield',chapter:'Vạn Tông Hợp Đạo',legacyMinStage:29},
 {areaId:'abyss',chapter:'Phàm Giới Đại Kiếp',legacyMinStage:33},
 {areaId:'altar',chapter:'Thiên Môn Tái Khải',legacyMinStage:37}
]);

// These sixteen records extend chapter 00; the original .01 through .04 remain intact.
export const STORY_MAIN_EXPANSION = freeze([
 {
  id:'v31.quest.00.05',prerequisite:'v31.quest.00.04',event:'npcTalked',targetId:'v32.npc.00.01',goal:1,
  objective:'Nhờ Hứa An Nhiên đọc vết nứt trên ngọc giản',
  description:'Dược sư nhận ra ấn văn từng dùng để giữ mạch nước cho ruộng thuốc. Hãy gặp bà ở Thanh Vân Thôn để biết vì sao ngọc giản thức tỉnh.',rewardStones:10
 },
 {
  id:'v31.quest.00.06',prerequisite:'v31.quest.00.05',event:'enemyDefeated',targetId:'fieldrat',goal:2,
  objective:'Dẹp Điền Thử quanh kho hạt giống',
  description:'Hai ổ Điền Thử Răng Sắt đang cắn đứt rễ cây giữ bờ ruộng. Thắng những trận mới trước khi dược sư kiểm tra đường nước.',rewardStones:10
 },
 {
  id:'v31.quest.00.07',prerequisite:'v31.quest.00.06',event:'itemDelivered',targetId:'herb',goal:3,
  objective:'Giao ba bó Linh thảo cho người trông ruộng',
  description:'Mang 3 Linh thảo chưa khóa về cho Hứa An Nhiên sắc thuốc. Linh thảo có thể kiếm từ Thanh Lang quanh thôn; vật phẩm được trừ khi giao.',rewardStones:10
 },
 {
  id:'v31.quest.00.08',prerequisite:'v31.quest.00.07',event:'enemyDefeated',targetId:'wolf',goal:2,
  objective:'Giữ lối bờ suối cho đoàn sửa mương',
  description:'Hạ 2 Thanh Lang đang rình trên đường bờ suối để dân thôn có thể mang dụng cụ tới đoạn mương vỡ.',rewardStones:10
 },
 {
  id:'v31.quest.00.09',prerequisite:'v31.quest.00.08',event:'itemDelivered',targetId:'mat02',goal:2,
  objective:'Giao Da Lang để bọc khớp cống nước',
  description:'Hứa An Nhiên cần 2 Da Lang làm đệm cho khớp cống. Thanh Lang trong thôn có thể để lại vật liệu này; giao vật phẩm chưa khóa.',rewardStones:10
 },
 {
  id:'v31.quest.00.10',prerequisite:'v31.quest.00.09',event:'npcTalked',targetId:'v32.npc.00.01',goal:1,
  objective:'Đối chiếu ấn văn với đường nước cổ',
  description:'Trở về gặp Hứa An Nhiên. Khi nước chảy qua cống đã sửa, ngọc giản hiện thêm dấu rễ cây dẫn về nền miếu.',rewardStones:10
 },
 {
  id:'v31.quest.00.11',prerequisite:'v31.quest.00.10',event:'enemyDefeated',targetId:'fieldrat',goal:3,
  objective:'Dọn Điền Thử bên nền miếu',
  description:'Hạ 3 Điền Thử Răng Sắt trong những trận mới để dân thôn có thể đào lộ các chân đá bị rễ phủ kín.',rewardStones:10
 },
 {
  id:'v31.quest.00.12',prerequisite:'v31.quest.00.11',event:'itemDelivered',targetId:'mat01',goal:3,
  objective:'Giao đá gia cố chân miếu',
  description:'Giao 3 Cường Hóa Thạch cho Hứa An Nhiên để gia cố chỗ đặt ngọc giản. Đây là vật liệu rơi sẵn trong các trận quanh Thanh Vân Thôn.',rewardStones:10
 },
 {
  id:'v31.quest.00.13',prerequisite:'v31.quest.00.12',event:'npcTalked',targetId:'v32.npc.00.01',goal:1,
  objective:'Nghe lời dặn giữ mạch thuốc',
  description:'Dược sư giải thích phần linh khí còn lại đang nuôi cả thôn. Hãy nghe cách tách dấu chỉ đường khỏi phong ấn mà không lấy cạn mạch nước.',rewardStones:10
 },
 {
  id:'v31.quest.00.14',prerequisite:'v31.quest.00.13',event:'enemyDefeated',targetId:'wolf',goal:3,
  objective:'Canh đường trong lúc nối lại phong ấn',
  description:'Hạ 3 Thanh Lang trong những trận mới để giữ yên lối vào miếu khi dân thôn chuyển lại máng nước.',rewardStones:10
 },
 {
  id:'v31.quest.00.15',prerequisite:'v31.quest.00.14',event:'itemDelivered',targetId:'herb',goal:2,
  objective:'Giao Linh thảo làm dịch rửa ấn',
  description:'Mang 2 Linh thảo cho Hứa An Nhiên. Dịch lá làm sạch bùn quanh nét khắc mà không phá lớp vỏ ngọc đã rạn.',rewardStones:10
 },
 {
  id:'v31.quest.00.16',prerequisite:'v31.quest.00.15',event:'bossDefeated',targetId:'rootboar',goal:1,
  objective:'Chặn Sơn Trư Vương tái chiếm ruộng thuốc',
  description:'Rễ cổ thụ còn sót khiến Sơn Trư Vương trở lại. Cần một trận thắng mới sau khi mở nhiệm vụ này để giữ yên lối dẫn nước.',rewardStones:10
 },
 {
  id:'v31.quest.00.17',prerequisite:'v31.quest.00.16',event:'itemDelivered',targetId:'mat03',goal:1,
  objective:'Giao Mộc Tâm làm chốt giữ phong ấn',
  description:'Giao 1 Mộc Tâm cho Hứa An Nhiên làm chốt gỗ dẫn khí. Điền Thử Răng Sắt quanh thôn có thể để lại Mộc Tâm; không cần rời thôn để tìm.',rewardStones:10
 },
 {
  id:'v31.quest.00.18',prerequisite:'v31.quest.00.17',event:'npcTalked',targetId:'v32.npc.00.01',goal:1,
  objective:'Nhận lời chỉ đường tới Hắc Phong Lâm',
  description:'Phong ấn đã ổn định. Gặp Hứa An Nhiên để đọc dấu gió đen vừa hiện trên ngọc giản và nghe lời nhắn gửi người dẫn đường trong rừng.',rewardStones:10
 },
 {
  id:'v31.quest.00.19',prerequisite:'v31.quest.00.18',event:'itemDelivered',targetId:'mat02',goal:1,
  objective:'Giao da làm bao giữ ngọc giản',
  description:'Giao 1 Da Lang để dược sư bọc ngọc giản, bảo vệ các nét khắc mỏng trên hành trình qua Hắc Phong Lâm.',rewardStones:10
 },
 {
  id:'v31.quest.00.20',prerequisite:'v31.quest.00.19',event:'storyChoice',targetId:'chapter_end',goal:1,
  objective:'Từ biệt Thanh Vân Thôn, lần theo dấu gió đen',
  description:'Mạch thuốc đã yên, ngọc giản đã có đường chỉ dẫn. Nhận lời gửi gắm của dân thôn và khép lại Tiên Duyên Khởi Nguyên.',rewardStones:20
 }
].map(q=>({...REGIONS[0],realm:0,kind:'main',npcId:'v32.npc.00.01',...q})));

// The twenty-two pilot IDs and prerequisite IDs come from side_quest_pilot.csv.
// Escort/rescue pilots use a concrete obstruction fight, not a new escort simulator.
export const STORY_SIDE_QUESTS = freeze([
 {
  id:'v32.side.00.1',realm:0,event:'itemDelivered',targetId:'herb',goal:3,
  objective:'Tìm lá thuốc cho người bị thương',
  description:'Giao 3 Linh thảo cho Hứa An Nhiên để chữa vết cắn của người hái thuốc. Có thể kiếm Linh thảo từ Thanh Lang trong thôn.'
 },
 {
  id:'v32.side.00.2',realm:0,event:'enemyDefeated',targetId:'wolf',goal:3,
  objective:'Khôi phục đường vận lương',
  description:'Hạ 3 Thanh Lang đang chặn xe lương. Dân thôn sẽ đưa đoàn xe qua đoạn đường vừa được dọn; nhiệm vụ ghi nhận những trận thắng mới.'
 },
 {
  id:'v32.side.01.1',realm:1,event:'enemyDefeated',targetId:'thornspider',goal:2,
  objective:'Cứu người hái thuốc',
  description:'Mộc Thanh Hà đánh dấu hai ổ Chu Nhện Gai chặn lối về. Hạ 2 Chu Nhện Gai để người hái thuốc thoát khỏi đường lưới độc.'
 },
 {
  id:'v32.side.01.2',realm:1,event:'itemDelivered',targetId:'mat02',goal:3,
  objective:'Thu hồi da thú cho thợ rèn',
  description:'Giao 3 Da Lang cho Mộc Thanh Hà làm vật liệu bọc cán dụng cụ. Da Lang từ Thanh Lang ở thôn vẫn được chấp nhận.'
 },
 {
  id:'v32.side.02.1',realm:2,event:'itemDelivered',targetId:'scrollPage',goal:1,
  objective:'Tìm tàn quyển công pháp',
  description:'Giao 1 Công Pháp Tàn Quyển cho Tống Vân Kỳ để đối chiếu trang sách thất lạc. Có thể đổi bản công pháp trùng thành trang rời hoặc mua tại Thương nhân.'
 },
 {
  id:'v32.side.02.2',realm:2,event:'enemyDefeated',targetId:'pineape',goal:3,
  objective:'Hộ tống đệ tử nhập môn',
  description:'Hạ 3 Tùng Viên trên lối bậc đá. Tống Vân Kỳ sẽ dẫn đoàn đệ tử qua khi tuyến đường đã thông.'
 },
 {
  id:'v32.side.03.1',realm:3,event:'itemDelivered',targetId:'beastCore',goal:2,
  objective:'Thu thập yêu đan',
  description:'Giao 2 Yêu đan cho A Mộc để nghiên cứu chứng cuồng loạn của thú cốc. Yêu đan có trong chiến lợi phẩm tinh anh và boss đã có.'
 },
 {
  id:'v32.side.03.2',realm:3,legacyMinStage:11,event:'enemyDefeated',targetId:'valleytamer',goal:1,
  objective:'Giải cứu linh thú mắc bẫy',
  description:'Đánh bại Ngự Thú Khách đang giữ vùng bẫy để A Mộc mở lối cho linh thú. Nhiệm vụ mở khi đủ bậc đối mặt người đặt bẫy.'
 },
 {
  id:'v32.side.04.1',realm:4,event:'itemDelivered',targetId:'mat06',goal:3,
  objective:'Tìm Xích Sa cho thợ luyện khí',
  description:'Giao 3 Xích Sa cho Đỗ Xích Luyện để bịt vết rạn của lò cổ. Xích Sa trong túi từ các vùng trước cũng dùng được.'
 },
 {
  id:'v32.side.04.2',realm:4,event:'enemyDefeated',targetId:'cinderskink',goal:3,
  objective:'Dập lửa quanh lò cổ',
  description:'Hạ 3 Thằn Lằn Tàn Lửa đang rải than hồng quanh nền lò. Đỗ Xích Luyện sẽ xử lý các ổ lửa sau khi nguồn tàn lửa bị chặn.'
 },
 {
  id:'v32.side.05.1',realm:5,event:'itemDelivered',targetId:'mat08',goal:2,
  objective:'Thu Băng Tằm Ti',
  description:'Giao 2 Băng Tằm Ti cho Bạch Tố Y để vá lớp màn giữ nhiệt bên hồ, chuẩn bị chỗ trú cho những người lạc trong gió tuyết.'
 },
 {
  id:'v32.side.05.2',realm:5,event:'npcTalked',targetId:'v32.npc.05.01',goal:1,
  objective:'Tìm dấu chân ẩn sĩ',
  description:'Gặp ẩn sĩ Bạch Tố Y tại Huyền Băng Cốc. Bà sẽ xác nhận dấu chân dưới lớp băng và chỉ lối tránh mặt hồ đang rạn.'
 },
 {
  id:'v32.side.06.1',realm:6,event:'itemDelivered',targetId:'mat11',goal:2,
  objective:'Tìm Quỷ Vụ Sa',
  description:'Giao 2 Quỷ Vụ Sa cho Lâm Chiêu Hồn để chèn chân đèn dẫn hồn. Vật liệu nguyên vẹn từ chiến lợi phẩm cũ vẫn được chấp nhận.'
 },
 {
  id:'v32.side.06.2',realm:6,legacyMinStage:22,event:'enemyDefeated',targetId:'soulreaver',goal:2,
  objective:'Giải phóng hồn phách lạc đường',
  description:'Hạ 2 Dẫn Hồn Sứ đang trói hồn phách vào chuông cốt. Lâm Chiêu Hồn sẽ dẫn các hồn phách về lối đèn sau trận thắng.'
 },
 {
  id:'v32.side.07.1',realm:7,event:'itemDelivered',targetId:'mat12',goal:2,
  objective:'Thu Hải Hồn Châu',
  description:'Giao 2 Hải Hồn Châu cho Ninh Hải Đăng làm dấu nhận luồng nước. Thuyền dược cần ánh châu để tránh rặng đá ngầm.'
 },
 {
  id:'v32.side.07.2',realm:7,legacyMinStage:26,event:'enemyDefeated',targetId:'tidecorsair',goal:2,
  objective:'Cứu thuyền linh dược',
  description:'Hạ 2 Hải Tặc Truy Phong đang chặn lối thuyền dược. Ninh Hải Đăng sẽ đưa thuyền qua luồng nước an toàn.'
 },
 {
  id:'v32.side.08.1',realm:8,event:'itemDelivered',targetId:'mat14',goal:2,
  objective:'Thu hồi mảnh cổ giáp',
  description:'Giao 2 Mảnh Cổ Giáp cho Tần Cựu Ước để đối chiếu phù hiệu của liên minh xưa và ghi lại danh tính người giữ chiến tuyến cuối cùng.'
 },
 {
  id:'v32.side.08.2',realm:8,legacyMinStage:30,event:'enemyDefeated',targetId:'wardrummer',goal:2,
  objective:'Hộ vệ sứ giả tông môn',
  description:'Hạ 2 Trống Sư Tàn Trận để dập nhịp trống gọi quân trên đường sứ giả đi qua. Tần Cựu Ước giữ thư liên minh cho đến khi lối đi thông.'
 },
 {
  id:'v32.side.09.1',realm:9,event:'itemDelivered',targetId:'mat16',goal:2,
  objective:'Thu Hắc Diệu Thạch',
  description:'Giao 2 Hắc Diệu Thạch cho Lạc Huyền Châu để gia cố mốc neo dây vượt vực trước khi hai đảo đá trôi xa thêm.'
 },
 {
  id:'v32.side.09.2',realm:9,legacyMinStage:34,event:'enemyDefeated',targetId:'voiddisciple',goal:2,
  objective:'Giải cứu tu sĩ lạc vực',
  description:'Hạ 2 Đệ Tử Đoạn Không đang cắt dây neo của nhóm tu sĩ mắc kẹt. Lạc Huyền Châu sẽ kéo họ về mốc đá sau khi đường dây được giữ yên.'
 },
 {
  id:'v32.side.10.1',realm:10,event:'itemDelivered',targetId:'mat19',goal:1,
  objective:'Thu Tàn Phù Thiên Môn',
  description:'Giao 1 Tàn Phù Thiên Môn cho Chu Thiên Ấn đối chiếu nét khắc trên bậc đài. Chỉ nhận vật liệu có sẵn trong hành trang.'
 },
 {
  id:'v32.side.10.2',realm:10,event:'enemyDefeated',targetId:'cloudwarden',goal:2,
  objective:'Hộ tống người giữ ấn',
  description:'Vượt thử thách của 2 Vệ Binh Vân Ngọc để mở đường cho Chu Thiên Ấn tới thềm trong, nơi các dấu ấn cổ còn giữ được ánh sáng.'
 }
].map(q=>({...REGIONS[q.realm],kind:'side',prerequisite:'v31.quest.'+String(q.realm).padStart(2,'0')+'.01',npcId:'v32.npc.'+String(q.realm).padStart(2,'0')+'.01',rewardStones:6+2*q.realm,...q})));

// Original NPCs; no legacy merchant identity or reward state is repurposed.
export const STORY_NPCS = freeze([
 {
  id:'v32.npc.00.01',realm:0,name:'Hứa An Nhiên',role:'Dược sư Thanh Vân',
  description:'Người giữ ruộng thuốc của Thanh Vân Thôn, từng học cách đọc những phong ấn dùng để bảo vệ mạch nước.',
  dialogue:[
   'Ngọc giản đã về thôn, nhưng ruộng thuốc còn đang khô gốc. Trước khi đi tìm tiên duyên, hãy nhìn những người đang trông vào dòng nước này.',
   'Linh thảo cứu người, Da Lang bọc khớp cống. Mang đủ vật liệu chưa khóa tới đây; ta sẽ cùng dân thôn lo phần sửa chữa.'
  ],
  questDialogue:{
   'v31.quest.00.05':[
    'Vết nứt này cũ hơn ngôi miếu. Ta từng thấy nét khắc ấy trên chốt cống của ruộng thuốc.',
    'Hãy dọn ổ Điền Thử bên kho hạt giống trước. Khi đường nước thông, ta mới biết dấu ấn nào trên ngọc giản còn sống.'
   ],
   'v31.quest.00.10':[
    'Nước vừa qua cống thì nét ngọc sáng lên. Đường sáng không chỉ vào kho báu; nó vẽ đúng các rễ cây dưới nền miếu.',
    'Đào bừa sẽ phá mạch. Dọn Điền Thử quanh chân đá rồi mang vài Cường Hóa Thạch tới, ta sẽ giữ nền miếu trong lúc kiểm tra.'
   ],
   'v31.quest.00.13':[
    'Có thể lấy sạch linh khí trong ngọc, nhưng ruộng thuốc sẽ chết. Tiên duyên không đáng để đổi lấy miếng ăn của cả thôn.',
    'Ta chỉ tách dấu chỉ đường. Giữ yên lối vào miếu, rồi đem Linh thảo về làm dịch rửa những nét khắc đã rạn.'
   ],
   'v31.quest.00.18':[
    'Chốt Mộc Tâm đã giữ được phong ấn. Phần rễ cuối cùng của Sơn Trư cũng không còn kéo lệch dòng nước nữa.',
    'Trên ngọc hiện một vệt gió đen. Vào Hắc Phong Lâm hãy tìm Mộc Thanh Hà; trước khi đi, mang một tấm Da Lang để ta bọc lại ngọc giản.'
   ]
  }
 },
 {
  id:'v32.npc.01.01',realm:1,name:'Mộc Thanh Hà',role:'Người dẫn đường Hắc Phong',
  description:'Người hái thuốc nhớ đường rừng bằng mùi nhựa cây và các vết dao cũ trên thân tùng.',
  dialogue:[
   'Gió rừng hôm nay mang mùi độc nhện. Người hái thuốc chưa trở về đang ở phía sau hai ổ lưới trên lối mòn.',
   'Dẹp Chu Nhện Gai cho họ một lối ra. Nếu có Da Lang dư, ta sẽ mang đến thợ rèn để bọc cán dao cho chuyến hái thuốc sau.'
  ]
 },
 {
  id:'v32.npc.02.01',realm:2,name:'Tống Vân Kỳ',role:'Chấp sự thềm núi',
  description:'Người trông bậc đá vào Thanh Vân Sơn, giữ sổ đệ tử và chép lại các trang công pháp tản mát.',
  dialogue:[
   'Sách của tiền bối mất một trang, còn đoàn đệ tử mới bị Tùng Viên chặn dưới chân dốc. Cả hai việc đều cần người chịu dừng bước.',
   'Một Công Pháp Tàn Quyển đủ để ta đối chiếu. Dọn lối bậc đá rồi ta sẽ tự dẫn các đệ tử nhập môn lên núi.'
  ]
 },
 {
  id:'v32.npc.03.01',realm:3,name:'A Mộc',role:'Người chăm thú Vạn Thú Cốc',
  description:'Người thuần dưỡng thú non bằng tiếng sáo, phản đối cách dùng bẫy độc ép linh thú nhận chủ.',
  dialogue:[
   'Yêu đan không chỉ dùng để luyện thuốc. Những vết đục trong đan cho biết thú cốc đã nuốt phải thứ gì.',
   'Ngự Thú Khách giữ bẫy bằng một khúc tiêu độc. Khi hắn không còn chặn đường, ta sẽ mở các cửa lồng và dẫn thú non ra khỏi bãi lầy.'
  ]
 },
 {
  id:'v32.npc.04.01',realm:4,name:'Đỗ Xích Luyện',role:'Thợ giữ lò cổ',
  description:'Người thợ cuối cùng còn bảo dưỡng hệ thống dẫn nhiệt dưới các lò bỏ hoang của Xích Viêm Sơn Mạch.',
  dialogue:[
   'Lò cũ chưa chết; nó đang thất thoát lửa qua những đường nứt. Xích Sa sẽ bịt được khe rạn nếu có người mang về đủ một mẻ.',
   'Đàn Thằn Lằn Tàn Lửa lại tha than hồng đi khắp nền lò. Chặn chúng giúp ta, rồi ta sẽ dập hết các ổ lửa còn lại.'
  ]
 },
 {
  id:'v32.npc.05.01',realm:5,name:'Bạch Tố Y',role:'Ẩn sĩ hồ băng',
  description:'Người giữ lối đi quanh hồ, đo tuổi các tầng băng bằng những dấu chân bị vùi trong lòng cốc.',
  dialogue:[
   'Dấu chân ngươi tìm là của ta từ mùa tuyết trước. Chúng nhìn như mới vì lớp băng bên trên vừa trượt đi.',
   'Đừng bước theo vệt nứt giữa hồ. Nếu mang Băng Tằm Ti tới, ta sẽ vá màn giữ nhiệt để người lạc đường còn chỗ trú qua đêm.'
  ]
 },
 {
  id:'v32.npc.06.01',realm:6,name:'Lâm Chiêu Hồn',role:'Người thắp đèn dẫn hồn',
  description:'Người khắc lại tên trên các tấm bia mất chữ và giữ ngọn đèn cho những hồn phách không còn lối về.',
  dialogue:[
   'Quỷ Vụ Sa đè được chân đèn mà không tắt linh hỏa. Hai nắm cát là đủ để đèn đứng vững qua một đợt minh phong.',
   'Những tiếng chuông kia đang khóa hồn người vào bóng tối. Dẹp Dẫn Hồn Sứ rồi ta sẽ đưa họ trở lại đường đèn.'
  ]
 },
 {
  id:'v32.npc.07.01',realm:7,name:'Ninh Hải Đăng',role:'Hoa tiêu thuyền linh dược',
  description:'Người lái thuyền thuốc qua các luồng chảy đổi hướng, đánh dấu đá ngầm bằng ánh ngọc trai.',
  dialogue:[
   'Ánh Hải Hồn Châu nhìn xuyên được bọt sóng. Chỉ cần hai hạt đặt đúng chỗ, thuyền thuốc sẽ biết đâu là cửa luồng.',
   'Hải Tặc Truy Phong đang đợi ở eo nước. Giữ lối ấy thông giúp ta; trên thuyền là thuốc cho những đảo chưa có dược sư.'
  ]
 },
 {
  id:'v32.npc.08.01',realm:8,name:'Tần Cựu Ước',role:'Sứ giả chiến kỳ',
  description:'Người mang bản sao lời minh ước của các tông môn, tìm dấu tích những đội quân từng cùng giữ Phàm Giới.',
  dialogue:[
   'Phù hiệu trên Mảnh Cổ Giáp cho biết ai đã giữ vị trí cuối cùng. Ta muốn ghi tên họ vào bản minh ước mới.',
   'Tiếng trống cũ vẫn gọi quân không phân biệt khách lạ. Dập nhịp trống trên đường qua, ta sẽ mang thư tới nơi còn người nhận.'
  ]
 },
 {
  id:'v32.npc.09.01',realm:9,name:'Lạc Huyền Châu',role:'Người giữ dây vượt vực',
  description:'Người cứu hộ nối các đảo đá Thiên Uyên bằng dây neo, nhớ từng luồng gió thổi lên từ vực tối.',
  dialogue:[
   'Mốc neo mới cần Hắc Diệu Thạch. Đá khác sẽ nứt khi hai đảo trôi ngược chiều nhau.',
   'Có tu sĩ còn mắc ở đầu dây bên kia. Ngăn Đệ Tử Đoạn Không cắt dây, ta mới có thể kéo họ qua cơn gió vực.'
  ]
 },
 {
  id:'v32.npc.10.01',realm:10,name:'Chu Thiên Ấn',role:'Người giữ ấn cổ đài',
  description:'Người đọc phù văn dưới Phi Thăng Đài, gìn giữ thứ tự các nghi thức khép lại hành trình Phàm Giới.',
  dialogue:[
   'Một Tàn Phù Thiên Môn còn nét khắc sẽ giúp ta đối chiếu ấn cũ. Đừng lấy mảnh nào đang giữ kết giới trên đài.',
   'Vệ Binh Vân Ngọc chỉ mở lối cho người vượt được thử thách. Khi ngươi giữ được đường tới thềm trong, ta sẽ mang ấn đi cùng.'
  ]
 }
].map(npc=>({...REGIONS[npc.realm],...npc})));
