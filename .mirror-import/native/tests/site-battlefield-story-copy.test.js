import {BATTLEFIELD_QUEST_TEXT} from '../dist/game/site-master/battlefield-story-copy.js';
import {battlefieldBaseline,assertBattlefieldQuestPreservation} from './helpers/battlefield-story-contract.js';
import {registerChapterTextTests} from './helpers/story-chapter-test-kit.js';
registerChapterTextTests({realm:8,areaId:'battlefield',text:BATTLEFIELD_QUEST_TEXT,baseline:battlefieldBaseline,preserve:assertBattlefieldQuestPreservation,reward:1132});
