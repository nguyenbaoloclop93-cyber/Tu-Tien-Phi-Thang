import {GLACIER_QUEST_TEXT} from '../dist/game/site-master/glacier-story-copy.js';
import {glacierBaseline,assertGlacierQuestPreservation} from './helpers/glacier-story-contract.js';
import {registerChapterTextTests} from './helpers/story-chapter-test-kit.js';
registerChapterTextTests({realm:5,areaId:'glacier',text:GLACIER_QUEST_TEXT,baseline:glacierBaseline,preserve:assertGlacierQuestPreservation,reward:820});
