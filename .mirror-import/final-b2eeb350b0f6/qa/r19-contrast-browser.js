export const R19_CONTRAST_GROUP_COUNT=1;

export function parseCssColor(value){
 const text=String(value).trim().toLowerCase();if(text==='transparent')return [0,0,0,0];
 const rgb=text.match(/^rgba?\((.*)\)$/),srgb=text.match(/^color\(srgb\s+(.+)\)$/);if(!rgb&&!srgb)return null;
 const fields=(rgb?.[1]??srgb[1]).replaceAll(',',' ').replaceAll('/',' ').trim().split(/\s+/);if(fields.length!==3&&fields.length!==4)return null;
 const channel=(part,alpha=false)=>{const number=Number(part.replace(/%$/,''));if(!Number.isFinite(number))return NaN;return part.endsWith('%')?number/100*(alpha||srgb?1:255):number;};
 const numbers=fields.map((part,i)=>channel(part,i===3));if(numbers.length===3)numbers.push(1);const maximum=srgb?1:255;if(numbers.slice(0,3).some(n=>n<0||n>maximum)||numbers[3]<0||numbers[3]>1||numbers.some(n=>!Number.isFinite(n)))return null;
 if(srgb)for(let i=0;i<3;i++)numbers[i]*=255;return numbers;
}

export function compositeRgba(front,back){
 const alpha=front[3]+back[3]*(1-front[3]);return alpha===0?[0,0,0,0]:[0,1,2].map(i=>(front[i]*front[3]+back[i]*back[3]*(1-front[3]))/alpha).concat(alpha);
}

export function contrastRatio(a,b){
 const luminance=color=>color.slice(0,3).map(value=>{const c=value/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;}).reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0),x=luminance(a),y=luminance(b);
 return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}

export const requiredTextContrast=(fontSize,fontWeight)=>fontSize>=24||fontWeight>=700&&fontSize>=56/3?3:4.5;

export function measureRenderedContrast(root){
 const doc=root.ownerDocument,win=doc.defaultView,measured=[],skipped=[],walker=doc.createTreeWalker(root,win.NodeFilter.SHOW_TEXT);
 const label=element=>element.tagName.toLowerCase()+(element.id?'#'+element.id:'')+(element.classList.length?'.'+[...element.classList].slice(0,3).join('.'):'');
 const backdrop=element=>{
  let composite=[0,0,0,0],opaque=false;const layers=[];
  for(let node=element;node;node=node.parentElement){
   const style=win.getComputedStyle(node);
   if(style.display==='none'||style.visibility!=='visible')return {skip:'not-rendered'};
   if(Number(style.opacity)!==1||style.mixBlendMode!=='normal'||style.filter!=='none'||style.backdropFilter&&style.backdropFilter!=='none')return {skip:'opacity-filter-or-blend'};
   for(const pseudo of ['::before','::after']){const ps=win.getComputedStyle(node,pseudo),color=parseCssColor(ps.backgroundColor);if(ps.content!=='none'&&ps.content!=='normal'&&ps.display!=='none'&&(ps.backgroundImage!=='none'||color?.[3]>0))return {skip:'painted-pseudo-background'};}
   // An opaque child hides ancestor backgrounds, but ancestor opacity and
   // filters still affect the whole child group and must remain checked.
   if(opaque)continue;
   if(style.backgroundImage!=='none')return {skip:'image-or-gradient-background'};
   const color=parseCssColor(style.backgroundColor);if(!color)return {skip:'unsupported-background-color'};
   if(color[3]>0)layers.push({element:label(node),color:style.backgroundColor});composite=compositeRgba(composite,color);opaque=composite[3]>=1-1e-12;
  }
  return opaque?{color:composite,layers}:{skip:'transparent-canvas-not-inferred'};
 };
 while(walker.nextNode()){
  const node=walker.currentNode,text=node.textContent.replace(/\s+/g,' ').trim(),element=node.parentElement;if(!text||!element||element.closest('script,style,svg,option,optgroup'))continue;
  const record={element:label(element),text:text.slice(0,160)};
  if(element.closest('button:disabled,input:disabled,select:disabled,[aria-disabled="true"]')){skipped.push({...record,reason:'inactive-control'});continue;}
  const range=doc.createRange();range.selectNodeContents(node);if(![...range.getClientRects()].some(box=>box.width>0&&box.height>0)){skipped.push({...record,reason:'no-rendered-text-rect'});continue;}
  const style=win.getComputedStyle(element),background=backdrop(element),foreground=parseCssColor(style.color);if(background.skip||!foreground){skipped.push({...record,reason:background.skip||'unsupported-foreground-color'});continue;}
  const resolved=compositeRgba(foreground,background.color),ratio=contrastRatio(resolved,background.color),fontSize=parseFloat(style.fontSize),fontWeight=Number(style.fontWeight),required=requiredTextContrast(fontSize,fontWeight);
  measured.push({...record,foreground:style.color,resolvedForeground:resolved,background:background.color,backgroundLayers:background.layers,fontSize,fontWeight,required,ratio,pass:ratio+1e-9>=required});
 }
 return {measured,skipped};
}

