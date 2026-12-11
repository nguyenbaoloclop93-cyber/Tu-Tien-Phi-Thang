// QA-only pure constructors shared by Node preflight and the isolated browser.
// APIs are injected so browser routes never import a Node/test module as runtime.
export const R15_STORY_CHAPTERS=Object.freeze([
 {realm:4,areaId:'ember',rewardStones:716},
 {realm:5,areaId:'glacier',rewardStones:820},
 {realm:6,areaId:'shadow',rewardStones:924},
 {realm:7,areaId:'sea',rewardStones:1028},
 {realm:8,areaId:'battlefield',rewardStones:1132},
 {realm:9,areaId:'abyss',rewardStones:1236},
 {realm:10,areaId:'altar',rewardStones:1340}
].map(Object.freeze));

export function r15StoryBrowserManifest(story,campaign){
 return {scope:'Seven reconciled chapters only; earlier80main retain their separate assertions.',authoredMainCount:220,newTextCount:140,chapters:R15_STORY_CHAPTERS.map(chapter=>{
  const legacy=story.STORY_QUESTS.filter(q=>q.realm===chapter.realm),rows=campaign.CAMPAIGN_QUESTS.filter(q=>q.realm===chapter.realm&&q.kind==='main'),all=[...legacy,...rows];
  if(legacy.length!==4||rows.length!==16||all.some(q=>q.areaId!==chapter.areaId)||all.reduce((n,q)=>n+q.rewardStones,0)!==chapter.rewardStones)throw Error('R15 chapter contract changed; review its scope before running browser QA.');
  return {...chapter,legacyMinStage:legacy[0].legacyMinStage,endingId:rows.at(-1).id,questIds:all.map(q=>q.id)};
 })};
}

export function createR15StoryBrowserFixture(chapter,{e,s,story,campaign,levels},now){
 const c=e.createCharacter({name:'QA chapter '+chapter.realm,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r4-browser-qa'},now);
 c.training=false;c.stage=chapter.legacyMinStage;c.realmLevel=levels.migratedLevel(c.stage);c.extensionForFuture={chapter:chapter.realm,untouched:true};
 story.reconcileStory(c,now);campaign.ensureCampaign(c);return s.readSave(c);
}

export function createR15SkillFxBrowserFixture({e,s,stats,skills,levels,battle},now){
 const c=e.createCharacter({name:'QA FX',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r4-browser-qa'},now);
 c.training=false;c.stage=37;c.realmLevel=levels.migratedLevel(37);c.stones='100000000';c.inventory.scrollPage=10000;c.inventory.essence=10000;c.dao.insight=10000;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;const skill='v31.skill.character.01';skills.performSkill(c,'character',skill,'learn','',now);skills.performSkill(c,'character',skill,'equip','',now);battle.startBattle(c,'wolf',now);
 // Existing reader-valid long-lived opponent; this is not natural progression.
 c.battle.e.s.hp=c.battle.e.hp=1000000;c.battle.e.s.atk=1;c.extensionForFuture={keep:['R15-skill-fx',8,3]};return s.readSave(c);
}

export function createR15BearBrowserFixture({e,s,stats,levels},now){
 const c=e.createCharacter({name:'QA Bear portrait',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r4-browser-qa'},now);
 c.training=false;c.stage=40;c.realmLevel=levels.migratedLevel(40);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area='forest';c.journey.visits.forest=10;c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};
 c.extensionForFuture={keep:['blackwolfking',8,3]};return s.readSave(c);
}
