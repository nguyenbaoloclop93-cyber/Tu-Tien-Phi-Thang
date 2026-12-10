import path from 'node:path';
import {validateRuntime} from './client-artifact.mjs';
const projectRoot=path.resolve('.');
const {manifest,publicFiles}=await validateRuntime(projectRoot);
console.log(JSON.stringify({status:'PASS',sourceCommit:manifest.sourceCommit,canonicalSha256:manifest.source.sha256,compiledClientSha256:manifest.clientSha256,compiler:manifest.compiler,publicAssets:publicFiles.size}));
