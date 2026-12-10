export const JOBS={
 alchemy:['Luyện Đan',1],smith:['Luyện Khí',5],formation:['Trận Pháp',9],talisman:['Phù Lục',5],
 garden:['Linh Thực',1],beast:['Ngự Thú',9],appraise:['Giám Bảo',9],divine:['Thiên Cơ',13]
};
export const RANKS=['Học Đồ','Sơ cấp','Trung cấp','Cao cấp','Đại Sư','Tông Sư','Đại Tông Sư'];
const thresholds=[0,40,160,500,1200,2800,6000];
export const rank=xp=>thresholds.filter(n=>xp>=n).length-1;
export const QLABEL=['Phế phẩm','Hạ phẩm','Trung phẩm','Thượng phẩm','Cực phẩm','Hoàn mỹ'];
export const COUNTERS=['gather','mine','craft','alchemy','smith','formation','talisman','garden','beast','appraise','divine','bond','spirit','trade','auction','order','professions','treasure'];
export const dict=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function requireGame(ok,message){if(!ok)throw Error(message)}
export const owns=(object,key)=>Object.hasOwn(object,key);
export function newTrades(){return {
 serial:0,revision:0,clock:0,primary:null,secondary:null,jobs:{},plans:{},learned:{},queue:[],counts:{},claimed:{},
 field:[null],mine:null,nodes:{},egg:null,pet:null,relic:null,spirit:null,sigils:{},array:null,charm:null,forecast:null,divineReady:0,sealed:null,
 furnace:'clayFurnace',fire:'hearthFire',furnaces:{clayFurnace:1},fires:{hearthFire:1},poison:0,boosts:{},merit:{},qualities:{},marks:{},favorite:{},
 market:{stock:{},auctions:[],orders:{},rep:0,income:'0',expense:'0',history:[]},
 auto:{enabled:false,actions:[],recipe:null,budget:0,reserve:0,target:1,spent:0},receipts:[]
}}
export function count(c,key,n=1){const a=c.trades.counts;a[key]=Math.min(1000000000,(a[key]||0)+n)}
export function profession(c,id){const j=c.trades.jobs[id];requireGame(j&&owns(JOBS,id),'Hãy học nghề trước.');return j}
export function learnJob(c,id){
 requireGame(owns(JOBS,id)&&c.stage>=JOBS[id][1],'Cảnh giới chưa mở nghề này.');
 requireGame(!c.trades.jobs[id],'Đã học nghề này.');
 c.trades.jobs[id]={xp:0,tool:1,done:0,failed:0};
 count(c,'professions');
}
export function awardXP(c,id,n){const j=profession(c,id);j.xp=Math.min(10000000,j.xp+n)}
export function spend(c,n){
 requireGame(integer(n)&&BigInt(c.stones)>=BigInt(n),'Không đủ linh thạch.');
 c.stones=String(BigInt(c.stones)-BigInt(n));
}
export function sample(seed){
 let v=2166136261;
 for(const ch of String(seed))v=Math.imul(v^ch.charCodeAt(0),16777619);
 v=Math.imul(v^(v>>>16),0x85ebca6b);return ((v^(v>>>13))>>>0)/4294967296;
}
export function unit(c,id,q=0){return Math.max(0,(c.inventory[id]||0)-Object.entries(c.trades.qualities[id]||{}).filter(([grade])=>Number(grade)<q).reduce((n,[,v])=>n+v,0)-(q>0?ungraded(c,id):0))}
function ungraded(c,id){return Math.max(0,(c.inventory[id]||0)-Object.values(c.trades.qualities[id]||{}).reduce((a,b)=>a+b,0))}
export function take(c,id,n,q=0){
 requireGame(integer(n,1,999999999)&&!c.journey.locked[id]&&unit(c,id,q)>=n,'Thiếu vật phẩm đúng phẩm chất hoặc vật phẩm đã khóa.');
 let left=q>0?n:Math.max(0,n-ungraded(c,id));const grades=c.trades.qualities[id]||{};
 for(let k=q;k<=5&&left;k++){const used=Math.min(left,grades[k]||0);if(used){grades[k]-=used;left-=used;if(!grades[k])delete grades[k]}}
 c.inventory[id]-=n;trimMarks(c,id);
}
export function give(c,id,n,q=null,mark=null){
 requireGame(integer(n,1,999999999)&&integer((c.inventory[id]||0)+n,0,999999999),'Ngăn vật phẩm đã đầy.');
 c.inventory[id]=(c.inventory[id]||0)+n;
 c.journey.received[id]={at:c.lastAt,source:'Bách Nghệ / Thương hội'};
 if(q!==null){const grades=c.trades.qualities[id]??={};grades[q]=(grades[q]||0)+n;
  if(mark!==null){const gradesMarked=c.trades.marks[id]??={},marks=gradesMarked[q]??={};marks[mark]=(marks[mark]||0)+n}
 }
}
export function credit(c,n){requireGame(integer(n),'Giá trị không hợp lệ.');c.stones=String(BigInt(c.stones)+BigInt(n))}
export function record(c,type,detail,n=0){
 const m=c.trades.market;
 if(n>0)m.income=String(BigInt(m.income)+BigInt(n));else if(n<0)m.expense=String(BigInt(m.expense)-BigInt(n));
 m.history.unshift({at:c.lastAt,type,detail,amount:n});m.history.length=Math.min(64,m.history.length);
}

export function nextMark(c,id,grade){
 const marks=c.trades.marks[id]?.[grade]||{};
 const qty=Object.values(marks).reduce((a,b)=>a+b,0);
 if(!qty||qty<(c.trades.qualities[id]?.[grade]||0)||ungraded(c,id)>0)return null;
 return Math.min(...Object.keys(marks).map(Number));
}
export function trimMarks(c,id){
 const groups=c.trades.marks[id];if(!groups)return;
 for(const [q,marks] of Object.entries(groups)){
  let excess=Object.values(marks).reduce((a,b)=>a+b,0)-(c.trades.qualities[id]?.[q]||0);
  for(let k=0;k<=9&&excess>0;k++){const n=Math.min(marks[k]||0,excess);if(n){marks[k]-=n;excess-=n;if(!marks[k])delete marks[k]}}
  if(!Object.keys(marks).length)delete groups[q];
 }
 if(!Object.keys(groups).length)delete c.trades.marks[id];
}
