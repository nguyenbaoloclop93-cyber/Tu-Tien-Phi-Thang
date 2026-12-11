"""Import the exact pinned R22 source under a dedicated staging prefix only."""
import hashlib
import json
import os
import pathlib
import re
import subprocess

PIN = {'repository': 'nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang', 'staging_branch': 'development/site-compatible-r22-ci-import', 'source_sha': '8437fa8009ab2da457a3d147fe441408db742111', 'source_tree': 'c4f450316cd47998fe05b0226d8a51bfd39cc65d', 'base_source_tree': '81a235e5020d86802a2e03fbc9dd5d84dbe8e780', 'source_prefix': '.mirror-import/r22-8437fa8009ab', 'file_count': 2002, 'files_sha256': 'd62f4c4b2a8ad86034dfeb9ec52bef6d59a802a5e757177d655564b992f5996a', 'runtime_sha256': '79b561f0829ddf30ef1d84985285b008866dcbc3cadec01dc10ef6d9a6cc2e11', 'project_id': 'appgprj_6b16d2f442848191a03bbc824679735d', 'package_name': 'tu-tien-phi-thang', 'chunk_size': 180000, 'transfer_prefix': '.mirror-transfer/r22-8437fa8009ab', 'staging_base': '1584b468dd16b5668a23f081e35429e7fb111307', 'manifest_sha256': '811fa829274f6c177e083c294979bf5300eacfd68a14e24f55db13e30d7208e2'}

def require(ok, message):
    if not ok:
        raise RuntimeError(message)

def git(*args, input=None, env=None):
    return subprocess.check_output(['git', *args], input=input, env=env)

def value(*args, **kwargs):
    return git(*args, **kwargs).decode().strip()

def sha256(data):
    return hashlib.sha256(data).hexdigest()

def git_blob_sha(data):
    return hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()

require(os.environ.get('GITHUB_REPOSITORY') == PIN['repository'], 'Wrong repository')
require(os.environ.get('GITHUB_REF') == 'refs/heads/' + PIN['staging_branch'], 'Wrong staging branch')
head = value('rev-parse', 'HEAD')
require(head == os.environ.get('GITHUB_SHA'), 'Checkout differs from the triggering commit')
subprocess.run(['git', 'merge-base', '--is-ancestor', PIN['staging_base'], head], check=True)
require(value('rev-parse', PIN['base_source_tree'] + '^{tree}') == PIN['base_source_tree'], 'Missing pinned reuse tree')

manifest_path = pathlib.Path(PIN['transfer_prefix']) / 'manifest.json'
manifest_raw = manifest_path.read_bytes()
require(sha256(manifest_raw) == PIN['manifest_sha256'], 'Transfer manifest changed')
manifest = json.loads(manifest_raw)
for key in ['repository', 'staging_branch', 'source_sha', 'source_tree', 'base_source_tree', 'source_prefix', 'file_count', 'files_sha256', 'runtime_sha256', 'package_name', 'project_id', 'chunk_size']:
    require(manifest[key] == PIN[key], 'Manifest pin changed: ' + key)

temporary = pathlib.Path(os.environ['RUNNER_TEMP'])
pack_path = temporary / ('ttpt-r22-' + PIN['source_sha'][:12] + '.pack')
require(not pack_path.exists(), 'Unexpected pre-existing pack')
whole = hashlib.sha256()
total = 0
with pack_path.open('xb') as output:
    for index, row in enumerate(manifest['chunks']):
        expected_path = PIN['transfer_prefix'] + '/chunks/' + f'{index:04d}.part'
        require(row['index'] == index and row['offset'] == index * PIN['chunk_size'], 'Chunk index/offset changed')
        require(row['path'] == expected_path, 'Chunk path changed')
        path = pathlib.Path(expected_path)
        require(path.is_file() and not path.is_symlink(), 'Chunk is not a regular file')
        raw = path.read_bytes()
        require(len(raw) == row['bytes'] and 0 < len(raw) <= PIN['chunk_size'], 'Chunk size changed')
        require(sha256(raw) == row['sha256'] and git_blob_sha(raw) == row['git_blob_sha'], 'Chunk content changed')
        output.write(raw)
        whole.update(raw)
        total += len(raw)
require(total == manifest['pack_bytes'] and whole.hexdigest() == manifest['pack_sha256'], 'Pack bytes/hash changed')
require(pack_path.read_bytes()[:4] == b'PACK', 'Invalid pack header')
with pack_path.open('rb') as stream:
    subprocess.run(['git', 'index-pack', '--stdin', '--strict'], stdin=stream, check=True)

