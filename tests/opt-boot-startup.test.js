import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

// Execute the actual bootstrap against controlled browser boundaries. The app
// import is the observable side effect: no player code may run before both
// access verification and DOM readiness, or after this attempt is revoked.
const bootstrap=readFileSync(new URL('../dist/start.js',import.meta.url),'utf8');
assert.equal((bootstrap.match(/await import\('\.\/app\.js'\);/g)||[]).length,1);
const executable=bootstrap.replace(/^import .*;\n/gm,'')
  .replace("await import('./app.js');",'await importApp();');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function launch(readyState='loading'){
  const listeners=new Map(),calls=[];
  const document={readyState,documentElement:{dataset:{gate:'checking'}}};
  let current=null,resolveAccess,rejectAccess;
  const access=new Promise((resolve,reject)=>{resolveAccess=resolve;rejectAccess=reject;});
  const environment={document,Promise,
    localStorage:{setItem:(...args)=>calls.push(['preference',...args])},
    location:{reload:()=>calls.push(['reload'])},
    window:{addEventListener:(name,fn)=>{const rows=listeners.get(name)||[];rows.push(fn);listeners.set(name,rows);}},
    accountId:()=>current,
    verifyAccess:()=>{calls.push(['verify']);return access;},
    showGate:(state)=>{calls.push(['gate',state,document.readyState]);document.documentElement.dataset.gate=state;},
    importApp:async()=>{calls.push(['app',document.readyState,document.documentElement.dataset.gate]);}
  };
  vm.runInNewContext(executable,environment,{filename:'dist/start.js'});
  return {calls,document,
    finish:result=>{if(result==='open')current='0'.repeat(64);resolveAccess(result);},
    reject:()=>rejectAccess(Error('Synthetic access transport failure')),
    fire:(type,event={})=>{if(type==='DOMContentLoaded')document.readyState='interactive';for(const fn of listeners.get(type)||[])fn(event);}
  };
}
function assertUnlockedOnce(x){
  assert.equal(x.calls.filter(call=>call[0]==='verify').length,1);
  assert.deepEqual(x.calls.filter(call=>call[0]==='app'),[['app','interactive','open']]);
  assert.equal(x.calls.some(call=>call[0]==='gate'&&call[2]==='loading'),false,'No gate DOM writes before parsing completes');
}

test('bootstrap starts one access probe early, then waits for parsed DOM before loading the app',async()=>{
  const x=launch();assert.deepEqual(x.calls,[['verify']]);
  x.finish('open');await flush();assert.deepEqual(x.calls,[['verify']]);
  x.fire('DOMContentLoaded');await flush();assertUnlockedOnce(x);
});
test('bootstrap waits for access even when DOM becomes ready first',async()=>{
  const x=launch();x.fire('DOMContentLoaded');await flush();assert.deepEqual(x.calls,[['verify']]);
  x.finish('open');await flush();assertUnlockedOnce(x);
});
test('bootstrap preserves the already parsed document path without repeating access verification',async()=>{
  const x=launch('interactive');x.finish('open');await flush();assertUnlockedOnce(x);
});
test('denied or unavailable access never loads the game, including early responses',async()=>{
  for(const response of ['signin','unavailable']){
    const x=launch();x.finish(response);await flush();assert.deepEqual(x.calls,[['verify']]);
    x.fire('DOMContentLoaded');await flush();
    assert.deepEqual(x.calls,[['verify'],['gate',response,'interactive']]);
  }
});
test('unexpected access failure waits for parsed DOM before displaying the unavailable gate',async()=>{
  const x=launch();x.reject();await flush();assert.deepEqual(x.calls,[['verify']]);
  x.fire('DOMContentLoaded');await flush();assert.deepEqual(x.calls,[['verify'],['gate','unavailable','interactive']]);
});
test('cross-tab signout revokes an access-approved attempt while the DOM is still parsing',async()=>{
  const x=launch();x.finish('open');await flush();
  x.fire('storage',{key:'ttpt.signed-out',newValue:'synthetic-signout'});await flush();
  assert.deepEqual(x.calls,[['verify']]);x.fire('DOMContentLoaded');await flush();
  assert.deepEqual(x.calls,[['verify'],['gate','signin','interactive']]);
});
test('cross-tab account change revokes an access-approved attempt without importing another account game',async()=>{
  const x=launch();x.finish('open');await flush();
  x.fire('storage',{key:'ttpt.session-account',newValue:'1'.repeat(64)});
  x.fire('DOMContentLoaded');await flush();
  assert.deepEqual(x.calls,[['verify'],['gate','signin','interactive']]);
});
test('pagehide revokes pending startup both before and after access succeeds',async()=>{
  for(const first of ['access','pagehide']){
    const x=launch();
    if(first==='access'){x.finish('open');await flush();x.fire('pagehide');}
    else{x.fire('pagehide');x.finish('open');}
    x.fire('DOMContentLoaded');await flush();assert.deepEqual(x.calls,[['verify']]);
  }
});
test('restored browser history revalidates the session with a reload',async()=>{
  const x=launch('interactive');x.finish('open');await flush();
  x.fire('pageshow',{persisted:false});assert.equal(x.calls.some(call=>call[0]==='reload'),false);
  x.fire('pageshow',{persisted:true});assert.equal(x.calls.filter(call=>call[0]==='reload').length,1);
});
