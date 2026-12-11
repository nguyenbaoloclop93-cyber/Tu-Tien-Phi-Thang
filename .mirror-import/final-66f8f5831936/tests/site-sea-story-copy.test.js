import {SEA_QUEST_TEXT} from '../dist/game/site-master/sea-story-copy.js';
import {seaBaseline,assertSeaQuestPreservation} from './helpers/sea-story-contract.js';
import {registerChapterTextTests} from './helpers/story-chapter-test-kit.js';
registerChapterTextTests({realm:7,areaId:'sea',text:SEA_QUEST_TEXT,baseline:seaBaseline,preserve:assertSeaQuestPreservation,reward:1028});
