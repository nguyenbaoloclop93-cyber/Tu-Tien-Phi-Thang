import {SHADOW_QUEST_TEXT} from '../dist/game/site-master/shadow-story-copy.js';
import {shadowBaseline,assertShadowQuestPreservation} from './helpers/shadow-story-contract.js';
import {registerChapterTextTests} from './helpers/story-chapter-test-kit.js';
registerChapterTextTests({realm:6,areaId:'shadow',text:SHADOW_QUEST_TEXT,baseline:shadowBaseline,preserve:assertShadowQuestPreservation,reward:924});
