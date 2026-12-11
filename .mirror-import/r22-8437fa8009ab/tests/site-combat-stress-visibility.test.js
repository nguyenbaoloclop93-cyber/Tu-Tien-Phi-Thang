import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

// Execute the exact browser helper body with geometry models. These tests
// verify guards and scrolling arithmetic; they are not browser or FPS evidence.
const source=await fs.readFile(new URL('../qa/combat-stress/runner.js',import.meta.url),'utf8');
const helperSource=source.split('// QA_VISIBILITY_HELPERS_START\n')[1].split('// QA_VISIBILITY_HELPERS_END')[0];
const api=vm.runInNewContext(helperSource+'\n({frameVisibility,alignCombatGrid,combatVisibility});',{invariant:(ok,message)=>{if(!ok)throw Error(message);}});
const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
const style={display:'block',visibility:'visible',opacity:'1',position:'static',overflowX:'visible',overflowY:'visible'};
function element(tag,id,parent,bounds,extra={}){
 const e={tagName:tag.toUpperCase(),id,parentElement:parent,style:{...style},clientLeft:0,clientTop:0,scrollTop:0,scrollLeft:0,scrollHeight:bounds.height,clientWidth:bounds.width,clientHeight:bounds.height,...extra};
 e.getBoundingClientRect=()=>typeof bounds==='function'?bounds():{...bounds};
 e.contains=child=>{for(let p=child;p;p=p.parentElement)if(p===e)return true;return false;};return e;
}
function scene(count=20,{nestedScroller=false}={}){
 const parentRoot=element('html','',null,rect(0,0,1280,950)),parentBody=element('body','',parentRoot,rect(0,0,1280,2000));
 const wrapper=element('div','viewport',parentBody,rect(80,60,1100,814));wrapper.style.overflowX='auto';wrapper.style.overflowY='auto';
 const frame=element('iframe','combat',wrapper,rect(80,60,377,814));
 const parentDoc={visibilityState:'visible',documentElement:parentRoot,scrollingElement:parentRoot},parentWindow={innerWidth:1280,innerHeight:950,document:parentDoc,getComputedStyle:e=>e.style};parentDoc.defaultView=parentWindow;
 const root=element('html','',null,rect(0,0,360,812),{scrollHeight:5000}),body=element('body','',root,rect(0,0,360,5000));
 const host=nestedScroller?element('main','actual-scroll',body,rect(0,80,360,600),{scrollHeight:4000}):body;
 if(nestedScroller)host.style.overflowY='auto';
 const scroll=()=>root.scrollTop+(nestedScroller?host.scrollTop:0),gridHeight=Math.ceil(count/5)*92;
 const grid=element('div','grid',host,()=>rect(24,856-scroll(),312,gridHeight),{clientWidth:312,clientHeight:gridHeight});
 const cells=Array.from({length:count},(_,i)=>element('button','cell'+i,grid,()=>rect(24+(i%5)*63,856-scroll()+Math.floor(i/5)*92,60,88),{clientWidth:60,clientHeight:88}));
 const topbar=element('header','topbar',body,rect(0,0,360,52)),nav=element('nav','mobile-nav',body,rect(0,752,375,60));topbar.style.position='sticky';nav.style.position='fixed';
 const d={visibilityState:'visible',documentElement:root,scrollingElement:root,querySelector:s=>s==='.master-enemy-grid'?grid:null,querySelectorAll:s=>s==='.topbar,.mobile-nav'?[topbar,nav]:s==='.master-enemy-cell'?cells:[]};
 const w={innerWidth:375,innerHeight:812,document:d,getComputedStyle:e=>e.style};d.defaultView=w;frame.ownerDocument=parentDoc;frame.contentDocument=d;frame.contentWindow=w;
 let childCover=null,parentCover=null;
 d.elementFromPoint=(x,y)=>childCover||cells.find(e=>{const r=e.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;})||body;
 parentDoc.elementFromPoint=()=>parentCover||frame;
 return {frame,root,body,grid,cells,host,topbar,nav,parentRoot,parentDoc,parentWindow,wrapper,d,w,setChildCover:e=>{childCover=e;},setParentCover:e=>{parentCover=e;}};
}

test('actual post-run855px grid is rejected below812px; document scrolling makes all1/10/20 cards fully visible',()=>{
 for(const n of [1,10,20]){
  const s=scene(n);assert.throws(()=>api.combatVisibility(s.frame,true),/outside.*viewport/);
  const before=s.cells.map(c=>c.id),scroll=api.alignCombatGrid(s.frame),seen=api.combatVisibility(s.frame,true);
  assert(scroll.top>0);assert.equal(scroll.element,'html');assert.equal(seen.nativeCount,n);assert(seen.allNativeCellsVisible);assert(seen.deepOcclusionChecked);assert.deepEqual(s.cells.map(c=>c.id),before);
  assert(seen.cellBounds.top>=60);assert(seen.cellBounds.bottom<=744);assert.equal(s.parentRoot.scrollTop,0,'child alignment must not silently scroll the parent');
 }
});

test('nearest actual nested scroller is used and its clipping area is honored',()=>{
 const s=scene(20,{nestedScroller:true});const result=api.alignCombatGrid(s.frame),seen=api.combatVisibility(s.frame,true);
 assert.equal(result.element,'#actual-scroll');assert(s.host.scrollTop>0);assert.equal(s.root.scrollTop,0);assert(seen.cellBounds.top>=80);assert(seen.cellBounds.bottom<=680);
});

