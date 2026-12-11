// Pure QA gate. No browser, account, storage or server side effect.
export function assertR16SourceBinding(metadata,cfg){
 const expected=cfg.expected||{};
 if(!/^[a-f0-9]{40}$/.test(expected.source||''))throw Error('Exact --expect-source is required before Run.');
 if(!/^[a-f0-9]{64}$/.test(expected.harness||''))throw Error('Exact --expect-harness is required before Run.');
 if(!/^[a-f0-9]{64}$/.test(expected.runtime||''))throw Error('Exact --expect-runtime is required before Run.');
 if(!/^[a-f0-9]{16}$/.test(cfg.runId||'')||cfg.base!=='/site-r4-qa-'+cfg.runId+'/'||!/^[a-f0-9]{64}$/.test(cfg.scope||''))throw Error('A fresh isolated QA namespace is required.');
 if(metadata.gitHead!==expected.source||metadata.harnessSHA256!==expected.harness||metadata.source?.sha256!==expected.runtime)throw Error('Source, harness or direct runtime digest mismatch. Do not Run.');
 if(metadata.runId!==cfg.runId||metadata.runtimePrefix!==cfg.base||metadata.accountScope!==cfg.scope)throw Error('Metadata belongs to a different QA process or namespace.');
 if(metadata.qaTracked!==true||!Array.isArray(metadata.qaDirtyFiles)||metadata.qaDirtyFiles.length)throw Error('QA files must be tracked and unchanged at the requested source.');
 return true;
}
