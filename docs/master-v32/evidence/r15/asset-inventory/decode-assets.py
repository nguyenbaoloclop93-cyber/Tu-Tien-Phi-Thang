from pathlib import Path
import hashlib,json,re,sys,xml.etree.ElementTree as ET
from PIL import Image,features

ROOT=Path(sys.argv[1])
OUT=Path(sys.argv[2])
def sha(data):return hashlib.sha256(data).hexdigest()
inventory=json.loads((OUT/'R15_RUNTIME_ASSET_INVENTORY.json').read_text())
svg_rows=[];image_rows=[];errors=[]
for row in inventory['physicalFiles']:
    p=ROOT/row['path'];data=p.read_bytes();ext=row['extension']
    if ext=='svg':
        text=data.decode('utf-8');issues=[]
        if re.search(r'<!DOCTYPE|<!ENTITY|<\?xml-stylesheet',text,re.I):issues.append('doctype/entity/stylesheet declaration')
        node=ET.fromstring(text)
        tags=sorted({el.tag.rsplit('}',1)[-1] for el in node.iter()})
        ids={el.attrib['id'] for el in node.iter() if 'id' in el.attrib}
        refs=[]
        for el in node.iter():
            tag=el.tag.rsplit('}',1)[-1].lower()
            if tag in {'script','foreignobject','iframe','object','embed','image','audio','video'}:issues.append('executable/external element:'+tag)
            for name,value in el.attrib.items():
                key=name.rsplit('}',1)[-1].lower()
                if key.startswith('on'):issues.append('event attribute:'+key)
                if key in {'href','src'}:
                    if not value.startswith('#'):issues.append('nonlocal reference:'+value)
                    else:refs.append(value[1:])
                for url in re.findall(r'url\(([^)]+)\)',value,re.I):
                    url=url.strip(' \t\'"')
                    if not url.startswith('#'):issues.append('nonlocal CSS URL:'+url)
                    else:refs.append(url[1:])
                if '@import' in value.lower() or 'javascript:' in value.lower() or 'expression(' in value.lower():issues.append('executable CSS/URL')
            if tag=='style' and el.text and re.search(r'@import|javascript:|expression\(|https?://|data:',el.text,re.I):issues.append('external/executable style')
        for ref in refs:
            if ref not in ids:issues.append('missing local fragment:'+ref)
        width=node.attrib.get('width');height=node.attrib.get('height');viewbox=node.attrib.get('viewBox')
        if node.tag!='{http://www.w3.org/2000/svg}svg':issues.append('incorrect SVG namespace')
        if width!='64' or height!='64' or viewbox!='0 0 64 64':issues.append('unexpected64px dimensions')
        result={'path':row['path'],'sha256':sha(data),'bytes':len(data),'xmlParsed':True,'width':width,'height':height,'viewBox':viewbox,'tags':tags,'fragmentReferences':len(refs),'safetyIssues':issues,'scope':'Static XML/reference safety; browser decode certified separately by release lane.'}
        svg_rows.append(result)
        if issues:errors.append({'path':row['path'],'issues':issues})
    elif ext in {'webp','png','jpg','jpeg','gif','avif'}:
        try:
            with Image.open(p) as im:im.verify()
            with Image.open(p) as im:
                im.load();fmt=im.format;size=im.size;mode=im.mode;frames=getattr(im,'n_frames',1);rgba=im.convert('RGBA');extrema=rgba.getextrema()
                result={'path':row['path'],'sha256':sha(data),'bytes':len(data),'format':fmt,'width':size[0],'height':size[1],'mode':mode,'frames':frames,'animated':getattr(im,'is_animated',False),'decoded':True,'alphaExtrema':list(extrema[3]),'pixelSHA256':sha(rgba.tobytes()),'scope':'Local Pillow full pixel decode, not browser natural decode or visual-quality certification.'}
                image_rows.append(result)
        except Exception as e:
            errors.append({'path':row['path'],'error':str(e)});image_rows.append({'path':row['path'],'decoded':False,'error':str(e)})

