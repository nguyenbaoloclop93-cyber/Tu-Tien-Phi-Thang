import {masterBonus} from './stat-runtime.js';
// A profession receives its own tool ledger plus character-wide expertise once.
export function professionBonus(c,id,job,cap=.3){return Math.min(cap,Math.max(0,masterBonus(c,id)+(job?masterBonus(c,id,'profession/'+job):0)));}
export function upgradeDiscount(c){return professionBonus(c,'upgrade_cost','smith');}
export const professionSuccess={alchemy:'pill_success',smith:'forge_success',talisman:'talisman_success',beast:'puppet_success'};
export const professionQuality={alchemy:'pill_quality',smith:'forge_quality',talisman:'talisman_quality',beast:'puppet_quality'};
