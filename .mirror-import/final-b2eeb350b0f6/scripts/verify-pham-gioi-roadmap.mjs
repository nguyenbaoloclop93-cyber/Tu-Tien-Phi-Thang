#!/usr/bin/env node
// Traceability validation only. This script does not execute gameplay,
// certify UI behavior, alter save files, build a release or publish a Site.
import {readFile, stat} from 'node:fs/promises';
import {dirname, resolve, relative, isAbsolute, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = [
  {path:'docs/PHAM_GIOI_R3_TACTICS.md', count:72, bands:[[1,24],[101,124],[201,224]]},
  {path:'docs/PHAM_GIOI_R3_RESOURCES.md', count:120, bands:[[25,64],[125,164],[225,264]]},
  {path:'docs/PHAM_GIOI_R3_PROGRESS.md', count:48, bands:[[65,72],[81,88],[165,172],[181,188],[265,272],[281,288]]},
  {path:'docs/PHAM_GIOI_R3_CORE.md', count:60, bands:[[73,80],[89,100],[173,180],[189,200],[273,280],[289,300]]}
];
const indexPath = 'docs/PHAM_GIOI_R3_INDEX.md';
const statuses = {
  N:'new behavior in code',
  E:'existing behavior reused',
  A:'adapted to existing systems',
  S:'shared contract with another ID',
  P:'partial implementation',
  D:'mechanism deferred'
};
const expected = new Set(Array.from({length:300},(_,i)=>String(i+1).padStart(3,'0')));
const errors = [];
const checkedPaths = new Set();
const specById = new Map();
const expectedDoc = new Map();
for (const doc of docs) {
  for (const [from,to] of doc.bands) {
    for (let n=from;n<=to;n++) expectedDoc.set(String(n).padStart(3,'0'),doc.path);
  }
}
const fail = message => errors.push(message);
const clean = text => text.replace(/\x60/g,'').replace(/\s+/g,' ').trim();

function tableRows(text, path) {
  const rows = [];
  for (const [offset,line] of text.split(/\r?\n/).entries()) {
    if (!/^\|\s*\d{3}\s*\|/.test(line)) continue;
    const cells = line.split(/(?<!\\)\|/).slice(1).map(s=>s.trim());
    if (cells.at(-1)==='') cells.pop();
    rows.push({id:cells[0],cells,line:offset+1,path});
  }
  return rows;
}
function normalizeStatus(raw,path) {
  if (Object.hasOwn(statuses,raw)) return raw;
  if (path.endsWith('_RESOURCES.md')) {
    const match = /^([NEASPD])(?=$|[\s/+:])/.exec(raw);
    return match?.[1] || null;
  }
  const lower = raw.toLocaleLowerCase('vi');
  if (lower.includes('một phần')) return 'P';
  if (/^(gộp|chung|trùng)/.test(lower)) return 'S';
  if (/^(mới|đã bổ sung)/.test(lower)) return 'N';
  if (/^(điều chỉnh|thích nghi|tích hợp)/.test(lower) || lower.includes('/điều chỉnh')) return 'A';
  if (/^(tái sử dụng|có sẵn)/.test(lower)) return 'E';
  return null;
}
function parseSpec(row) {
  const c=row.cells;
  let title=c[1],raw=c[2];
  const required=row.path.endsWith('_CORE.md')?7:row.path.endsWith('_RESOURCES.md')?3:4;
  if (c.length!==required) fail(row.path+':'+row.line+' has '+c.length+' cells; expected '+required+'.');
  if (row.path.endsWith('_TACTICS.md')) {
    const at=title.lastIndexOf(' — ');
    if (at<0) {
      fail(row.path+':'+row.line+' has no explicit status in the requirement column.');
      raw='';
    } else {
      raw=title.slice(at+3).trim();
      title=title.slice(0,at).trim();
    }
  }
  const status=normalizeStatus(raw||'',row.path);
  if (!status) fail(row.path+':'+row.line+' has unknown status: '+raw);
  if (!title) fail(row.path+':'+row.line+' has an empty requirement.');
  return {id:row.id,title:clean(title),status,path:row.path,line:row.line};
}
async function read(path) {
  try { return await readFile(resolve(root,path),'utf8'); }
  catch (error) { fail(path+': '+error.message); return ''; }
}
async function checkPath(raw,base,{fileOnly=false}={}) {
  const target=raw.split('#')[0];
  if (!target || /^(https?:|mailto:|app:)/.test(target)) return;
  if (target==='undefined' || target==='null' || /\$\{|\.\.\./.test(target)) {
    fail(base+' contains an unresolved path '+raw); return;
  }
  const candidate=resolve(root,base,target);
  const rel=relative(root,candidate);
  if (isAbsolute(target) || rel==='..' || rel.startsWith('..'+sep)) {
    fail('Path escapes repository: '+raw); return;
  }
  const label=rel.split(sep).join('/');
  checkedPaths.add(label);
  try {
    const info=await stat(candidate);
    if (fileOnly && !info.isFile()) fail(label+' must be a file.');
  } catch { fail('Undefined path: '+label); }
}
async function checkDocumentPaths(text,path) {
  const refs=[...text.matchAll(/\x60((?:dist|tests|scripts|docs|server)\/[^\x60\s]+)\x60/g)].map(m=>m[1]);
  for (const ref of refs) await checkPath(ref,'');
  for (const match of text.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)) {
    await checkPath(match[1],dirname(path));
  }
}

const countsByDocument={};
for (const doc of docs) {
  const text=await read(doc.path);
  const rows=tableRows(text,doc.path);
  countsByDocument[doc.path]=rows.length;
  if (rows.length!==doc.count) fail(doc.path+' has '+rows.length+' ID rows; expected '+doc.count+'.');
  for (const row of rows) {
    const parsed=parseSpec(row);
    if (!expected.has(parsed.id)) fail('Out-of-range specification ID '+parsed.id+'.');
    if (expectedDoc.get(parsed.id)!==doc.path) fail('ID '+parsed.id+' is in the wrong specification document.');
    if (specById.has(parsed.id)) fail('Duplicate specification ID '+parsed.id+' in '+doc.path+'.');
    else specById.set(parsed.id,parsed);
  }
  await checkDocumentPaths(text,doc.path);
}
for (const id of expected) if (!specById.has(id)) fail('Missing specification ID '+id+'.');

const indexText=await read(indexPath), indexRows=tableRows(indexText,indexPath), indexIds=new Set();
if (indexRows.length!==300) fail('Index has '+indexRows.length+' rows; expected exactly 300.');
const countsByStatus=Object.fromEntries(Object.keys(statuses).map(key=>[key,0]));
for (const row of indexRows) {
  const [id,title,status,document,sources]=row.cells;
  if (row.cells.length!==5) fail(indexPath+':'+row.line+' must have five columns.');
  if (!expected.has(id)) fail('Out-of-range index ID '+id+'.');
  if (indexIds.has(id)) fail('Duplicate index ID '+id+'.');
  indexIds.add(id);
  if (!Object.hasOwn(statuses,status)) fail('Unknown index status for '+id+': '+status);
  else countsByStatus[status]++;
  const spec=specById.get(id);
  if (spec && clean(title)!==spec.title) fail('Index title differs from its specification for '+id+'.');
  if (spec && status!==spec.status) fail('Index status differs from its specification for '+id+'.');
  const link=/^\[[^\]]+\]\((PHAM_GIOI_R3_[A-Z]+\.md)\)$/.exec(document||'');
  if (!link) fail('ID '+id+' must link to one canonical specification document.');
  else if (spec && 'docs/'+link[1]!==spec.path) fail('Index links '+id+' to the wrong document.');
  const paths=[...(sources||'').matchAll(/\x60((?:dist|tests|scripts|docs|server)\/[^\x60\s]+)\x60/g)].map(m=>m[1]);
  if (!paths.length) fail('ID '+id+' has no concrete source path.');
  for (const path of paths) await checkPath(path,'',{fileOnly:true});
}
for (const id of expected) if (!indexIds.has(id)) fail('Missing index ID '+id+'.');
await checkDocumentPaths(indexText,indexPath);

const reportedCounts=new Map();
for (const match of indexText.matchAll(/^\|([NEASPD])\|(\d+)\|\s*$/gm)) {
  if (reportedCounts.has(match[1])) fail('Duplicate status summary '+match[1]+'.');
  reportedCounts.set(match[1],Number(match[2]));
}
for (const key of Object.keys(statuses)) {
  if (reportedCounts.get(key)!==countsByStatus[key]) fail('Status summary differs from index rows for '+key+'.');
}

if (errors.length) {
  console.error(JSON.stringify({ok:false,errorCount:errors.length,errors},null,2));
  process.exitCode=1;
} else {
  console.log(JSON.stringify({
    ok:true,totalIds:300,specificationRows:specById.size,indexRows:indexRows.length,
    countsByDocument,countsByStatus,statusDefinitions:statuses,
    pathsChecked:checkedPaths.size,
    scope:'Phàm Giới only; no new realms or worlds.',
    note:'Traceability coverage only. Counts are not a claim that 300 runtime features, UI flows or release checks are complete.'
  },null,2));
}
