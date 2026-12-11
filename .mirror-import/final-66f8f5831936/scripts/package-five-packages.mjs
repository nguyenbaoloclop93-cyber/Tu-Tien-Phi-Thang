import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

// Packages are exported from immutable Git objects. No build, checkout, reset,
// credential lookup, deployment helper, or working-tree copy runs here.
const MANIFEST_PATH = 'docs/PHAM_GIOI_R3_FIVE_PACKAGES.json';
const PACKAGE_IDS = ['A', 'B', 'C', 'D', 'E'];
const sha256 = data => createHash('sha256').update(data).digest('hex');
const fail = message => { throw new Error(message); };
const object = value => !!value && typeof value === 'object' && !Array.isArray(value);
const gitEnv = {...process.env, GIT_OPTIONAL_LOCKS:'0', GIT_NO_REPLACE_OBJECTS:'1', GIT_ATTR_NOSYSTEM:'1'};
const git = (args, cwd) => execFileSync('git', ['--literal-pathspecs', ...args], {
  cwd, env:gitEnv, stdio:['pipe', 'pipe', 'pipe'], maxBuffer:256 * 1024 * 1024
});
const cleanText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max && !/[\u0000-\u001f\u007f]/.test(value);

function parseArgs(args) {
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) return {help:true};
  const result = {commit:null, outputDir:null}, seen = new Set();
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i], value = args[i + 1];
    if (!['--output-dir', '--commit'].includes(key) || seen.has(key) || !value) fail('Use --output-dir <absolute-path> [--commit <40-hex-SHA>].');
    seen.add(key);
    if (key === '--output-dir') result.outputDir = value;
    else result.commit = value;
  }
  if (!result.outputDir || !path.isAbsolute(result.outputDir)) fail('--output-dir must be an absolute path outside the checkout.');
  if (result.commit !== null && !/^[0-9a-f]{40}$/i.test(result.commit)) fail('--commit must be a complete 40-character commit SHA; omit it to use HEAD.');
  return result;
}

function safePath(file) {
  return typeof file === 'string' && file.length > 0 && file.length <= 4096 &&
    !/[\\\u0000-\u001f\u007f]/.test(file) && !path.posix.isAbsolute(file) &&
    !/^[A-Za-z]:/.test(file) && file.split('/').every(part => part && part !== '.' && part !== '..');
}

function exclusionReason(file, mode) {
  if (!safePath(file)) return 'unsafe-path';
  if (!['100644', '100755'].includes(mode)) return 'not-a-regular-file';
  const parts = file.toLowerCase().split('/'), base = parts.at(-1);
  if (parts.some(part => ['.git', '.hg', '.svn', 'node_modules', '.venv', 'venv', '__pycache__', '.cache', '.wrangler', '.vercel', 'coverage', 'test-results', 'playwright-report', 'qa-accounts', 'qa_accounts'].includes(part))) return 'local-or-private-directory';
  if (/^(?:\.env(?:\.|$)|\.dev\.vars(?:\.|$)|credentials?(?:[._-]|$)|secrets?(?:[._-]|$)|id_(?:rsa|dsa|ecdsa|ed25519)(?:\.|$))/.test(base) || /\.(?:pem|key|p12|pfx|keystore)$/.test(base)) return 'credential-file';
  if (parts.includes('secrets') || parts.includes('credentials') || /(?:^|\/)(?:qa[-_](?:accounts?|saves?|characters?|state)|storage[-_]state|session[-_]state)(?:[._/-]|$)/i.test(file) || /(?:^|\/)qa\/(?:accounts?|saves?|characters?|state)(?:[._/-]|$)/i.test(file) || /^dist\/qa(?:[-./]|$)/i.test(file)) return 'qa-or-account-state';
  return null;
}

function prospectiveRealPath(file) {
  const rest = [];
  let existing = path.resolve(file);
  while (!fs.existsSync(existing)) {
    const parent = path.dirname(existing);
    if (parent === existing) fail('Cannot resolve the output directory.');
    rest.unshift(path.basename(existing)); existing = parent;
  }
  return path.join(fs.realpathSync(existing), ...rest);
}

