import {SCROLLS} from '../game/scrolls.js';
import {ARTS} from '../game/arts.js';
import {PATHS,ELEMENTS} from '../game/dao-config.js';

export const titleOf=id=>SCROLLS[id]?.name||ARTS[id]?.name||PATHS[id]?.name||ELEMENTS[id]||id;
