from pathlib import Path
import subprocess,sys

repo=Path('/workspace/scratch/1f6a0ee39d00/site-compatible-r18')
region,source=sys.argv[1:]
assert region in ['sea','battlefield','abyss','altar']
file='dist/game/site-master/campaign-catalog.js'
def git(*args):
 return subprocess.check_output(['git',*args],cwd=repo,text=True)
assert git('rev-parse','CHERRY_PICK_HEAD').strip()==source
assert set(git('diff','--name-only','--diff-filter=U').splitlines())=={file}
old=git('show',f'{source}^:{file}')
incoming=git('show',f'{source}:{file}')
name='with'+region.title()+'SideQuestText'
statement="import {"+name+"} from './"+region+"-side-story-copy.js';\n"
wrapper='.map('+name+')'
assert incoming.count(statement)==1
if incoming.count(wrapper)==1:
 assert incoming.replace(statement,'',1).replace(wrapper,'',1)==old, 'Incoming catalog has unexpected edits'
else:
 old_line=next(line for line in old.splitlines() if line.startswith('export const CAMPAIGN_QUESTS='))
 assert old_line.count('.map(q=>Object.freeze(')==1 and old_line.endswith(';')
 nested=old_line.replace('.map(q=>Object.freeze(','.map(q=>Object.freeze('+name+'(',1)[:-1]+');'
 assert incoming==statement+old.replace(old_line,nested,1), 'Unexpected nested presentation wrapper'
ours=git('show','HEAD:'+file)
assert name not in ours
anchor="import {AREAS,ENEMIES} from '../world.js';"
assert ours.count(anchor)==1
prefix='Object.freeze([...extras,...side]'
assert ours.count(prefix)==1
merged=ours.replace(anchor,statement+anchor,1).replace(prefix,prefix+wrapper,1)
assert not any(line.startswith(('<<<<<<<','=======','>>>>>>>')) for line in merged.splitlines())
(repo/file).write_text(merged)
print('Resolved only reviewed',region,'import and wrapper; all existing catalog bytes retained.')
