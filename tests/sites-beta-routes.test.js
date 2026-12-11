import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {bagDefaults} from '../dist/game/bag.js';
import {tradeScreen} from '../dist/ui/trade-views.js';
import {newDaoScreen} from '../dist/ui/dao-actions.js';
import {navs,content} from '../dist/ui/views.js';
import {OPT_PAGES,optimizationPage} from '../dist/ui/optimization-views.js';

const make=()=>createCharacter({name:'Kiểm tra điều hướng',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'site-beta-routes'},1740000000000);
const context=()=>({dao:newDaoScreen(),trade:tradeScreen(),...bagDefaults,selected:new Set(),speed:1,paused:false,storeCat:'pill',enemy:null,light:false,motion:false,filter:'all',sysTab:'tower',compTab:'pets',forgeTab:'enhance',forgeGear:'',codexTab:'codex',codexCat:'enemies',codexQuery:'',sessionLogs:[],offline:'QA',install:null,performance:'balanced',journalPeriod:'daily',journalPage:1,logPage:1,readonly:false,writerStatus:null,slotInspection:null});

test('all original and Beta routes render for a fresh character and a guest',()=>{
  for(const c of [null,make()])for(const [page,[name]] of Object.entries(navs)){
    const html=content(page,c,context());
    assert(html.includes('<h1>'+name+'</h1>'),page+' heading missing');
    assert(!html.includes('[object Object]'),page+' leaks an object');
    assert(!html.includes('NaN'),page+' contains an invalid number');
  }
});

test('new panels link only to real Site routes while old feature routes remain registered',()=>{
  for(const page of ['forge','companions','systems','codex','dao','professions','market'])assert(Object.hasOwn(navs,page));
  const c=make(),ctx=context();
  for(const page of OPT_PAGES){
    const html=optimizationPage(page,c,ctx);
    for(const match of html.matchAll(/data-nav="([^"]+)"/g))assert(Object.hasOwn(navs,match[1]),page+' links to '+match[1]);
  }
});

test('writer loss is visible on every character route, with a real takeover action',()=>{
  const c=make(),ctx={...context(),readonly:true,writerStatus:{mine:false,active:true}};
  for(const page of Object.keys(navs)){
    const html=content(page,c,ctx);
    assert(html.includes('Thẻ này đang ở chế độ chỉ xem'),page+' lacks writer status');
    assert(html.includes('data-act="storageTakeover"'),page+' lacks a takeover action');
  }
});
