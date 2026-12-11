import {masterCultivationRate,cultivationCriticalInfo} from './engine.js';
import {cultivationPillFrame} from './cultivation-pills.js';

// A read-only quote at the saved instant. The engine owns the rounded base
// rate; the pill owner supplies its active frame. No seeded roll is sampled.
export function cultivationQuote(c){
 const baseRateMilli=masterCultivationRate(c,false),baseCritical=cultivationCriticalInfo(c);
 const frame=cultivationPillFrame(c,1,baseCritical.chance*100,(100+baseCritical.bonus)*100);
 const rateNumerator=baseRateMilli*BigInt(10000+frame.rateBps);
 // The existing expectation is 1 + chance * bonus. Bps arithmetic also keeps
 // fractional pill chances exact, before the existing per-period rounding.
 const yieldNumerator=100000000n+BigInt(frame.critChanceBps)*BigInt(frame.critMultBps-10000);
 const expectedNumerator=rateNumerator*yieldNumerator;
 return {
  baseRateMilli:String(baseRateMilli),rateNumerator:String(rateNumerator),rateDenominator:'10000',
  expectedNumerator:String(expectedNumerator),expectedDenominator:'1000000000000',
  // These bounded display rates originate in Number-valued character stats.
  // Qi balances, deficits, projected income and ETA never pass through Number.
  baseRate:Number(baseRateMilli)/1000,rate:Number(rateNumerator)/10000000,expectedRate:Number(expectedNumerator)/1000000000000000,
  rateBps:frame.rateBps,baseCritical,critical:{...baseCritical,chance:frame.critChanceBps/100,bonus:frame.critMultBps/100-100},
  pillBoundaryMs:Number.isFinite(frame.nextBoundaryMs)?frame.nextBoundaryMs:null,
  basis:'current_effects',isExpectation:true
 };
}

export function expectedCultivationQi(quote,ms,{round=false}={}){
 if(!Number.isSafeInteger(ms)||ms<0)throw Error('Thời lượng dự báo không hợp lệ.');
 const denominator=BigInt(quote.expectedDenominator)*1000n,raw=BigInt(quote.expectedNumerator)*BigInt(ms);
 return (raw+(round?denominator/2n:0n))/denominator;
}

export function cultivationEtaSeconds(deficit,perSecond,paused=false){
 const missing=BigInt(deficit),rate=BigInt(perSecond);
 if(missing<=0n)return 0n;
 return !paused&&rate>0n?(missing+rate-1n)/rate:null;
}
