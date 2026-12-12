import {readFileSync} from 'node:fs';

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const registry=read('../docs/PROJECT_REGISTRY.json');
const {OFFICIAL_SITE}=registry;
const hosting=read('../.openai/hosting.json');
const [projectId,liveUrl]=process.argv.slice(2);
const host='tutienphithang.coralwatermelon256.chatgpt.site';
const exactId='appgprj_6b1b872c93f8819185837b626d06c0b8';
const expected='https://'+host+'/';

if(registry.DEPLOYMENT_MODE!=='SINGLE_PRODUCTION_SITE'||
  Object.keys(registry).some(key=>key.endsWith('_SITE')&&key!=='OFFICIAL_SITE')||
  process.argv.length!==4||projectId!==exactId||hosting.project_id!==exactId||hosting.static!==undefined||
  OFFICIAL_SITE.project_id!==exactId||OFFICIAL_SITE.url!==expected||
  ![expected,expected.slice(0,-1)].includes(liveUrl)){
 throw Error('Đích không khớp Site ID và URL Production được duyệt. Dừng trước khi ghi nguồn Sites.');
}

console.log(JSON.stringify({project_id:exactId,hostname:host,url:expected}));