function validateManifest(manifest, entries) {
  if (!object(manifest) || !/^[A-Za-z0-9][A-Za-z0-9.-]{0,100}$/.test(manifest.release_id || '') ||
      !/^\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]+)?$/.test(manifest.application_version || '') ||
      !/^[0-9a-f]{40}$/i.test(manifest.baseline_commit || '')) fail('Manifest release_id, application_version or baseline_commit is invalid.');
  if (!Array.isArray(manifest.packages) || manifest.packages.length !== 5) fail('The manifest must contain exactly five packages A–E.');
  const ids = new Set(), packages = new Set();
  for (const item of manifest.packages) {
    if (!object(item) || !PACKAGE_IDS.includes(item.id) || packages.has(item.id) || !cleanText(item.name, 200) || !cleanText(item.description, 4000)) fail('Each package must have a unique A–E ID, name and description.');
    packages.add(item.id);
    if (!Array.isArray(item.ids) || !item.ids.length) fail(`Package ${item.id} has no roadmap IDs.`);
    for (const id of item.ids) {
      if (typeof id !== 'string' || !/^\d{3}$/.test(id) || Number(id) < 1 || Number(id) > 300 || ids.has(id)) fail(`Package ${item.id} has an invalid or duplicate roadmap ID.`);
      ids.add(id);
    }
    if (!Array.isArray(item.requires) || new Set(item.requires).size !== item.requires.length || item.requires.some(id => !PACKAGE_IDS.includes(id) || id === item.id)) fail(`Package ${item.id} has invalid dependencies.`);
    if (!Array.isArray(item.files) || !item.files.length || new Set(item.files).size !== item.files.length) fail(`Package ${item.id} must list unique, exact file paths.`);
    for (const file of item.files) {
      if (!safePath(file) || ['PACKAGE.json', 'README.md'].includes(file)) fail(`Package ${item.id} has an unsafe or reserved file path.`);
      const row = entries.get(file);
      if (!row) fail(`Package ${item.id}: committed file is missing: ${file}`);
      const excluded = exclusionReason(file, row.mode);
      if (excluded) fail(`Package ${item.id}: file cannot be packaged (${excluded}): ${file}`);
    }
  }
  if (ids.size !== 65) fail(`Expected 65 unique roadmap IDs; found ${ids.size}.`);
  return [...manifest.packages].sort((a, b) => a.id.localeCompare(b.id));
}

