import {validMasterTraits} from './site-master/trait-sources.js';
import {validMasterSkills} from './site-master/skill-state.js';
import {validAscentExtension} from './ascension-trials.js';
import {validBreakthroughReceipts} from './breakthrough-receipts.js';
import {validHeartExtensions} from './heart-trials.js';
import {PATHS,ELEMENTS,CONDITIONS,DAO_SLOTS,FOUNDATION_MODES,AUTO,DAO_MILESTONES,LIMITS} from './dao-config.js';
import {SCROLLS} from './scrolls.js';
import {ARTS} from './arts.js';
import {PHYSIQUES,GIFTS,NODES,MERIDIANS,INHERITANCES} from './traits.js';
import {SLOTS} from './items.js';
import {STRATEGIES,skillList} from './adventure.js';
import {slotFits,bookForArt} from './dao-rules.js';
const dict=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const key=(m,k)=>typeof k==='string'&&Object.hasOwn(m,k);
const int=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
const finite=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
const bool=v=>typeof v==='boolean';
const map=(v,fn,max=256)=>dict(v)&&Object.keys(v).length<=max&&Object.entries(v).every(([k,x])=>fn(k,x));
const list=(a,fn,n)=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length&&a.every(fn);
const idOrNull=(m,k)=>k===null||key(m,k);
const hasLearned=(d,id)=>d.library[id]?.learned===true&&key(SCROLLS,id);
const known=(d,id)=>key(ELEMENTS,id)||key(PATHS,id)||hasLearned(d,id)||(key(ARTS,id)&&hasLearned(d,bookForArt[id]));
function loadout(d,x){
 return map(x.slots,(k,v)=>key(DAO_SLOTS,k)&&hasLearned(d,v)&&slotFits(k,SCROLLS[v]),10)&&new Set(Object.values(x.slots)).size===Object.keys(x.slots).length&&
 list(x.arts,id=>key(ARTS,id)&&hasLearned(d,bookForArt[id]),3)&&map(x.rules,(k,v)=>key(ARTS,k)&&key(CONDITIONS,v),60)&&(x.focus===null||hasLearned(d,x.focus));
}
function validBuild(c,b){
 if(!dict(b)||(b.autoArts!==undefined&&!bool(b.autoArts))||typeof b.id!=='string'||!/^build[1-9]\d{0,12}$/.test(b.id)||Number(b.id.slice(5))>c.dao.buildSerial||typeof b.name!=='string'||!b.name.trim()||b.name.length>32||!loadout(c.dao,b)||!key(STRATEGIES,b.tactic))return false;
 const s=b.strategy;
 return map(b.gear,(k,v)=>key(SLOTS,k)&&typeof v==='string'&&/^g[1-9]\d{0,14}$/.test(v),Object.keys(SLOTS).length)&&dict(s)&&['hp','mp','retreat','guard'].every(k=>int(s[k],0,100))&&int(s.maxPills,0,20)&&list(s.priority,k=>skillList(c).includes(k),4)&&s.priority.length===4;
}
export function validDao(c){
 const d=c.dao;if(!dict(d)||!validBreakthroughReceipts(d.breakthroughs)||!validMasterSkills(c)||!validMasterTraits(c)||!validHeartExtensions(d)||!validAscentExtension(d)||!idOrNull(PATHS,d.primary)||!idOrNull(PATHS,d.secondary)||(d.secondary!==null&&(!d.primary||d.secondary===d.primary)))return false;
 if(!map(d.library,(k,b)=>key(SCROLLS,k)&&dict(b)&&int(b.copies,0,999999)&&bool(b.learned)&&int(b.level,b.learned?1:0,b.learned?LIMITS.maxLevel:0)&&int(b.xp,0,LIMITS.masteryCap)&&bool(b.favorite)&&bool(b.locked),100)||!loadout(d,d)||!map(d.artLevels,(k,v)=>key(ARTS,k)&&hasLearned(d,bookForArt[k])&&int(v,1,6),60))return false;
 if(!list(d.roots,k=>key(ELEMENTS,k),5)||!d.roots.includes(c.root)||!int(d.awake,0,10)||!int(d.purity,0,100)||!key(PHYSIQUES,d.physique)||!int(d.evolutions)||!map(d.gifts,(k,v)=>key(GIFTS,k)&&int(v,1,GIFTS[k].max))||!map(d.nodes,(k,v)=>key(NODES,k)&&int(v,1,NODES[k].max))||!map(d.channels,(k,v)=>key(MERIDIANS,k)&&int(v,1,MERIDIANS[k].max)))return false;
 if(!int(d.foundation,0,5)||!key(FOUNDATION_MODES,d.foundationMode)||!int(d.realmCredit,0,10)||!map(d.paths,(k,v)=>key(PATHS,k)&&int(v,1)))return false;
 if(!['mind','resolve','wisdom','demons'].every(k=>int(d[k],0,100))||!['points','insight','merit','karma','practiceTotal','buildSerial'].every(k=>int(d[k]))||!int(d.inspiration,0,180000)||!int(d.autoCarry,0,59999))return false;
 if(d.study!==null&&(!dict(d.study)||!['calm','study'].includes(d.study.type)||!int(d.study.left,1,LIMITS.studyMs)||(d.study.type==='study'?!known(d,d.study.target):d.study.target!=='calm')))return false;
 if(d.taskTarget!==null&&!known(d,d.taskTarget))return false;
 if(!map(d.auto,(k,v)=>key(AUTO,k)&&bool(v))||!Object.keys(AUTO).every(k=>bool(d.auto[k]))||!['reserve','spent','budget','uses','limit'].every(k=>int(d[k],0,1000000))||!int(d.limit,0,200))return false;
 if(d.questScribe!==undefined&&!bool(d.questScribe)||d.perfectStage!==undefined&&!int(d.perfectStage,0,40)||d.elementStudy!==undefined&&!map(d.elementStudy,(k,v)=>key(ELEMENTS,k)&&int(v,0,100),15)||d.channelTarget!==undefined&&!idOrNull(MERIDIANS,d.channelTarget)||d.awakenedBodies!==undefined&&!map(d.awakenedBodies,(k,v)=>key(PHYSIQUES,k)&&v===true,18))return false;
 if(d.autoRules!==undefined&&!map(d.autoRules,(k,r)=>['upgrade','channel','base','calm','study'].includes(k)&&dict(r)&&int(r.max,0,200)&&int(r.count,0,r.max)&&int(r.budget,0,1000000)&&int(r.spent,0,r.budget)&&int(r.reserve,0,1000000)&&int(r.keepItems,0,1000000),5))return false;
 if(d.advanced!==undefined&&!map(d.advanced,(k,v)=>({cost:finite(v,.5,2),insight:finite(v,.5,2),chance:finite(v,-20,20),demon:finite(v,.5,2)})[k]===true,4))return false;
 if(!map(d.legacies,(k,v)=>key(INHERITANCES,k)&&v===true)||!map(d.fused,(k,v)=>key(PATHS,k)&&v===true)||!list(d.claimed,k=>DAO_MILESTONES.some(row=>row[0]===k),16)||!map(d.preparation,(k,v)=>['body','root','marrow','insight','channel','base'].includes(k)&&v===true))return false;
 return Array.isArray(d.builds)&&d.builds.length<=LIMITS.maxBuilds&&d.builds.every(b=>validBuild(c,b))&&new Set(d.builds.map(b=>b.id)).size===d.builds.length&&list(d.receipts,x=>typeof x==='string'&&x.length<=80,40);
}
export function validDaoFight(b){
 const d=b.daoCombat;if(d===undefined)return true;
 if(!dict(d)||!idOrNull(PATHS,d.path)||!bool(d.enabled)||!bool(d.hit)||!int(d.hitCount,0,1000)||!finite(d.pillPower,0,.6)||!Array.isArray(d.skills)||d.skills.length>3)return false;
 return new Set(d.skills.map(s=>s?.id)).size===d.skills.length&&d.skills.every(s=>dict(s)&&key(ARTS,s.id)&&key(CONDITIONS,s.condition)&&key(ELEMENTS,s.element)&&int(s.mp,1,60)&&int(s.cd,500,40000)&&finite(s.mul,0,5)&&finite(s.duration,1,1.5)&&s.fx===ARTS[s.id].fx&&s.self===ARTS[s.id].self&&s.kind===ARTS[s.id].kind&&s.passive===ARTS[s.id].passive&&s.name===ARTS[s.id].name&&typeof s.source==='string'&&s.source.length<120);
}