tree = PIN['source_tree']
require(value('rev-parse', tree + '^{tree}') == tree, 'Source tree does not match the pinned native tree')
files_raw = git('ls-tree', '-r', '-z', tree)
files = [line for line in files_raw.split(b'\0') if line]
require(len(files) == PIN['file_count'] and sha256(files_raw) == PIN['files_sha256'], 'Full source paths/modes/blob identities changed')
require(json.loads(git('show', tree + ':docs/SITES_RUNTIME_MANIFEST.json'))['runtime_sha256'] == PIN['runtime_sha256'], 'Runtime manifest changed')
require(json.loads(git('show', tree + ':.openai/hosting.json'))['project_id'] == PIN['project_id'], 'Wrong existing Site project')
require(json.loads(git('show', tree + ':package.json'))['name'] == PIN['package_name'], 'Wrong project package')

# Only add a new nested copy of the verified tree. The job token does not write
# root workflows or the final CI branch. That exact-tree commit is made later
# by the connected user's approved GitHub tool after the receipt is verified.
prefix = PIN['source_prefix']
require(not git('ls-tree', '-r', '-z', head, prefix), 'Source prefix already exists; inspect the previous receipt')
index_env = os.environ.copy()
index_file = temporary / ('ttpt-r22-' + PIN['source_sha'][:12] + '.index')
require(not index_file.exists(), 'Unexpected pre-existing temporary index')
index_env['GIT_INDEX_FILE'] = str(index_file)
git('read-tree', head, env=index_env)
git('read-tree', '--prefix=' + prefix + '/', tree, env=index_env)
staging_tree = value('write-tree', env=index_env)
require(value('rev-parse', staging_tree + ':' + prefix) == tree, 'Nested source tree differs')
require(not git('diff-tree', '--no-commit-id', '--name-only', '-r', '-z', head, staging_tree, '--', '.github/workflows'), 'Root workflows changed during import')
changed = [name for name in git('diff-tree', '--no-commit-id', '--name-only', '-r', '-z', head, staging_tree).split(b'\0') if name]
require(len(changed) == len(files) and all(name.startswith((prefix + '/').encode()) for name in changed), 'Import changed paths outside its new source prefix')

message = ('Import exact verified native R22 source objects for development CI\n\n'
           'Native source: ' + PIN['source_sha'] + '\nNative tree: ' + tree + '\n'
           'All committed files, modes, tests, masters and evidence retained byte-for-byte.\n'
           'Only the dedicated R22 development staging branch is advanced. This importer calls no deployment command; provider hooks are outside its assessment.\n')
env = os.environ.copy()
env.update(GIT_AUTHOR_NAME='github-actions[bot]', GIT_AUTHOR_EMAIL='41898282+github-actions[bot]@users.noreply.github.com', GIT_COMMITTER_NAME='github-actions[bot]', GIT_COMMITTER_EMAIL='41898282+github-actions[bot]@users.noreply.github.com')
commit = value('commit-tree', staging_tree, '-p', head, input=message.encode(), env=env)
require(bool(re.fullmatch('[0-9a-f]{40}', commit)), 'Invalid import commit ID')
require(value('rev-parse', commit + ':' + prefix) == tree, 'Committed nested source differs')
require(value('rev-parse', commit + '^{tree}') == staging_tree, 'Committed staging tree differs')
subprocess.run(['git', 'fsck', '--strict', '--connectivity-only', '--no-reflogs', '--no-dangling', commit], check=True)
remote = value('ls-remote', 'origin', 'refs/heads/' + PIN['staging_branch']).split()
require(remote and remote[0] == head, 'Staging branch advanced; no overwrite permitted')
subprocess.run(['git', 'push', 'origin', commit + ':refs/heads/' + PIN['staging_branch']], check=True)
require(value('ls-remote', 'origin', 'refs/heads/' + PIN['staging_branch']).split()[0] == commit, 'Import push was not observed')

receipt = {'status': 'SOURCE_OBJECTS_IMPORTED', 'repository': PIN['repository'], 'source_sha': PIN['source_sha'], 'source_tree': tree, 'runtime_sha256': PIN['runtime_sha256'], 'file_count': len(files), 'files_sha256': PIN['files_sha256'], 'staging_commit': commit, 'staging_tree': staging_tree, 'parent_staging_commit': head, 'source_prefix': prefix, 'staging_branch': PIN['staging_branch'], 'root_workflows_unchanged': True, 'pack_sha256': whole.hexdigest(), 'pack_bytes': total, 'final_ci_branch_written': False, 'deployment_command_invoked': False, 'provider_deployment_hooks_assessed': False}
(temporary / 'ttpt-r22-import-receipt.json').write_text(json.dumps(receipt, indent=2) + '\n')
print(json.dumps(receipt))
with open(os.environ['GITHUB_OUTPUT'], 'a') as output:
    output.write('import_commit=' + commit + '\nsource_tree=' + tree + '\n')
