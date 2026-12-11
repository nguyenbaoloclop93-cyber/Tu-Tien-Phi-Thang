// Existing Site quest IDs. This module has no imports so combat, story and
// campaign can share the entitlement rule without a new dependency cycle.
export const STORY_STATE_VERSION=2;
export const STORY_CHAPTERS=Object.freeze(Array.from({length:11},(_,realm)=>{
 const key=String(realm).padStart(2,'0');
 return Object.freeze({realm,firstQuestId:`v31.quest.${key}.01`,legacyEndingQuestId:`v31.quest.${key}.04`,endingQuestId:`master.quest.${key}.main.20`});
}));
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>Object.hasOwn(o||{},k);
const claimed=(s,id)=>own(s?.claimed,id)&&s.claimed[id]===true;
const chapter=realm=>Number.isInteger(realm)&&realm>=0&&realm<STORY_CHAPTERS.length?STORY_CHAPTERS[realm]:null;

export function chapterProof(story,campaign,realm,proof){
 const ch=chapter(realm);if(!ch)return false;
 return proof===ch.legacyEndingQuestId?claimed(story,proof):proof===ch.endingQuestId&&claimed(campaign,proof);
}
export function validChapterProofs(story,campaign){
 const proofs=story?.completedChapters;
 return obj(proofs)&&Object.keys(proofs).length<=STORY_CHAPTERS.length
  &&Object.entries(proofs).every(([key,proof])=>/^(?:[0-9]|10)$/.test(key)&&chapterProof(story,campaign,Number(key),proof));
}
export function storyChapterComplete(c,realm){
 const ch=chapter(realm),s=c?.missions?.story;if(!ch||!s)return false;
 if(s.version===1)return claimed(s,ch.legacyEndingQuestId);
 return s.version===STORY_STATE_VERSION&&own(s.completedChapters,String(realm))
  &&chapterProof(s,c.missions?.campaign,realm,s.completedChapters[realm]);
}
export function canonicalChapterComplete(c,realm){
 const ch=chapter(realm);return !!ch&&claimed(c?.missions?.campaign,ch.endingQuestId);
}
// Only call on the existing transactional character draft, before a new claim.
// Read/preview paths deliberately keep the original v1 object unchanged.
export function upgradeStoryPolicy(c){
 const s=c.missions?.story;if(!s)return null;
 if(s.version===STORY_STATE_VERSION){if(!validChapterProofs(s,c.missions?.campaign))throw Error('Chứng nhận chương truyện không hợp lệ.');return s;}
 if(s.version!==1||!obj(s.progress)||!obj(s.claimed))throw Error('Phiên bản chương truyện không được hỗ trợ.');
 // An unknown historical field must never be overwritten by a new schema.
 if(own(s,'completedChapters'))throw Error('Trường chứng nhận chương đã có dữ liệu chưa nhận diện. Hãy giữ bản gốc để khôi phục.');
 const completedChapters={};
 for(const ch of STORY_CHAPTERS)if(claimed(s,ch.legacyEndingQuestId))completedChapters[ch.realm]=ch.legacyEndingQuestId;
 const next={...s,version:STORY_STATE_VERSION,completedChapters};
 c.missions.story=next;return next;
}
export function recordChapterEnding(c,id){
 const ch=STORY_CHAPTERS.find(row=>row.endingQuestId===id);if(!ch)return false;
 const s=upgradeStoryPolicy(c);
 if(!s||!claimed(c.missions?.campaign,id))throw Error('Chưa có biên nhận kết chương.');
 if(!own(s.completedChapters,String(ch.realm)))s.completedChapters[ch.realm]=id;
 return storyChapterComplete(c,ch.realm);
}
