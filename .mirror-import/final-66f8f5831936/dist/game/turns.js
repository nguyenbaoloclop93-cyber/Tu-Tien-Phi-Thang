import {REALMS,STAGES} from './data.js';
export const playbackRates=[1,2,3,4,5,10];
export function playbackRate(c,requested){const n=Number(requested),i=playbackRates.indexOf(n);return i>=0&&i<=(STAGES[c?.stage]?.realm??0)?n:1}
export function playbackOptions(c,current){return playbackRates.map((n,i)=>'<option value="'+n+'" '+(n===playbackRate(c,current)?'selected ':'')+(playbackRate(c,n)!==n?'disabled':'')+'>×'+n+(playbackRate(c,n)!==n?' · '+REALMS[i]:'')+'</option>').join('')}
export function actionDelay(speed){return Math.max(320,Math.round(14500/(speed+3)))}
export function turnState(b){return {round:b.squad?1+b.turns:1+Math.floor((b.actionCount||0)/2),actions:b.actionCount||0,next:b.nextP<=b.nextE?'Nhân vật':'Đối thủ',cooldowns:Object.entries(b.p.cd).filter(([,t])=>t>b.elapsed).map(([id,t])=>[id,Math.ceil((t-b.elapsed)/1000)])}}
