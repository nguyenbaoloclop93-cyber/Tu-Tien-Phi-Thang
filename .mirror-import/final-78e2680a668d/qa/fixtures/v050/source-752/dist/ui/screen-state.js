import {REFINED,HERBS,PETS} from '../game/trades/materials.js';

// Lightweight per-character defaults must not import screen templates.
export const newDaoScreen=()=>({tab:'library',filters:{},page:0});
export const tradeScreen=()=>({tab:'gather',market:'trade',job:'alchemy',guild:'thanhVan',recipe:null,item:null,gear:null,other:null,gem:REFINED[0].id,seed:HERBS[0].id,pet:PETS[0].id,clue:'resource',sell:null,qty:1,price:12,mode:'auto',order:null,autoDraft:null});
