import {readFileSync} from 'node:fs';

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const {OFFICIAL_SITE}=read('../docs/PROJECT_REGISTRY.json');
const hosting=read('../.openai/hosting.json');
const [projectId,liveUrl]=process.argv.slice(2);
const host='tutienphithang.coralwatermelon256.chatgpt.site';
const exactId='appgprj_6b1b872c93f8819185837b626d06c0b8';
const expected='https://'+host+'/';

if(process.argv.length!==4||projectId!==exactId||hosting.project_id!==exactId||
  OFFICIAL_SITE.project_id!==exactId||OFFICIAL_SITE.url!==expected||
  ![expected,expected.slice(0,-1)].includes(liveUrl)){
 throw Error('Đích không khớp Site ID và URL Production được duyệt. Dừng trước khi ghi nguồn Sites.');
}

console.log(JSON.stringify({project_id:exactId,hostname:host,url:expected}));