export async function runR19ContrastBrowserGroup({cfg,check,assert,wait,s,e,rpc}){
 const views=await import(cfg.base+'ui/views.js');
 await check('R19 rendered settings text contrast records composited backgrounds in both existing themes',async()=>{
  const now=Date.now(),c=e.createCharacter({name:'R19 màu chữ',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r19-contrast'},now);c.training=false;c.extensionForFuture={keep:['r19-contrast',8,3]};await s.addSlot(s.readSave(c));const live=(await s.rawSlot(c.id)).current,raw=JSON.stringify(await s.rawSlot(c.id)),state=JSON.stringify(live),frame=document.createElement('iframe');
  frame.title='R19 actual settings contrast';frame.style.cssText='width:390px;height:1200px;border:0';frame.src=cfg.base+'qa-render.html';document.body.append(frame);
  try{
   await wait(()=>frame.contentDocument?.querySelector('#battle-root'),'R19 contrast frame');const doc=frame.contentDocument,target=doc.querySelector('#battle-root');target.id='main';doc.documentElement.dataset.gate='open';
   await wait(()=>{try{return [...doc.styleSheets].some(sheet=>sheet.href&&new URL(sheet.href).pathname.endsWith('/style.css')&&sheet.cssRules.length>0);}catch{return false;}},'R19 contrast styles');await doc.fonts.ready;
   const cases=[];for(const theme of ['dark','light']){
    doc.documentElement.dataset.theme=theme;target.innerHTML=views.content('settings',live,{light:theme==='light',motion:true,offline:'Trình duyệt tự lưu tiến trình trên thiết bị này.',performance:'balanced',readonly:false});await new Promise(resolve=>setTimeout(resolve,40));
    assert(target.querySelector('h1')?.textContent.trim()==='Cài đặt','Actual settings route not rendered');const matrix=measureRenderedContrast(target),failures=matrix.measured.filter(row=>!row.pass),fonts=new Set(matrix.measured.map(row=>row.required));
    assert(matrix.measured.length>=20&&fonts.has(3)&&fonts.has(4.5),'Insufficient actual large and normal settings text coverage');assert(matrix.measured.some(row=>row.element.startsWith('button')),'No active action text measured');
    cases.push({theme,route:'settings',viewport:frame.contentWindow.innerWidth,measuredCount:matrix.measured.length,skippedCount:matrix.skipped.length,minimumRatio:Math.min(...matrix.measured.map(row=>row.ratio)),...matrix});
    // Keep the full failing matrix in the thrown diagnostic, not only a ratio.
    assert(failures.length===0,'Settings contrast below the documented threshold: '+JSON.stringify({theme,failures,skipped:matrix.skipped}));
   }
   assert(JSON.stringify(live)===state&&JSON.stringify(await s.rawSlot(c.id))===raw,'Contrast measurement changed the player envelope');const peer=await rpc('raw',{id:c.id});assert(!peer.error&&JSON.stringify(peer.value)===raw,'Peer envelope changed during contrast measurement');
   return {realRenderedRuntimeView:true,realIndexedDB:true,cases,wholeEnvelopeUnchanged:true,secondDocumentRead:true,thresholds:{normal:4.5,large:3,largeCssPx:24,boldLargeCssPx:56/3,boldWeight:700},method:'Computed sRGB text composited over actual solid ancestor backgrounds; alpha layers resolved until opaque. Unsupported image/gradient/filter/opacity/pseudo backgrounds are explicitly skipped.',scope:'Settings route static text and active button labels in dark/light at390CSSpx. Full application boot, native keyboard focus/hover, placeholders, native select popup and every game route are not claimed.',fullWcagCertification:false};
  }finally{frame.remove();}
 });
}
