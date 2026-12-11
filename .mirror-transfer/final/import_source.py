import hashlib, json, os, pathlib, re, subprocess

REPOSITORY='nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang'
BRANCH='development/site-compatible-resume-staging'
PROJECT='appgprj_6b16d2f442848191a03bbc824679735d'
SOURCE='b2eeb350b0f6675836d153400b99c468193ab72f'
TREE='81a235e5020d86802a2e03fbc9dd5d84dbe8e780'
BASE_TREE='564618c47a48682543ddfcad3b0c8bcdcad43d3a'

def git(*args, input=None, env=None):
    return subprocess.check_output(['git',*args],input=input,env=env).decode().strip()

assert os.environ['GITHUB_REPOSITORY']==REPOSITORY
assert os.environ['GITHUB_REF']=='refs/heads/'+BRANCH
head=git('rev-parse','HEAD')
assert head==os.environ['GITHUB_SHA']
manifest=json.loads(pathlib.Path('.mirror-transfer/final/manifest.json').read_text())
assert manifest['source_sha']==SOURCE and manifest['source_tree']==TREE
assert manifest['repository']==REPOSITORY and manifest['staging_branch']==BRANCH
assert manifest['chunk_size']==180000 and len(manifest['chunks'])==45
assert manifest['base_source_tree']==BASE_TREE
assert git('rev-parse',BASE_TREE+'^{tree}')==BASE_TREE
temporary=pathlib.Path(os.environ['RUNNER_TEMP'])
pack=temporary/'ttpt-native-source.pack'
whole=hashlib.sha256(); total=0
with pack.open('wb') as target:
    for index,row in enumerate(manifest['chunks']):
        expected=f'.mirror-transfer/final/b2eeb350b0f6/chunks/{index:04d}.part'
        assert row['index']==index and row['path']==expected and row['offset']==index*manifest['chunk_size']
        path=pathlib.Path(expected)
        assert path.is_file() and not path.is_symlink()
        raw=path.read_bytes()
        assert len(raw)==row['bytes'] and hashlib.sha256(raw).hexdigest()==row['sha256']
        assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==row['git_blob_sha']
        target.write(raw);whole.update(raw);total+=len(raw)
assert total==manifest['pack_bytes'] and whole.hexdigest()==manifest['pack_sha256']
with pack.open('rb') as stream:
    subprocess.run(['git','index-pack','--stdin','--strict'],stdin=stream,check=True)
assert git('rev-parse',TREE+'^{tree}')==TREE
files=git('ls-tree','-r',TREE).splitlines()
assert len(files)==manifest['file_count']==1859
assert json.loads(git('show',TREE+':docs/SITES_RUNTIME_MANIFEST.json'))['runtime_sha256']==manifest['runtime_sha256']
assert json.loads(git('show',TREE+':.openai/hosting.json'))['project_id']==PROJECT
assert json.loads(git('show',TREE+':package.json'))['name']=='tu-tien-phi-thang'
# Import the native source as a nested tree. The job token never creates,
# replaces or removes a root workflow. The connected user's GitHub connector
# can create the final development commit with the exact original TREE later.
# This only runs after destination authorization is resolved; it is not an
# alternative transport or a workaround for a rejected upload.
prefix='.mirror-import/final-b2eeb350b0f6'
assert not git('ls-tree','-r',head,prefix), 'Native import prefix already exists; inspect the previous receipt before retrying'
index_env=os.environ.copy()
index_env['GIT_INDEX_FILE']=str(temporary/'ttpt-native-stage.index')
assert not pathlib.Path(index_env['GIT_INDEX_FILE']).exists()
git('read-tree',head,env=index_env)
git('read-tree','--prefix='+prefix+'/',TREE,env=index_env)
staging_tree=git('write-tree',env=index_env)
assert git('rev-parse',staging_tree+':'+prefix)==TREE
assert not git('diff-tree','--no-commit-id','--name-only','-r',head,staging_tree,'--','.github/workflows')
changed=git('diff-tree','--no-commit-id','--name-only','-r',head,staging_tree).splitlines()
assert len(changed)==len(files) and all(name.startswith(prefix+'/') for name in changed)
message=('Import verified native Tu Tien source for development CI\n\n'
         'Native source: '+SOURCE+'\nNative tree: '+TREE+'\n'
         'All committed runtime, tests, art masters and evidence preserved byte-for-byte.\n'
         'Only the dedicated development staging branch is advanced. No production deployment.\n')
env=os.environ.copy();env.update(GIT_AUTHOR_NAME='github-actions[bot]',GIT_AUTHOR_EMAIL='41898282+github-actions[bot]@users.noreply.github.com',GIT_COMMITTER_NAME='github-actions[bot]',GIT_COMMITTER_EMAIL='41898282+github-actions[bot]@users.noreply.github.com')
commit=subprocess.check_output(['git','commit-tree',staging_tree,'-p',head],input=message.encode(),env=env).decode().strip()
assert re.fullmatch('[0-9a-f]{40}',commit)
assert git('rev-parse',commit+':'+prefix)==TREE
assert git('rev-parse',commit+'^{tree}')==staging_tree
subprocess.run(['git','fsck','--strict','--connectivity-only','--no-reflogs','--no-dangling',commit],check=True)
remote=git('ls-remote','origin','refs/heads/'+BRANCH).split()[0]
assert remote==head, 'Staging branch advanced; no overwrite permitted'
subprocess.run(['git','push','origin',commit+':refs/heads/'+BRANCH],check=True)
assert git('ls-remote','origin','refs/heads/'+BRANCH).split()[0]==commit
receipt={'status':'SOURCE_OBJECTS_IMPORTED','source_sha':SOURCE,'source_tree':TREE,'staging_commit':commit,'staging_tree':staging_tree,'source_prefix':prefix,'root_workflows_unchanged':True,'parent_staging_commit':head,'pack_sha256':whole.hexdigest(),'pack_bytes':total,'file_count':len(files),'branch':BRANCH,'main_changed':False,'production_deployed':False}
(temporary/'ttpt-native-import-receipt.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(json.dumps(receipt))
with open(os.environ['GITHUB_OUTPUT'],'a') as output:
    output.write('import_commit='+commit+'\nsource_tree='+TREE+'\n')
