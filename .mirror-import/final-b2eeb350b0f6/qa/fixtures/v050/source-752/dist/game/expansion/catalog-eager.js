// EXP-002 R2: immutable, shared contracts. IDs are durable save identifiers.
export const ELEMENTS=['kim','moc','thuy','hoa','tho'];
export const ELEMENT_NAMES={kim:'Kim',moc:'Mộc',thuy:'Thủy',hoa:'Hỏa',tho:'Thổ'};
export const EXTRA_SLOTS={shoulder:'Hộ kiên',wrist:'Hộ uyển',gloves:'Găng tay',belt:'Đai lưng',legs:'Hộ thối',cloak:'Áo choàng',mirror:'Hộ tâm kính',token:'Lệnh bài',gourd:'Bảo hồ lô',orb:'Linh châu',tassel:'Kiếm tuệ'};
export const LEGACY_SLOTS=['weapon','relic','head','armor','boots','neck','ring','jade','charm'];
export const SLOT_ORDER=[...LEGACY_SLOTS,...Object.keys(EXTRA_SLOTS)];
export const SLOT_COUNTS=[9,11,13,15,17,18,20,20];
export const ENHANCE_CAPS=[10,15,20,25,30,35,40,50];
export const REFINE_CAPS=[0,5,8,10,15,18,20,25];
export const realmOf=c=>c.stage?Math.floor((c.stage-1)/4)+1:0;
export const progressionGroup=c=>Math.min(7,Math.max(0,realmOf(c)-1));
export const gearLimits=c=>({slots:SLOT_COUNTS[progressionGroup(c)],enhance:ENHANCE_CAPS[progressionGroup(c)],refine:REFINE_CAPS[progressionGroup(c)],sockets:Math.min(5,1+Math.floor((progressionGroup(c)+1)/2))});
export const slotOpen=(c,slot)=>SLOT_ORDER.indexOf(slot)>=0&&SLOT_ORDER.indexOf(slot)<gearLimits(c).slots;
export const SETS={thanhvan:{name:'Thanh Vân',element:'moc',stat:'hp'},xichviem:{name:'Xích Viêm',element:'hoa',stat:'atk'},hantrieu:{name:'Hàn Triều',element:'thuy',stat:'mana'},kimlang:{name:'Kim Lăng',element:'kim',stat:'atk'},huyennham:{name:'Huyền Nham',element:'tho',stat:'def'}};
export const GEM_TYPES={ruby:{name:'Xích Ngọc',stat:'atk',base:1,element:'hoa'},jade:{name:'Sinh Ngọc',stat:'hp',base:5,element:'moc'},sapphire:{name:'Linh Ngọc',stat:'mana',base:3,element:'thuy'},topaz:{name:'Hộ Ngọc',stat:'def',base:1,element:'tho'},diamond:{name:'Tinh Ngọc',stat:'crit',base:.0015,element:'kim'}};
export const ARTIFACT_ROLES={bound:'Bản mệnh',combat:'Chiến đấu',cultivation:'Tu luyện',exploration:'Thám hiểm'};
export const COUNTERS=['enhance','refine','reroll','socket','fusion','artifact','formation','beast','puppet','research','synergy','quest','gather','craft','battle','cultivate','breakthrough','explore','trade'];
export const GEAR_RESONANCE={enhance:[100,200,400,600,800,1000],refine:[50,100,200,300,400,500],gems:[100,250,500,750,1000],quality:[5,10,15,20],set:[2,4,6,8]};
