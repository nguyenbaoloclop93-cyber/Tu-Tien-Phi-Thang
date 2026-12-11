// The established public path always exposes fully materialized ordinary data.
import {AREAS,ENEMIES,materializeWorld} from './world-store.js';
materializeWorld();
export {AREAS,ENEMIES};
