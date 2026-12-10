// Canonical construction; kept byte-for-byte inside this deferred function.
export function buildSupplies(){
// Four consumable workshop supplies and each region's characteristic ingredient.
const SUPPLIES=[
 {id:'seed04',name:'Hạt Dẫn Sinh',stage:1,element:'moc',price:12,use:'Gieo kèm giống linh dược để rút ngắn một phần ba thời gian trưởng thành.'},
 {id:'feed04',name:'Thú Nguyên Đan',stage:9,element:'tho',price:18,use:'Cho linh thú ăn để tăng thân mật và kinh nghiệm gấp đôi thức ăn thường.'},
 {id:'lens04',name:'Minh Văn Tán',stage:9,element:'kim',price:23,use:'Dùng khi giám bảo để tăng một bậc phẩm chất hiện vật, tối đa hoàn mỹ.'},
 {id:'ink04',name:'Tinh Đẩu Mặc',stage:13,element:'thuy',price:29,use:'Tiêu một thỏi khi suy diễn để tăng độ chính xác của quẻ.'}
];
const WILD=[
 ['trucThanhVan','Trúc Thanh Vân','village',0,'moc','linh mộc'],['suoiHacLam','Linh Tuyền Rừng Tùng','forest',1,'thuy','linh tuyền'],
 ['trucNgoc','Ngọc Tiết Trúc','mountain',5,'moc','linh mộc'],['cotThu','Huyết Cốt Thú Cốc','valley',9,'tho','di cốt linh thú'],
 ['hoaTuyen','Cam Lộ Nham Tâm','ember',13,'hoa','linh tuyền'],['bangChi','Băng Văn Cổ Chi','glacier',17,'thuy','linh mộc'],
 ['coVan','Cổ Phiến Khắc Vân','shadow',21,'kim','cổ vật'],['haiNgoc','Hải Nguyệt Linh Dịch','sea',25,'thuy','linh tuyền'],
 ['huyetCanh','Huyết Vũ Tàn Linh','battlefield',29,'hoa','di cốt linh thú'],['loiMoc','Lôi Kích Mộc','abyss',33,'moc','linh mộc'],
 ['daiVan','Mảnh Ấn Phi Thăng','altar',37,'kim','cổ vật']
].map(([id,name,region,stage,element,kind])=>({id:'wild04_'+id,name,region,stage,element,kind,price:8+stage*2,use:'Nguyên liệu '+kind+' dùng luyện vật tư nghề hoặc tạo ấn chuyên môn.'}));

return {SUPPLIES,WILD};
}
