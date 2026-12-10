from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json,urllib.request,hashlib,datetime

root=Path(__file__).resolve().parent
manifest=json.loads((root/'runtime/runtime/build-manifest.json').read_text())
origin='https://tu-tien-phi-thang-beta.vercel.app/'
started=datetime.datetime.now(datetime.timezone.utc).isoformat()
def check(item):
 path,expected=item
 relative=path.removeprefix('dist/')
 request=urllib.request.Request(origin+relative,headers={'Cache-Control':'no-cache','User-Agent':'TTPT-release-verifier/1.0'})
 try:
  with urllib.request.urlopen(request,timeout=30) as response:
   data=response.read();status=response.status;url=response.url
   mime=response.headers.get('Content-Type','');cache=response.headers.get('x-vercel-cache')
  sha=hashlib.sha256(data).hexdigest()
  return {'path':relative,'status':status,'url':url,'content_type':mime,'bytes':len(data),'sha256':sha,'expected_bytes':expected['bytes'],'expected_sha256':expected['sha256'],'pass':status==200 and len(data)==expected['bytes'] and sha==expected['sha256'],'cache':cache}
 except Exception as error:return {'path':relative,'pass':False,'error':str(error)}
items=[(p,v) for p,v in manifest['outputs'].items() if p.startswith('dist/')]
with ThreadPoolExecutor(max_workers=8) as pool:results=list(pool.map(check,items))
report={'schema':'ttpt-beta-public-assets-v1','source_sha':manifest['sourceCommit'],'deployment_id':'dpl_2TxbW8q15xcKbtjhcf5Msb4rE8vR','url':origin,'expected_client_sha256':manifest['clientSha256'],'method':'Unauthenticated HTTPS GET of exact public paths with normal TLS verification; compare full response bytes against verified CI compiled manifest. No player storage accessed.','started_at':started,'finished_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'passed':sum(x['pass'] for x in results),'failed':sum(not x['pass'] for x in results),'assets':results}
out=root/'evidence/beta-public-assets.json';out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='assets'}))
if report['failed']:
 print(json.dumps([x for x in results if not x['pass']],ensure_ascii=False));raise SystemExit(1)
