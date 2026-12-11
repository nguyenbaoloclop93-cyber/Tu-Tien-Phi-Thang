import {RULES} from './data.js';
import {gainQi,MAX_QI} from './qi-ledger.js';
export const BALANCE = {timeout:90000, gearLimit:120, delay:2200, bossCooldown:15*60000, maxHunts:10000, lowHP:.25, upgradeRates:[1,.85,.65,.45,.25], qualityScale:[1,1.16,1.37,1.67,2,2.4,2.8,3.2,3.7,4.2], pulse:1000};
export const STRATEGIES={attack:'Công kích',balanced:'Cân bằng',defense:'Phòng thủ',custom:'Tùy chỉnh'};
export const EFFECTS={burn:'Thiêu đốt',poison:'Trúng độc',freeze:'Đóng băng',stun:'Choáng',weak:'Suy yếu',break:'Phá giáp',regen:'Hồi phục',shield:'Hộ thuẫn',power:'Cường công',guard:'Hộ thể'};
export const SKILLS={
 slash:{name:'Trảm Phong',mp:4,cd:3200,mul:1.45},ember:{name:'Hỏa Tức',mp:6,cd:5200,mul:1.15,fx:'burn'},venom:{name:'Độc Vân',mp:5,cd:4800,mul:.95,fx:'poison'},
 frost:{name:'Băng Phược',mp:6,cd:6500,mul:.9,fx:'freeze'},stun:{name:'Chấn Hồn',mp:7,cd:7200,mul:1,fx:'stun'},
 weaken:{name:'Tán Khí',mp:4,cd:5200,mul:1,fx:'weak'},sunder:{name:'Phá Giáp',mp:5,cd:5300,mul:1.08,fx:'break'},
 mend:{name:'Xuân Hồi',mp:6,cd:6500,mul:0,fx:'regen',self:true},shield:{name:'Hộ Tâm',mp:5,cd:6000,mul:0,fx:'shield',self:true},
 focus:{name:'Tụ Lực',mp:5,cd:5500,mul:0,fx:'power',self:true},fortify:{name:'Thiết Bích',mp:5,cd:5600,mul:0,fx:'guard',self:true}};
export const elementalSkill={kim:'sunder',moc:'venom',thuy:'frost',hoa:'ember',tho:'stun'};
export const skillList=c=>['slash',elementalSkill[c.root],'shield','mend'];
export const CAT={gem:'Linh ngọc',craftedPill:'Đan chế tạo',treasure:'Kỳ vật',array:'Trận đồ',talisman:'Phù lục',all:'Tất cả',gear:'Trang bị',relic:'Pháp bảo',pill:'Đan dược',herb:'Linh dược',core:'Yêu đan',ore:'Khoáng thạch',material:'Nguyên liệu',quest:'Vật phẩm nhiệm vụ',special:'Vật phẩm đặc biệt'};
export const STAT_NAMES={atk:'Công kích',def:'Phòng ngự',hp:'Sinh mệnh',mana:'Linh lực',speed:'Tốc độ',crit:'Bạo kích',pierce:'Xuyên giáp',rate:'Tu luyện',accuracy:'Chính xác',dodge:'Né tránh',resist:'Kháng sát thương',leech:'Hút máu',regen:'Hồi phục',statusResist:'Kháng hiệu ứng',elemental:'Sát thương nguyên tố',critDamage:'Sát thương bạo kích'};
export function rng(state){state.rng=(Math.imul(1664525,state.rng)+1013904223)>>>0;return state.rng/4294967296}
export function log(c,type,text,at=Date.now()){c.logs.unshift({at,type,text});if(c.logs.length>RULES.maxLogs)c.logs.length=RULES.maxLogs}
export const clip=(n,l,h)=>Math.max(l,Math.min(n,h));
export function addQi(c,n,cap=MAX_QI){const before=BigInt(c.qi);const available=BigInt(cap)-before;return gainQi(c,available>0n && BigInt(n)>available ? available : n)}
export function session(){return {elapsed:0,battles:0,wins:0,losses:0,retreats:0,streak:0,stones:'0',qi:'0',drops:0,pills:0,spent:'0',reason:''}}
export function newJourney(c){
 return {area:'village',gear:[],equipped:{},serial:0,locked:{},received:{},visits:{village:0},bosses:{},hidden:{},claimed:[],bestRarity:-1,bestPlus:0,latestRare:'',earned:'0',rewardQi:'0',fights:(c.wins||0)+(c.battle?1:0),
  lastFight:null,mp:Math.round(35*Math.pow(1.12,c.stage)),mpCarry:0,pillReady:{},buffs:{},tactic:'balanced',strategy:{priority:skillList(c),hp:42,mp:22,retreat:0,maxPills:2,guard:55},
  farm:{active:false,wait:0,max:10,losses:2,rest:true,needPills:false,salvage:-1,sell:-1,session:session()}};
}
export const achievements=[
 ['first','Trận chiến đầu tiên','fights',1,6],['hunt10','Thợ săn tập sự','wins',10,18],['hunt100','Bách chiến','wins',100,80],['hunt1000','Thiên chiến','wins',1000,350],
 ['firstBoss','Chinh phục thủ lĩnh','bosses',1,40],['rare','Bảo vật đầu tiên','quality',2,25],['legend','Truyền thuyết hiện thế','quality',4,120],['plus5','Lửa lò sơ thành','plus',5,30],
 ['plus10','Bách luyện tinh kim','plus',10,100],['plus15','Khí thành đại đạo','plus',15,300],['explore','Vạn lý Phàm Giới','areas',11,220]
].map(([id,name,key,goal,reward])=>({id,name,key,goal,reward}));
export function achievedValue(c,key){const j=c.journey;return {fights:j.fights,wins:c.wins,bosses:Object.keys(j.bosses).length,quality:j.bestRarity,plus:j.bestPlus,areas:Object.keys(j.visits).length}[key]}
export function claim(c,id,t){const a=achievements.find(x=>x.id===id);if(!a||achievedValue(c,a.key)<a.goal||c.journey.claimed.includes(id))throw Error('Thành tựu chưa thể nhận thưởng.');c.journey.claimed.push(id);c.stones=String(BigInt(c.stones)+BigInt(a.reward));log(c,'system','Nhận thành tựu '+a.name+' · +'+a.reward+' linh thạch.',t)}

