import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

const root='/workspace/scratch/1f6a0ee39d00';
const base=path.join(root,'site-compatible-r17');
const destination=path.join(root,'site-compatible-r18');
const source='b9619a908037b8582b1ad622008315c7bd970851';
const evidenceHead='87a00c668f3f3aceb11520442b9ddedca3a1cdf8';
assert.equal(execFileSync('git',['rev-parse','HEAD'],{cwd:base,encoding:'utf8'}).trim(),evidenceHead);
assert.equal(execFileSync('git',['diff','--name-only',source,'--','dist'],{cwd:base,encoding:'utf8'}).trim(),'');
const load=(dir,file)=>import(pathToFileURL(path.join(dir,file)));
const {STORY_QUESTS}=await load(base,'dist/game/site-master/story.js');
const {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS}=await load(base,'dist/game/site-master/campaign-catalog.js');
const {AREAS,ENEMIES}=await load(base,'dist/game/world.js');
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const digest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const modules=[
 ['glacier','site-glacier-side-story-r17','b72a5ec025d5ff206dc2f761dc847a96c577b9e34ad87a27d875c438b5b512cf'],
 ['shadow','site-shadow-side-story-r18','a8ba1f0536f41d66e393ecf82e3d86bb0d4164d3f114fe3e99dfb88ac573ffc7'],
 ['sea','site-sea-side-story-r18','a9389c75ec4a0ab5b0f03685356b6b3f209c4066e4500bc749e99fa86a7c43aa'],
 ['battlefield','site-battlefield-side-story-r18','692bb929d5e5da8e71fd824084bc6081067a9e0317d2824e01e977070fc25f5b'],
 ['abyss','site-abyss-side-r18','882eb17f55289693d2c1ca1a4360bf650bee58fc99fdb1862c810529acb8e65d'],
 ['altar','site-altar-side-r18','e1eb21288cc33a81d998b4446b4dfaeb89583e96eae7ab2ec392b862ed404e01']
];
const text={};
for(const [region,repo,sha] of modules){
 const file=`dist/game/site-master/${region}-side-story-copy.js`;
 assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root,repo,file))).digest('hex'),sha);
 const authored=(await load(path.join(root,repo),file))[region.toUpperCase()+'_SIDE_QUEST_TEXT'];
 assert.equal(Object.keys(authored).length,30);
 for(const [id,row] of Object.entries(authored)){assert(!Object.hasOwn(text,id));assert.deepEqual(Object.keys(row).sort(),['desc','nameVi']);text[id]=row;}
}
const all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],ids=Object.keys(text),selected=all.filter(q=>Object.hasOwn(text,q.id));
assert.equal(all.length,550);assert.equal(selected.length,180);assert(selected.every(q=>q.kind==='side'&&q.realm>=5&&q.realm<=10&&!q.desc));
assert.equal(all.filter(q=>q.kind==='side'&&q.desc).length,150);
const expected=all.map(q=>Object.hasOwn(text,q.id)?{...q,...text[q.id]}:q);
const report={source_sha:source,evidence_head:evidenceHead,scope_ids:ids,counts:CAMPAIGN_COUNTS,before:selected,
 all550_mechanics_sha256:digest(all.map(({nameVi,desc,...q})=>q)),all220_main_sha256:digest(all.filter(q=>!q.kind||q.kind==='main')),
 all550_before_sha256:digest(all),outside370_full_sha256:digest(all.filter(q=>!Object.hasOwn(text,q.id))),all330_side_before_sha256:digest(all.filter(q=>q.kind==='side')),
 prior150_authored_side_sha256:digest(all.filter(q=>q.kind==='side'&&q.realm<5)),npc200_sha256:digest(NPCS),trials110_sha256:digest(WORLD_TRIALS),areas55_sha256:digest(AREAS),enemies300_sha256:digest(ENEMIES),
 expected_presentation_sha256:digest(text),expected_all550_after_sha256:digest(expected),reviewed_module_sha256:Object.fromEntries(modules.map(([region,,sha])=>[region,sha]))};
assert.equal(report.all550_before_sha256,'7d5a730466d5460a64b53b62fd5487bcbd339a6eddfe9f201e567b739f8c8f9a');
assert.equal(report.all550_mechanics_sha256,'f6d8d9aef676da126262bcf46d8396e9626cfa1b24eaa95e8ed812906d8a397d');
fs.writeFileSync(path.join(destination,'tests/fixtures/r18-regional-side-baseline.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({source,before:report.all550_before_sha256,expectedAfter:report.expected_all550_after_sha256,presentation:report.expected_presentation_sha256,scope:ids.length}));
