import {ALTAR_QUEST_TEXT} from '../dist/game/site-master/altar-story-copy.js';
import {altarBaseline,assertAltarQuestPreservation} from './helpers/altar-story-contract.js';
import {registerChapterTextTests} from './helpers/story-chapter-test-kit.js';
registerChapterTextTests({realm:10,areaId:'altar',text:ALTAR_QUEST_TEXT,baseline:altarBaseline,preserve:assertAltarQuestPreservation,reward:1340});
