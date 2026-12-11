import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createImmortalGuide, guideChapters} from '../dist/ui/immortal-guide.js';
import {navs} from '../dist/ui/views.js';

test('the 13 handbook chapters resolve to existing routes and Vietnamese search works with or without accents', () => {
  assert.equal(guideChapters('').length, 13);
  for (const [, route] of guideChapters('')) assert.ok(Object.hasOwn(navs, route));
  assert.deepEqual(guideChapters('LUYEN DAN'), guideChapters('Luyện đan'));
  assert.equal(guideChapters('LUYEN DAN')[0][0], 'Đan dược và luyện đan');
  assert.deepEqual(guideChapters('zzz'), []);
});

test('first creation, skip, back, pause, completion and replay only write the active character preference', () => {
  const values = new Map();
  let character = {id:'legacy'};
  let route = 'overview';
  const setup = () => createImmortalGuide({
    get:()=>character,
    pref:key=>values.get(key)??'',
    setPref:(key,value)=>values.set(key,value),
    refresh:()=>{},
    go:next=>{route=next},
    page:()=>route,
    root:()=>({querySelector:()=>null})
  });
  let guide = setup();
  assert.equal(guide.panel('overview'), '');
  assert.equal(guide.handle('combat'), false);
  assert.equal(values.size, 0);

  character = {id:'new'};
  guide.created(character.id);
  assert.match(guide.panel('overview'), /Thiên địa vô tận/);
  assert.equal(guide.panel('combat'), '');
  guide.handle('guide:book');
  assert.equal(route, 'handbook');
  assert.equal(guide.panel('overview'), '');
  guide.handle('guide:resume');
  assert.match(guide.panel('handbook'), /Bước 1 \/ 12/);
  guide.handle('guide:locate');
  assert.equal(route, 'character');
  guide.handle('guide:next');
  guide.handle('guide:skip');
  guide = setup();
  assert.match(guide.panel('combat'), /Bước 3 \/ 12/);
  guide.handle('guide:back');
  guide.handle('guide:pause');
  assert.equal(guide.panel('overview'), '');
  assert.match(guide.handbook(), /Tiếp tục Tiên Lộ Chỉ Nam/);

  guide.handle('guide:resume');
  assert.match(guide.panel('overview'), /Bước 2 \/ 12/);
  for (let step = 2; step <= 12; step++) guide.handle('guide:next');
  assert.equal(guide.panel('overview'), '');
  assert.match(guide.handbook(), /Xem lại hướng dẫn/);
  guide.handle('guide:resume');
  assert.match(guide.panel('overview'), /Bước 1 \/ 12/);
  character = {id:'legacy'};
  assert.equal(guide.panel('overview'), '');
  assert.deepEqual([...values], [['immortal-guide-v1:new','active:0']]);
});
