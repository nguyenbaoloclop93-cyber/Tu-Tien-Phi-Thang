import {SAVE_VERSION} from '../dist/game/data.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readSave} from '../dist/game/storage.js';
import {createCharacter,advanceInfo} from '../dist/game/engine.js';
import {content,preparePage} from '../dist/ui/views.js';
import {daoView} from '../dist/ui/dao-views.js';
import {chooseHeartPath,startInnerTrial} from '../dist/game/heart-trials.js';
import {startAscent} from '../dist/game/ascension-trials.js';
import {STAGES} from '../dist/game/data.js';
const make=()=>createCharacter({name:'Cửu Thiên',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'v3-ui',difficulty:'normal'},1000);
test('Gate F: Dao-heart tab has four actual selectable paths and gated inner demons',()=>{
 const c=make(),ctx={dao:{tab:'heart',filters:{},page:0}};
 const html=daoView(c,ctx);assert.equal((html.match(/data-act="heartPath:/g)||[]).length,4);
 assert.equal((html.match(/data-act="heartTrial:/g)||[]).length,4);
 assert.match(html,/Đạo Tâm & Tâm Ma/);
 chooseHeartPath(c,'resolve',1000);c.dao.demons=20;startInnerTrial(c,'fear');
 const running=daoView(c,ctx);assert.match(running,/heartTrialChoice:steady/);
 assert.doesNotMatch(running,/data-act="heartTrial:obsession"/);
});
test('Gate F: cultivation explains real major trial prerequisites and displays submit controls',async()=>{
 const c=make();c.stage=4;c.realmLevel=60;c.dao.resolve=100;c.dao.mind=100;
 c.qi=String(advanceInfo(c).need);
 await preparePage('cultivate',c);
 let html=content('cultivate',c,{});
 assert.match(html,/Đại khảo nghiệm/);assert.match(html,/ascStart/);
 startAscent(c);html=content('cultivate',c,{});
 assert.match(html,/ascChoice:purify|ascChoice:pill/);
 assert.match(html,/Giai đoạn 1/);
});
test('Gate G: legacy V0.4.0 save remains valid and can opt into new optional fields',()=>{
 const raw=JSON.parse(readFileSync('tests/fixtures/v0.4.0.json','utf8'));
 const c=readSave(raw),snapshot=structuredClone(c);
 assert.equal(c.saveVersion,SAVE_VERSION);
 assert.equal(c.dao.heartPath,undefined);
 assert.equal(c.dao.ascension,undefined);
 assert.deepEqual(readSave(c),snapshot);
 c.battle=null;c.journey.farm.active=false;c.dao.study=null; // End active legacy gameplay before manual choice.
 chooseHeartPath(c,'serenity',c.lastAt);
 assert.equal(readSave(c).dao.heartPath,'serenity');
 assert.equal(c.id,raw.id);assert.equal(c.stones,raw.stones);
});
test('Gate F: PWA precaches both new runtime modules for online-first installs',()=>{
 const sw=readFileSync('dist/sw.js','utf8');
 const assets=JSON.parse(sw.match(/const ASSETS\s*=\s*(\[[\s\S]*?\]);/)[1]);
 for(const file of ['ascension-trials.js','heart-trials.js'])assert(assets.includes('./game/'+file));
});
