// Separate processes prevent ESM cache reuse after generated inputs change.
import {execFileSync} from 'node:child_process';
const args=process.argv.includes('--check')?['--check']:[];
function run(script,phase){execFileSync(process.execPath,['scripts/'+script,...args],{stdio:'inherit',timeout:60000,env:{...process.env,...(phase?{TTPT_CATALOG_PHASE:phase}:{})}})}
for(const file of ['generate-world-metadata.mjs','generate-dao-metadata.mjs','generate-trade-raw-metadata.mjs'])run(file);
run('pack-catalog-stores.mjs','base');
run('generate-expansion-metadata.mjs');run('pack-catalog-stores.mjs','expansion');
run('generate-catalog-metadata.mjs');run('pack-catalog-stores.mjs','catalog');
run('generate-items-metadata.mjs');run('pack-catalog-stores.mjs','items');
run('generate-recipe-metadata.mjs');run('pack-catalog-stores.mjs','recipes');
