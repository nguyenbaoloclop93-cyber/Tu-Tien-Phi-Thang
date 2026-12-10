// Optional screens are loaded only when their route or dialog is requested.
// The same prepare/render contract is used by the browser and other callers.
export function createModuleLoader(importers) {
  const loaded=new Map(),pending=new Map();
  const get=name=>loaded.get(name);
  function load(name) {
    if(loaded.has(name))return Promise.resolve(loaded.get(name));
    if(pending.has(name))return pending.get(name);
    if(!Object.hasOwn(importers,name))return Promise.reject(Error('Không tìm thấy màn hình cần mở.'));
    const request=Promise.resolve().then(()=>importers[name]()).then(value=>{
      loaded.set(name,value);pending.delete(name);return value;
    },cause=>{pending.delete(name);throw Error('Chưa tải được nội dung. Kiểm tra kết nối rồi mở lại thao tác.',{cause})});
    pending.set(name,request);
    return request;
  }
  return {get,load};
}

const views=createModuleLoader({
  adventure:()=>import('./adventure-views.js'),
  bag:()=>import('./bag-view.js'),
  collection:()=>import('./collection-views.js'),
  companion:()=>import('./companion-views.js'),
  dao:()=>import('./dao-views.js'),
  expansion:()=>import('./expansion-views.js'),
  optimization:()=>import('./optimization-views.js'),
  trade:()=>import('./trade-views.js'),
  guide:()=>import('./guide.js')
});
export const getView=views.get;
export const loadView=views.load;
export const OPT_PAGES=['automation','domicile','journal','encounters','tower'];
const routes={
  overview:['optimization','trade','dao','adventure'],
  character:['dao'],cultivate:['expansion','optimization'],dao:['dao'],
  professions:['trade'],market:['trade'],combat:['adventure','optimization'],
  bag:['bag'],world:['adventure'],equipment:['expansion'],
  artifacts:['expansion'],formations:['expansion'],resonance:['expansion'],
  companions:['companion'],codex:['collection'],quests:['collection'],
  shop:['adventure'],achievements:['adventure','dao','trade']
};
export function pageModules(page,character=true) {
  if(page==='settings')return character===true||character?.difficulty==='custom'?['optimization','dao']:['optimization'];
  if(!character&&!['world','dao'].includes(page))return [];
  return OPT_PAGES.includes(page)?['optimization']:[...(routes[page]||[])];
}
export const pageReady=(page,character=true)=>pageModules(page,character).every(name=>!!getView(name));
export const preparePage=(page,character=true)=>Promise.all(pageModules(page,character).map(loadView));
