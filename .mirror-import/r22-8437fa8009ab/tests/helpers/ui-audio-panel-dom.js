// Minimal DOM model for executing the actual app binding and patch function.
// This tests ownership/node identity; real focus/layout/audio needs browser QA.
import fs from 'node:fs';
import vm from 'node:vm';
import {uiAudioPanel,UI_AUDIO_PREF_KEY} from '../../dist/ui/ui-audio.js';
import {createCombatAudioObserver} from '../../dist/ui/combat-audio.js';
import {COMBAT_AUDIO_PREF_KEY} from '../../dist/ui/combat-audio-tokens.js';

class Node {
 constructor(name,attributes={},children=[]){this.nodeType=name.toLowerCase()==='#text'?3:1;this.nodeName=name.toUpperCase();this.tagName=this.nodeName;this.attrs={...attributes};this.childNodes=[];this.data='';for(const child of children)this.append(child);}
 get attributes(){return Object.entries(this.attrs).map(([name,value])=>({name,value}));}
 get firstElementChild(){return this.childNodes.find(node=>node.nodeType===1)||null;}
 get lastChild(){return this.childNodes.at(-1);}
 get textContent(){return this.nodeType===3?this.data:this.childNodes.map(node=>node.textContent).join('');}
 hasAttribute(name){return Object.hasOwn(this.attrs,name);}
 getAttribute(name){return this.attrs[name]??null;}
 setAttribute(name,value){this.attrs[name]=String(value);}
 removeAttribute(name){delete this.attrs[name];}
 append(child){child.parent=this;this.childNodes.push(child);}
 remove(){if(this.parent){const index=this.parent.childNodes.indexOf(this);this.parent.childNodes.splice(index,1);this.parent=null;}}
 replaceWith(child){if(this.parent){const parent=this.parent,index=parent.childNodes.indexOf(this);parent.childNodes[index]=child;child.parent=parent;this.parent=null;}}
 cloneNode(deep){const copy=new Node(this.nodeName,this.attrs,deep?this.childNodes.map(node=>node.cloneNode(true)):[]);copy.data=this.data;return copy;}
 querySelector(selector){
  const attribute=/^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(selector);
  const match=node=>attribute&&(attribute[2]===undefined?node.hasAttribute(attribute[1]):node.getAttribute(attribute[1])===attribute[2]);
  for(const child of this.childNodes){if(match(child))return child;const nested=child.querySelector(selector);if(nested)return nested;}return null;
 }
 set innerHTML(value){this.childNodes=[];this.append(panelFromHtml(value));}
}
const text=value=>{const node=new Node('#text');node.data=value;return node;};
const attributes=source=>Object.fromEntries([...source.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(match=>[match[1],match[2]??'']));
const plain=source=>source.replace(/<[^>]*>/g,'');
function panelFromHtml(html){
 const section=new Node('section',attributes(html.match(/^<section\b([^>]*)>/)[1]));
 section.append(new Node('h2',{},[text(plain(html.match(/<h2>([\s\S]*?)<\/h2>/)[1]))]));
 section.append(new Node('p',{},[text(html.match(/<p>([\s\S]*?)<\/p>/)[1])]));
 const buttons=new Node('div',{class:'rowbuttons'});
 for(const match of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g))if(match[1].includes('data-ui-audio='))buttons.append(new Node('button',attributes(match[1]),[text(plain(match[2]))]));
 section.append(buttons);const status=html.match(/<p\b([^>]*data-ui-audio-state[^>]*)>([\s\S]*?)<\/p>/);section.append(new Node('p',attributes(status[1]),[text(status[2])]));
 const combat=new Node('div',{'data-combat-audio-panel':''}),controls=new Node('div',{class:'rowbuttons'});
 for(const match of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g))if(match[1].includes('data-combat-audio='))controls.append(new Node('button',attributes(match[1]),[text(plain(match[2]))]));
 combat.append(controls);const combatStatus=html.match(/<p\b([^>]*data-combat-audio-state[^>]*)>([\s\S]*?)<\/p>/);if(combatStatus)combat.append(new Node('p',attributes(combatStatus[1]),[text(combatStatus[2])]));section.append(combat);return section;
}

export function mountActualAudioApp(initial){
 const source=fs.readFileSync(new URL('../../dist/app.js',import.meta.url),'utf8');
 const binding=source.slice(source.indexOf('const uiAudio=createUiAudio({'),source.indexOf('function paintBattleLine()'));
 const patch=source.slice(source.indexOf('function patch(el, newEl)'),source.indexOf('function refresh(force=false)'));
 if(!binding.startsWith('const uiAudio=createUiAudio({')||!patch.startsWith('function patch'))throw Error('Actual app audio/patch ownership changed; inspect the hook before adapting this fixture.');
 const panel=panelFromHtml(uiAudioPanel(initial)),input=new Node('input',{name:'custom_multiplier'});input.value='734.50';input.selectionStart=2;input.selectionEnd=5;
 const form=new Node('form',{id:'difficultyform'},[input]),main=new Node('main',{id:'main'},[panel,form]);let options;
 const document={hidden:false,activeElement:input,queries:[],created:0,querySelector(selector){this.queries.push(selector);return main.querySelector(selector);},createElement(name){this.created++;return new Node(name);}};
 const sandbox={ctx:{},character:null,page:'settings',document,uiAudioPanel,UI_AUDIO_PREF_KEY,COMBAT_AUDIO_PREF_KEY,createCombatAudioObserver,sessionOpen:()=>true,accountPref:key=>key,localStorage:{getItem:()=>null},setPref:()=>{throw Error('Panel patch must not write preferences');},refresh:()=>{throw Error('Audio status must not refresh the whole settings page');},createUiAudio(value){options=value;return {snapshot:()=>initial,stopCombat(){},combatReady:()=>false,playCombat:()=>false};}};
 vm.runInNewContext(binding+'\n'+patch,sandbox,{timeout:1000});
 return {sandbox,document,main,panel,form,input,emit:state=>options.onChange(state)};
}
