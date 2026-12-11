import {esc} from './views.js';
import {itemText} from './item-label.js';
import {QLABEL} from '../game/trades/state.js';
import {catalog} from '../game/trades/catalog.js';

// Descriptive statistics for the committed escrow only. Null is an unknown
// grade, while grade 0 is a recorded waste-grade material. This is not an
// output-quality prediction and is never passed to the production owner.
export function materialGradeSummary(escrow){
 let known=0,total=0,weighted=0;
 for(const [,n,grade] of escrow){
  total+=n;
  if(Number.isInteger(grade)&&grade>=0&&grade<QLABEL.length){known+=n;weighted+=n*grade;}
 }
 return {known,total,unknown:total-known,meanBps:known?Math.floor(weighted*10000/known):null};
}

// The escrow is the historical input snapshot, including after a refund.
// Group equivalent rows for display without changing the saved batch.
export function tradeMaterialLots(job){
 const items=new Map();
 for(const [id,n,grade] of job.escrow){
  if(!items.has(id))items.set(id,new Map());
  const lots=items.get(id);lots.set(grade,(lots.get(grade)||0)+n);
 }
 if(!items.size)return '';
 const summary=materialGradeSummary(job.escrow),mean=summary.meanBps===null?null:(summary.meanBps/10000).toLocaleString('vi-VN',{maximumFractionDigits:2});
 const statistic='<p class="muted" data-material-summary data-material-known="'+summary.known+'" data-material-total="'+summary.total+'"'+(summary.meanBps===null?'':' data-material-mean-bps="'+summary.meanBps+'"')+'>'+(mean===null?'Chưa có phẩm nguyên liệu được ghi.':'Phẩm trung bình đã ghi: '+mean+' / 5.')+' '+summary.known+' / '+summary.total+' nguyên liệu có ghi phẩm'+(summary.unknown?' · '+summary.unknown+' chưa ghi phẩm':'')+'.</p>';
 const body=[...items].map(([id,lots])=>'<li data-material-id="'+esc(id)+'"><strong>'+itemText(catalog[id]?.name||id)+'</strong><ul>'+[...lots].map(([grade,n])=>'<li data-material-grade="'+(grade===null?'ungraded':grade)+'">'+esc(grade===null?'Chưa ghi phẩm':QLABEL[grade])+' ×'+n+'</li>').join('')+'</ul></li>').join('');
 return '<details class="artisan-materials" data-trade-materials="'+esc(job.id)+'"><summary>Nguyên liệu khi đặt mẻ</summary>'+statistic+'<ul>'+body+'</ul></details>';
}
