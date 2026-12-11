import {validBattleRecords} from './battle-records.js';
import {validateWorkflows} from './workflows.js';
import {validCultivationRecords} from './cultivation-records.js';
import {validEquipmentRecords} from './equipment.js';
import {validResourceDevelopment} from './resources.js';
import {validCompanionDevelopment} from './companions.js';
import {validateProgress} from './progress.js';
import {validateChallenges} from './challenges.js';

export const PHAM_GIOI_VERSION=1;
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
export function ensurePhamGioi(c){
 if(c.phamGioi===undefined)c.phamGioi={version:PHAM_GIOI_VERSION};
 if(!obj(c.phamGioi)||c.phamGioi.version!==PHAM_GIOI_VERSION)throw Error('Dữ liệu phát triển Phàm Giới cần phiên bản tương thích.');
 return c.phamGioi;
}
export function validPhamGioi(c){
 if(c.phamGioi===undefined)return true;
 return obj(c.phamGioi)&&c.phamGioi.version===PHAM_GIOI_VERSION&&validateWorkflows(c)&&validCultivationRecords(c.phamGioi.cultivation)&&validEquipmentRecords(c.phamGioi.equipment)&&validResourceDevelopment(c)&&validCompanionDevelopment(c)&&validateProgress(c)&&validateChallenges(c)&&validBattleRecords(c.phamGioi.combat);
}