manifest_paths=['docs/MASTER_ASSET_PACK_MANIFEST.json','docs/ASSET_STUDIO_MANIFEST.json','docs/master-v32/SITE_NPC_PORTRAIT_MANIFEST.json','docs/master-v32/SITE_NPC_STORYTELLER_MANIFEST.json','docs/master-v32/SITE_NPC_TONG_AN_MANIFEST.json','docs/master-v32/SITE_BOSS_PORTRAIT_MANIFEST.json','docs/master-v32/SITE_MIEU_CO_MANIFEST.json','docs/master-v32/SITE_BEN_TRUC_MANIFEST.json','docs/master-v32/SITE_HYDRA_PORTRAIT_MANIFEST.json','docs/master-v32/SITE_BLACKWOLFKING_PORTRAIT_MANIFEST.json']
by_path={r['path']:r for r in image_rows};provenance=[];sources={};manifest_files=[]
for mp in manifest_paths:
    content=(ROOT/mp).read_bytes();manifest=json.loads(content);manifest_files.append({'path':mp,'bytes':len(content),'sha256':sha(content)})
    assets=manifest.get('assets') or [manifest['asset']]
    for asset in assets:
        actual=by_path[asset['path']]
        status={'manifest':mp,'path':asset['path'],'declaredSHA256':asset['sha256'],'actualSHA256':actual['sha256'],'hashMatches':asset['sha256']==actual['sha256'],'bytesMatch':asset['bytes']==actual['bytes'],'dimensionMatches':asset['width']==actual['width'] and asset['height']==actual['height'],'source':asset.get('source') or manifest.get('source'),'tool':asset.get('tool') or manifest.get('provenance',{}).get('tool') or 'Existing imagegen provenance retained in manifest','provenanceRecoveryNote':manifest.get('generation_recovery')}
        provenance.append(status)
        if not all(status[k] for k in ('hashMatches','bytesMatch','dimensionMatches')):errors.append({'path':asset['path'],'error':'historical asset manifest mismatch'})
        source=asset.get('source') or manifest.get('source')
        if isinstance(source,str):sp=source;declared=asset.get('sourceSha256')
        elif isinstance(source,dict):sp=source.get('path');declared=source.get('sha256')
        else:sp=None;declared=None
        if sp:
            p=ROOT/sp;exists=p.is_file();actual=sha(p.read_bytes()) if exists else None
            sources[sp]={'path':sp,'exists':exists,'sha256':actual,'declaredSHA256':declared,'hashMatches':actual==declared if declared else None,'insideRuntime':sp.startswith('dist/')}
            if not exists or (declared and actual!=declared):errors.append({'path':sp,'error':'master provenance mismatch'})
provenanced={r['path'] for r in provenance}
legacy=[r['path'] for r in image_rows if r['format']=='WEBP' and r['path'] not in provenanced]
dimensions=[]
for binding in inventory['bindings']:
    for layer in ('descriptor','effective'):
        art=binding[layer]
        if art['type']=='image' and art['path'] in by_path:
            actual=by_path[art['path']]
            if art['width']!=actual['width'] or art['height']!=actual['height']:dimensions.append({'logicalId':binding['logicalId'],'layer':layer,'path':art['path'],'declared':[art['width'],art['height']],'actual':[actual['width'],actual['height']]})
report={'schemaVersion':1,'taskId':'R15-LOCAL-ASSET-DECODE-AND-SAFETY','sourceSHA':inventory['sourceSHA'],'runtimeInventorySHA256':sha((OUT/'R15_RUNTIME_ASSET_INVENTORY.json').read_bytes()),'decoder':{'package':'Pillow','version':Image.__version__,'webpSupport':features.check('webp')},'counts':{'svgParsed':len(svg_rows),'webpDecoded':sum(x.get('decoded',False) and x.get('format')=='WEBP' for x in image_rows),'pngDecoded':sum(x.get('decoded',False) and x.get('format')=='PNG' for x in image_rows),'documentedGeneratedWebp':len(provenance),'referencedMasterFiles':len(sources),'legacyWebpRetainedWithoutNewLicenseClaim':len(legacy),'errors':len(errors),'dimensionMismatches':len(dimensions)},'svgSafety':svg_rows,'decodedImages':image_rows,'provenanceManifests':manifest_files,'runtimeManifestChecks':provenance,'masterSourceChecks':list(sources.values()),'inheritedWebp':legacy,'descriptorDimensionMismatches':dimensions,'errors':errors,'boundaries':['All runtime WebP files listed in this report were locally decoded; this does not certify individual browser image loads.','No new visual-quality review or image generation in this audit.','Historical prompt/provenance recovery limitations remain disclosed; no fabricated prompt or re-licensing.','No browser404/HTTP claim is inferred from local filesystem presence.']}
(OUT/'R15_ASSET_DECODE_SAFETY.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'counts':report['counts'],'inheritedWebp':legacy,'dimensionMismatches':dimensions,'errors':errors,'reportSHA256':sha((OUT/'R15_ASSET_DECODE_SAFETY.json').read_bytes())},ensure_ascii=False,indent=2))
if errors or dimensions:sys.exit(1)