const ZIP_WRITER = `import json, sys, zipfile, datetime
config = json.load(sys.stdin)
dt = datetime.datetime.fromtimestamp(config['timestamp'], datetime.timezone.utc)
dt = max(datetime.datetime(1980, 1, 1, tzinfo=datetime.timezone.utc), min(dt, datetime.datetime(2107, 12, 31, 23, 59, 58, tzinfo=datetime.timezone.utc)))
stamp = (dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second)
for archive in config['archives']:
    with zipfile.ZipFile(archive['output'], 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for row in sorted(archive['files'], key=lambda r: r['path']):
            info = zipfile.ZipInfo(row['path'], date_time=stamp)
            info.create_system = 3
            info.external_attr = int(row['mode'], 8) << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            with open(row['input'], 'rb') as src:
                z.writestr(info, src.read(), compresslevel=9)
`;
const ZIP_VERIFY = `import hashlib, json, sys, zipfile
config = json.load(sys.stdin)
with zipfile.ZipFile(config['path']) as z:
    files = [r for r in z.infolist() if not r.is_dir()]
    names = [r.filename for r in files]
    expected = config['files']
    if len(names) != len(set(names)) or set(names) != set(expected):
        raise ValueError('Source archive paths differ from the allowed committed files; check export-ignore attributes.')
    for row in files:
        if hashlib.sha256(z.read(row)).hexdigest() != expected[row.filename]:
            raise ValueError('Source archive bytes differ from the committed blob; check export-subst attributes: ' + row.filename)
`;

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) { console.log('Usage: node scripts/package-five-packages.mjs --output-dir <absolute-path> [--commit <40-hex-SHA>]\nRun from the checkout. Default commit: HEAD. Requires Git, Node.js and Python 3.'); return; }
  const repo = fs.realpathSync(git(['rev-parse', '--show-toplevel'], process.cwd()).toString().trim());
  const output = prospectiveRealPath(args.outputDir), relative = path.relative(repo, output);
  if (!relative || !relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative)) fail('Output must be outside the repository; this command never writes into the checkout.');
  if (fs.existsSync(output) && !fs.statSync(output).isDirectory()) fail('Output path is not a directory.');
  const commit = git(['rev-parse', '--verify', (args.commit?.toLowerCase() || 'HEAD') + '^{commit}'], repo).toString().trim();
  if (!/^[0-9a-f]{40}$/.test(commit) || args.commit && commit !== args.commit.toLowerCase()) fail('The selected SHA is not a commit object.');
  const entries = new Map();
  for (const line of git(['ls-tree', '-r', '-z', '--full-tree', commit], repo).toString('utf8').split('\0').filter(Boolean)) {
    const match = /^(\d{6}) (blob|commit) ([0-9a-f]{40})\t([\s\S]+)$/.exec(line);
    if (!match) fail('Cannot read a committed tree entry.');
    entries.set(match[4], {mode:match[1], type:match[2], blob:match[3]});
  }
  const manifestRow = entries.get(MANIFEST_PATH);
  if (!manifestRow || !['100644', '100755'].includes(manifestRow.mode)) fail(`Commit ${commit} does not contain a regular ${MANIFEST_PATH}. Commit the manifest before packaging.`);
  const manifestBytes = git(['cat-file', 'blob', manifestRow.blob], repo);
  let manifest;
  try { manifest = JSON.parse(manifestBytes.toString('utf8')); } catch { fail('The committed package manifest is not valid JSON.'); }
  const packages = validateManifest(manifest, entries);
  const baseline = git(['rev-parse', '--verify', manifest.baseline_commit.toLowerCase() + '^{commit}'], repo).toString().trim();
  if (baseline !== manifest.baseline_commit.toLowerCase()) fail('baseline_commit must identify a commit object.');
  try { git(['merge-base', '--is-ancestor', baseline, commit], repo); } catch { fail('The selected commit does not descend from baseline_commit.'); }
  const timestamp = Number(git(['show', '-s', '--format=%ct', commit], repo).toString().trim());
  if (!Number.isSafeInteger(timestamp) || timestamp < 0) fail('Invalid commit timestamp.');
  const sourceName = manifest.release_id + '-source.zip';
  const names = [...packages.map(p => manifest.release_id + '-package-' + p.id + '.zip'), sourceName, 'ARTIFACTS.json', 'SHA256SUMS'];
  for (const name of names) if (fs.existsSync(path.join(output, name))) fail(`Refusing to overwrite an existing artifact: ${name}`);
  const excluded = [], safeFiles = [], blobs = new Map(), fileInfo = new Map();
  for (const [file, row] of [...entries].sort(([a], [b]) => a.localeCompare(b))) {
    const reason = exclusionReason(file, row.mode);
    if (reason) { excluded.push({path:file, reason}); continue; }
    const data = blobs.get(row.blob) || git(['cat-file', 'blob', row.blob], repo);
    // Refuse obvious key/token material without printing its contents. Account
    // databases and credentials are never read from the working tree or browser.
    if (!data.includes(0)) {
      const text = data.toString('utf8');
      if (/-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----/.test(text) || /\bgh[pousr]_[A-Za-z0-9]{36,}\b/.test(text) || /\bgithub_pat_[A-Za-z0-9_]{40,}\b/.test(text)) fail(`Credential-like material in a committed source file; no archives written: ${file}`);
    }
    blobs.set(row.blob, data); safeFiles.push(file);
    fileInfo.set(file, {path:file, mode:row.mode, blob:row.blob, bytes:data.length, sha256:sha256(data)});
  }
  fs.mkdirSync(output, {recursive:true});
  const staging = fs.mkdtempSync(path.join(output, '.package-staging-')), installed = [];
  try {
    const objects = path.join(staging, 'objects'); fs.mkdirSync(objects);
    for (const [blob, bytes] of blobs) fs.writeFileSync(path.join(objects, blob), bytes, {flag:'wx'});
    const archiveJobs = [], records = [];
    for (const item of packages) {
      const name = manifest.release_id + '-package-' + item.id + '.zip';
      const files = item.files.slice().sort().map(file => fileInfo.get(file));
      const metadata = {schema_version:1, kind:'integrated-release-component', standalone_deploy:false, release_id:manifest.release_id, application_version:manifest.application_version, commit, baseline_commit:baseline, package_id:item.id, name:item.name, description:item.description, ids:item.ids, requires:item.requires, source_archive:sourceName, source_manifest:{path:MANIFEST_PATH, blob:manifestRow.blob, sha256:sha256(manifestBytes)}, files};
      const metaPath = path.join(staging, item.id + '-PACKAGE.json'), readmePath = path.join(staging, item.id + '-README.md');
      fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2) + '\n', {flag:'wx'});
      fs.writeFileSync(readmePath, '# Gói ' + item.id + ' — ' + item.name + '\n\n' + item.description + '\n\n' +
        '- Bản ghép: ' + manifest.release_id + ' (ứng dụng ' + manifest.application_version + ').\n' +
        '- Commit nguồn: `' + commit + '`.\n- Commit nền: `' + baseline + '`.\n' +
        '- ID: ' + item.ids.join(', ') + '.\n- Phụ thuộc được khai báo: ' + (item.requires.length ? item.requires.join(', ') : 'không có gói riêng nào') + '.\n\n' +
        'Đây là thành phần của bản ghép A–E, chưa phải gói deploy riêng. Phụ thuộc còn bao gồm nền Site và các điểm tích hợp chung của cùng commit. Không triển khai riêng ZIP này. Dùng `' + sourceName + '` để lấy toàn bộ nguồn của bản ghép, chạy kiểm thử/build rồi dùng quy trình phát hành Site đã được duyệt.\n\n' +
        '`PACKAGE.json` ghi SHA blob, SHA-256 và kích thước từng file. File nguồn được lấy nguyên byte từ Git commit đã ghi, không lấy thay đổi chưa commit. README này và PACKAGE.json là metadata đóng gói. Gói không chứa tài khoản QA, dữ liệu trình duyệt hoặc tiến trình người chơi.\n', {flag:'wx'});
      archiveJobs.push({output:path.join(staging, name), files:[...files.map(file => ({path:file.path, mode:file.mode, input:path.join(objects, file.blob)})), {path:'PACKAGE.json', mode:'100644', input:metaPath}, {path:'README.md', mode:'100644', input:readmePath}]});
      records.push({id:item.id, name:item.name, ids:item.ids, requires:item.requires, file:name, source_files:files.length});
    }
    execFileSync('python3', ['-c', ZIP_WRITER], {input:JSON.stringify({timestamp, archives:archiveJobs}), stdio:['pipe', 'pipe', 'pipe']});
    const prefix = manifest.release_id + '-source/';
    git(['-c', 'core.attributesFile=/dev/null', 'archive', '--format=zip', '--prefix=' + prefix, '--output=' + path.join(staging, sourceName), commit, '--', ...safeFiles], repo);
    execFileSync('python3', ['-c', ZIP_VERIFY], {input:JSON.stringify({path:path.join(staging, sourceName), files:Object.fromEntries(safeFiles.map(file => [prefix + file, fileInfo.get(file).sha256]))}), stdio:['pipe', 'pipe', 'pipe']});
    const describe = file => { const bytes = fs.readFileSync(path.join(staging, file)); return {file, bytes:bytes.length, sha256:sha256(bytes)}; };
    const packageArtifacts = records.map(row => ({...row, ...describe(row.file)}));
    const fullSource = {...describe(sourceName), method:'git archive', prefix, source_files:safeFiles.length};
    const artifacts = {schema_version:1, release_id:manifest.release_id, application_version:manifest.application_version, commit, baseline_commit:baseline, commit_at:new Date(timestamp * 1000).toISOString(), unique_roadmap_ids:65, source_manifest:{path:MANIFEST_PATH, blob:manifestRow.blob, sha256:sha256(manifestBytes)}, packages:packageArtifacts, full_source:fullSource, excluded_committed_files:excluded, checksums_file:'SHA256SUMS', policy:'Only regular files from the selected commit; no working-tree files, symlinks, submodules, dependency directories, credential files or QA/account state. Components require the integrated source release.'};
    fs.writeFileSync(path.join(staging, 'ARTIFACTS.json'), JSON.stringify(artifacts, null, 2) + '\n', {flag:'wx'});
    const checksummed = [...packageArtifacts, fullSource, describe('ARTIFACTS.json')];
    fs.writeFileSync(path.join(staging, 'SHA256SUMS'), checksummed.map(row => row.sha256 + '  ' + row.file).join('\n') + '\n', {flag:'wx'});
    for (const name of names) { const destination = path.join(output, name); fs.linkSync(path.join(staging, name), destination); installed.push(destination); }
    console.log(JSON.stringify({commit, release_id:manifest.release_id, output_dir:output, packages:5, roadmap_ids:65, artifacts:names, excluded_committed_files:excluded.length}, null, 2));
  } catch (error) {
    for (const file of installed) fs.rmSync(file, {force:true});
    throw error;
  } finally { fs.rmSync(staging, {recursive:true, force:true}); }
}

try { main(); } catch (error) { console.error('Packaging failed: ' + error.message); process.exitCode = 1; }
