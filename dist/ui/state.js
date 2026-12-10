import {REFINED,HERBS,PETS,ARRAY_IDS,materialsMaterialized} from '../game/trades/materials-store.js';
const firstId=(name,rows)=>materialsMaterialized()?rows[0].id:ARRAY_IDS[name][0];

export const newDaoScreen=()=>({tab:'library',filters:{},page:0});

export const tradeScreen=()=>({tab:'gather',market:'trade',job:'alchemy',guild:'thanhVan',recipe:null,item:null,gear:null,other:null,gem:firstId('REFINED',REFINED),seed:firstId('HERBS',HERBS),pet:PETS[0].id,clue:'resource',sell:null,qty:1,price:12,mode:'auto',order:null,autoDraft:null});
