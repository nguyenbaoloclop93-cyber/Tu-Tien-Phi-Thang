import {AUTO} from './dao-config.js';
export const realmOf=stage=>stage===0?0:Math.floor((stage-1)/4)+1;
export function newDao(c){
  const realm=realmOf(c.stage);
  return {
    primary:null, secondary:null, paths:{}, library:{sword1:{copies:1,learned:false,level:0,xp:0,favorite:false,locked:false}}, slots:{}, arts:[], rules:{}, artLevels:{}, focus:null,
    roots:[c.root], purity:0, awake:0, physique:c.body, evolutions:0, gifts:{}, nodes:{}, points:realm*3, realmCredit:realm,
    channels:{}, foundation:1, foundationMode:'quick', mind:0, resolve:0, wisdom:0, demons:0, karma:0, merit:0, insight:0,
    study:null, taskTarget:null, practiceCarry:0, autoCarry:0, inspiration:0, preparation:{}, legacies:{}, fused:{}, claimed:[],
    auto:Object.fromEntries(Object.keys(AUTO).map(k=>[k,false])), reserve:20, budget:100, spent:0, limit:3, uses:0,
    builds:['Tu luyện','Săn quái','Khiêu chiến Boss','Phòng thủ','Tùy chỉnh'].map((name,i)=>({id:'build'+(i+1),name,slots:{},arts:[],rules:{},gear:structuredClone(c.journey.equipped),focus:null,tactic:['balanced','attack','custom','defense',c.journey.tactic][i],strategy:{...structuredClone(c.journey.strategy),...(i===2?{hp:60,guard:65}:i===3?{hp:65,retreat:15}:{})}})), buildSerial:5, practiceTotal:0, seen:{}, receipts:[]
  };
}
export function realmCredit(c){
 const d=c.dao, next=realmOf(c.stage);
 if(next>d.realmCredit){d.points+=(next-d.realmCredit)*3;d.realmCredit=next}
}
export function manualRank(book){
 if(!book?.learned)return 0;
 const bounds=[0,35,110,240,520,950];
 return bounds.filter(v=>book.xp>=v).length;
}
