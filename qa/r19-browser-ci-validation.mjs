// Pure evidence validation. Importing this module never starts a server/browser.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

export function validateR19CiEvidence(evidence,pins={}){
 const failures=[];
 const require=(ok,code,detail)=>{if(!ok)failures.push({code,detail});};
 const {report={},expectedSha,ack={},serverStatus={},peer={},remoteBefore={},remoteAfter={}}=evidence;
 const checks=Array.isArray(report.checks)?report.checks:[];
 require(/^[a-f0-9]{40}$/.test(expectedSha||''),'EXPECTED_HEAD','A full GitHub trigger SHA is required');
 require(pins?.kind==='R19_UNCHANGED_177_BROWSER_SUITE_SOURCE_PINS'&&pins.expectedGroups===177,'PINS','The unchanged R19 source pins are required');
 require(evidence.repository===pins.repository&&evidence.branchRef===pins.branchRef,'REPOSITORY_REF','Only the approved repository and development branch are eligible');
 for(const [label,remote] of [['start',remoteBefore],['end',remoteAfter]])require(remote.sha===expectedSha&&remote.ref===pins.branchRef,'REMOTE_HEAD_'+label,'Remote development HEAD must still equal the tested GitHub SHA');
 for(const label of ['Before','After']){
  require(evidence['gitHead'+label]===expectedSha,'CHECKOUT_HEAD_'+label,'Checkout HEAD changed or differs from GitHub');
  require(evidence['runtimeTree'+label]===pins.runtimeTreeSha,'RUNTIME_TREE_'+label,'The maintained R19 runtime tree changed');
 }
 const expectedFields=Object.keys(pins.requiredSourceHashes||{}).sort();
 const metadata=(value,label)=>{
  require(value&&typeof value==='object','METADATA_'+label,'Missing source metadata');if(!value)return;
  require(value.gitHead===expectedSha,'METADATA_HEAD_'+label,'Source metadata does not belong to the tested GitHub SHA');
  require(same(value.source,pins.runtime),'RUNTIME_HASH_'+label,'Runtime byte hash/file count changed');
  require(same(Object.keys(value).filter(key=>key.endsWith('SHA256')).sort(),expectedFields),'HASH_FIELDS_'+label,'Registered source hash fields changed');
  for(const [key,hash] of Object.entries(pins.requiredSourceHashes||{}))require(value[key]===hash,'SOURCE_PIN_'+label+'_'+key,'A pinned harness or earned fixture changed');
 };
 metadata(evidence.serverMetadataBefore,'server_start');metadata(report.sourceStart,'report_start');metadata(report.sourceEnd,'report_end');metadata(evidence.serverMetadataAfter,'server_end');
 require(report.kind===pins.reportKind&&report.syntheticOnly===true,'REPORT_KIND','A real synthetic R19 browser report is required');
 require(report.sourceSHA===expectedSha,'REPORT_SOURCE','Report source SHA differs from GitHub');
 require(report.status==='PASS','REPORT_STATUS','The browser suite did not pass');
 require(Array.isArray(report.errors)&&report.errors.length===0,'REPORT_ERRORS','The browser report contains runner errors');
 require(report.delta?.expectedGroups===177&&checks.length===177,'GROUP_COUNT','Exactly 177 retained checks must finish');
 require(same(checks.map(row=>row.name),pins.checkNames),'CHECK_ORDER','The original 177 check names/order changed');
 require(checks.every(row=>row.status==='PASS'),'FAILED_CHECKS','At least one browser check failed');
 require(ack.saved===true&&ack.status==='PASS'&&evidence.finalResponseStatus===200,'SAVED_REPORT','The server did not acknowledge a saved passing report');
 require(evidence.rawMatchesDOM===true,'RAW_DOM_MATCH','Saved raw report differs from the rendered final report');
 require(evidence.domStatus==='PASS — 177 passed, 0 failed','DOM_STATUS','The dashboard does not display the complete passing result');
 require(serverStatus.runLease?.state==='FINISHED'&&serverStatus.runLease.runId===report.runLease?.runId&&report.runLease?.claimed===true,'FINISHED_RUN','The exact synthetic run was not finalized');
 require(serverStatus.config?.base===report.runtimePrefix&&serverStatus.config?.runId===report.runLease?.runId,'SERVER_SCOPE','Report and server synthetic scopes differ');
 require(report.origin==='http://127.0.0.1:4173'&&/^\/site-r4-qa-[a-f0-9]{16}\/$/.test(report.runtimePrefix||''),'ORIGIN_SCOPE','Unexpected origin or synthetic prefix');
 require(peer.observedHref===serverStatus.config?.peer&&peer.resolvedURL==='http://127.0.0.1:4173'+serverStatus.config?.peer,'PEER_HREF','The peer must use the actual dashboard link for this run');
 require(peer.topLevel===true&&peer.sharedFreshContext===true&&peer.pageCountBeforeRun===2&&peer.actualURL===peer.resolvedURL,'PEER_PAGE','A real separate top-level peer in the fresh context is required');
 const writer=checks.find(row=>row.name==='Two browser documents: live writer, takeover and stale writer fencing');
 require(writer?.status==='PASS'&&writer.detail?.separateTopLevelTab===true&&writer.detail?.staleWriteBlocked===true&&writer.detail.takeoverEpoch===writer.detail.firstEpoch+1,'PEER_OWNER','Actual writer takeover and stale fencing were not proven');
 const identity=checks.find(row=>row.name==='Fresh nonlegacy synthetic identity and current Save V8 / DB3');
 require(identity?.status==='PASS'&&identity.detail?.saveVersion===8&&identity.detail?.databaseVersion===3,'SAVE_DATABASE_CONTRACT','Save V8 / DB3 fresh-scope check did not pass');
 require(evidence.freshBrowserContext===true&&evidence.chromiumSandbox===true&&evidence.extraLaunchArguments===0,'BROWSER_CONTEXT','A fresh sandboxed CI browser without added flags is required');
 require(evidence.workingTreeBefore===true&&evidence.workingTreeAfter===true&&Object.keys(evidence.driverHashesBefore||{}).length===5&&Object.values(evidence.driverHashesBefore||{}).every(value=>/^[a-f0-9]{64}$/.test(value))&&same(evidence.driverHashesBefore,evidence.driverHashesAfter),'DRIVER_SOURCE_STABLE','Measured sources or CI driver changed during the run');
 return {kind:'R19_HOSTED_CI_BROWSER_ACCEPTANCE',status:failures.length?'FAIL':'PASS',expectedSha,checks:checks.length,passed:checks.filter(row=>row.status==='PASS').length,failed:checks.filter(row=>row.status==='FAIL').length,failures,
  environment:'GitHub Actions hosted Chrome, fresh synthetic context and two top-level tabs',
  limitations:['This is hosted CI execution of the unchanged 177-group suite, not a successful replay in the previously failing cloud-interactive profile.','The existing harness limitations remain: synthetic provisioned fixtures, iframe CSS viewports, controlled rollback/outage cases and no player account or provider identity.','This browser result alone is not an instruction to update Beta, main, STABLE or the official Site.']};
}
