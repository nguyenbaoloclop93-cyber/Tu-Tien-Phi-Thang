import {esc} from './views.js';
import {itemText} from './item-label.js';
import {QLABEL} from '../game/trades/state.js';
import {catalog} from '../game/trades/catalog.js';

// The escrow is the historical input snapshot, including after a refund.
// Group equivalent rows for display without changing the saved batch.
export function tradeMaterialLots(job){
 const items=new Map();
 for(const [id,n,grade] of job.escrow){
  if(!items.has(id))items.set(id,new Map());
  const lots=items.get(id);lots.set(grade,(lots.get(grade)||0)+n);
 }
 if(!items.size)return '';
 const body=[...items].map(([id,lots])=>'<li data-material-id="'+esc(id)+'"><strong>'+itemText(catalog[id]?.name||id)+'</strong><ul>'+[...lots].map(([grade,n])=>'<li data-material-grade="'+(grade===null?'ungraded':grade)+'">'+esc(grade===null?'Chưa ghi phẩm':QLABEL[grade])+' ×'+n+'</li>').join('')+'</ul></li>').join('');
 return '<details class="artisan-materials" data-trade-materials="'+esc(job.id)+'"><summary>Nguyên liệu khi đặt mẻ</summary><ul>'+body+'</ul></details>';
}
