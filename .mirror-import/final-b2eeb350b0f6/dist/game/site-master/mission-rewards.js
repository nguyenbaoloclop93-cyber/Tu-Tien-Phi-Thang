import {masterBonus} from './stat-runtime.js';
// Bonuses apply once at the canonical claim, after eligibility and before its
// durable receipt. Integer basis points preserve benefit rounding across loads.
export function missionReward(c,base){
 if(!Number.isSafeInteger(base)||base<0)throw Error('Phần thưởng nhiệm vụ không hợp lệ.');
 const bps=Math.floor(Math.min(.3,masterBonus(c,'mission'))*10000);
 return Number(BigInt(base)*BigInt(10000+bps)/10000n);
}
