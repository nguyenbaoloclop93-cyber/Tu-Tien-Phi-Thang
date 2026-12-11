import {EMBER_QUEST_TEXT} from '../dist/game/site-master/ember-story-copy.js';
import {emberBaseline,assertEmberQuestPreservation} from './helpers/ember-story-contract.js';
import {registerChapterTextTests} from './helpers/story-chapter-test-kit.js';
registerChapterTextTests({realm:4,areaId:'ember',text:EMBER_QUEST_TEXT,baseline:emberBaseline,preserve:assertEmberQuestPreservation,reward:716});