test('a partly visible iframe or a clipping parent cannot pass even when the child grid is aligned',()=>{
 const s=scene();api.alignCombatGrid(s.frame);s.frame.getBoundingClientRect=()=>rect(80,-1,377,814);
 assert.throws(()=>api.combatVisibility(s.frame),/iframe is not fully/);
 s.frame.getBoundingClientRect=()=>rect(80,60,377,814);s.wrapper.clientHeight=700;
 assert.throws(()=>api.combatVisibility(s.frame),/iframe is not fully/);
});

test('hidden documents and CSS-hidden ancestors or cells fail the visibility guard',()=>{
 const s=scene();api.alignCombatGrid(s.frame);s.d.visibilityState='hidden';assert.throws(()=>api.combatVisibility(s.frame),/BACKGROUND/);s.d.visibilityState='visible';
 s.body.style.opacity='0';assert.throws(()=>api.combatVisibility(s.frame),/hidden by CSS/);s.body.style.opacity='1';
 s.cells[19].style.visibility='hidden';assert.throws(()=>api.combatVisibility(s.frame),/hidden by CSS/);s.cells[19].style.visibility='visible';assert(api.combatVisibility(s.frame).allNativeCellsVisible);
});

test('cell corner/center hit tests reject an overlay in either document',()=>{
 const s=scene();api.alignCombatGrid(s.frame);s.setChildCover(s.topbar);assert.throws(()=>api.combatVisibility(s.frame,true),/cell is occluded/);s.setChildCover(null);
 s.setParentCover(s.wrapper);assert.throws(()=>api.combatVisibility(s.frame,true),/iframe is occluded/);s.setParentCover(null);assert(api.combatVisibility(s.frame,true).allNativeCellsVisible);
});

test('oversized grid and a single outlying native card are rejected instead of resized or hidden',()=>{
 const s=scene();s.grid.getBoundingClientRect=()=>rect(24,856,312,900);assert.throws(()=>api.alignCombatGrid(s.frame),/cannot fit/);
 const t=scene();api.alignCombatGrid(t.frame);const original=t.cells[19].getBoundingClientRect;t.cells[19].getBoundingClientRect=()=>({...original(),right:400,width:400-original().left});
 assert.throws(()=>api.combatVisibility(t.frame),/cell is not fully/);assert.equal(t.cells.length,20);
});

test('a replacement or natural-cycle reset is realigned without removing native cards',()=>{
 const s=scene();api.alignCombatGrid(s.frame);const first=s.root.scrollTop;s.root.scrollTop=0;assert.throws(()=>api.combatVisibility(s.frame),/outside.*viewport/);
 api.alignCombatGrid(s.frame);assert.equal(s.root.scrollTop,first);assert.equal(api.combatVisibility(s.frame,true).nativeCount,20);
});

test('root scrolling overflow uses the viewport rather than the scrolled document rectangle',()=>{
 const s=scene();s.root.style.overflowY='auto';s.root.getBoundingClientRect=()=>rect(0,-s.root.scrollTop,360,5000);
 api.alignCombatGrid(s.frame);assert(api.combatVisibility(s.frame,true).allNativeCellsVisible);
});

async function controlProbe(injectEngineCall=false){
 const s=scene(),ticks=[0,16.7,1033.4,15050];let callback=0,cleared=0;const app={replaceChildren(){cleared++;}};
 s.d.querySelector=selector=>selector==='#app'?app:null;s.frame.scrollIntoView=()=>{};
 const summarySource=source.slice(source.indexOf('const summary=values=>{'),source.indexOf('const context='));
 const controlSource=source.slice(source.indexOf('async function blankRafControl('),source.indexOf('function compact('));
 const context=vm.createContext({frame:s.frame,invariant:(ok,message)=>{if(!ok)throw Error(message);}});
 s.w.performance={now:()=>ticks[Math.max(0,callback-1)]};
 s.w.requestAnimationFrame=cb=>{if(injectEngineCall&&callback===1)vm.runInContext('qaEngineStepCalls++',context);const at=ticks[callback++];queueMicrotask(()=>cb(at));};
 vm.runInContext('let qaRenderCalls=3,qaEngineStepCalls=4,cancelled=false;\n'+summarySource+helperSource+controlSource,context);
 const result=await vm.runInContext("blankRafControl('synthetic-control',15000)",context);return {result,cleared};
}

test('blank control records injected long rAF gaps without invoking gameplay or renderer',async()=>{
 const {result,cleared}=await controlProbe();assert.equal(cleared,1);assert.equal(result.durationMs,15000);assert.equal(result.wallDurationMs,15050);assert.equal(result.frameIntervalsMs.count,3);assert(result.frameIntervalsMs.max>1000);assert(result.gameplayAndRendererCallsUnchanged);assert.equal(result.after.renderCalls,3);assert.equal(result.after.engineStepCalls,4);
});

test('blank control refuses a changed engine-call counter instead of labeling it no-engine',async()=>{
 await assert.rejects(controlProbe(true),/Blank rAF control invoked gameplay or renderer/);
});
