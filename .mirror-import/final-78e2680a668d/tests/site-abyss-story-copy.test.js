import {ABYSS_QUEST_TEXT} from '../dist/game/site-master/abyss-story-copy.js';
import {abyssBaseline,assertAbyssQuestPreservation} from './helpers/abyss-story-contract.js';
import {registerChapterTextTests} from './helpers/story-chapter-test-kit.js';
registerChapterTextTests({realm:9,areaId:'abyss',text:ABYSS_QUEST_TEXT,baseline:abyssBaseline,preserve:assertAbyssQuestPreservation,reward:1236});
