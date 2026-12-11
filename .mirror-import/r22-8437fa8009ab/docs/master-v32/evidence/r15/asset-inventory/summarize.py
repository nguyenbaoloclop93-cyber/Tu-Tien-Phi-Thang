from pathlib import Path
import json,hashlib,gzip,datetime
root=Path('/workspace/scratch/1f6a0ee39d00/site-native-push-r15')
out=Path('/workspace/scratch/1f6a0ee39d00/release-audit/asset-inventory-r15')
def sha(b):return hashlib.sha256(b).hexdigest()
raw=json.loads((out/'R15_RUNTIME_ASSET_INVENTORY.json').read_text())
decode=json.loads((out/'R15_ASSET_DECODE_SAFETY.json').read_text())
presentation=json.loads((out/'R15_PRESENTATION_EXPORT_PROBE.json').read_text())
categories=[]
for kind in raw['summary']['catalogCounts']:
 rows=[x for x in raw['bindings'] if x['kind']==kind]
 categories.append({'kind':kind,'catalogIds':len(rows),'imageBindings':sum(x['effective']['type']=='image' for x in rows),'glyphBindings':sum(x['effective']['type']=='glyph' for x in rows),'imageFiles':len({x['effective']['path'] for x in rows if x['effective']['type']=='image'})})
owners=[{'path':x['path'],'sha256':sha((root/x['path']).read_bytes()),'matchesSource':sha((root/x['path']).read_bytes())==x['gitBlobSHA256'],'matchesAuditStart':sha((root/x['path']).read_bytes())==x['sha256']} for x in raw['ownerFilesBefore']]
physical=[{'path':x['path'],'sha256':sha((root/x['path']).read_bytes()),'matchesSource':sha((root/x['path']).read_bytes())==x['gitBlobSHA256'],'matchesAuditStart':sha((root/x['path']).read_bytes())==x['sha256']} for x in raw['physicalFiles']]
assert all(x['matchesSource'] and x['matchesAuditStart'] for x in owners+physical)
sources=['docs/MASTER_ASSET_PACK.md','docs/MASTER_ASSET_COVERAGE.json','docs/ASSET_STUDIO_RELEASE.md','docs/master-v32/SITE_ITEM_ASSETS_MANIFEST.json','docs/master-v32/SITE_HYDRA_PORTRAIT_MANIFEST.json','docs/master-v32/SITE_BLACKWOLFKING_PORTRAIT_MANIFEST.json','docs/master-v32/SITE_UI_AUDIO_ORIGINAL_TOKENS.json','docs/master-v32/SITE_UI_AUDIO_R14_QA.json','docs/master-v32/SITE_SKILL_EFFECTS_R15_QA.json','docs/master-v32/SITE_BREAKTHROUGH_EFFECTS_R14_QA.json','dist/ui/master-art.js','dist/ui/master-skill-views.js','dist/ui/codex-views.js','dist/ui/adventure-views.js','dist/ui/ui-audio.js','dist/ui/skill-effects.js','dist/ui/breakthrough-effects.js','dist/app.js']
source_rows=[{'path':p,'bytes':len((root/p).read_bytes()),'sha256':sha((root/p).read_bytes())} for p in sources]
classes=[
 {'category':'Items/equipment/materials/pills','specIds':['R4-19-02','R4-19-03','R4-19-04','R4-19-05','R4-19-07'],'status':'VERIFIED_LOCAL_BINDINGS','evidence':'1257 IDs;377 exact preserved SVG cover112 base gear and265 goods.880 expanded gear retain supported shared glyphs. Quality overlays do not create new item IDs or image quotas.','remaining':'This audit does not newly certify every grade-overlay pixel in a browser.'},
 {'category':'Skills/cultivation arts','specIds':['R4-19-06'],'status':'VERIFIED_LOCAL_UI_RENDER','evidence':'600 real IDs resolve through14 existing glyphs. Fresh18-card page has18SVG;120 detail probes preserve full synthetic state and invoke no mutation.','remaining':'No600 new physical illustrations or new mobile browser run is claimed.'},
 {'category':'NPCs','specIds':['R4-19-09'],'status':'VERIFIED_REUSE_ALLOWED','evidence':'200 IDs resolve to18 role portraits plus3 exact portraits.197 shared-role bindings are explicitly allowed by MASTER_ASSET_PACK.md.','remaining':'No197-portrait mandatory shortfall is inferred.'},
 {'category':'Areas/maps','specIds':['R4-19-14'],'status':'VERIFIED_REUSE_ALLOWED','evidence':'55 IDs resolve to11 regional images and2 district illustrations;42 district IDs intentionally use their parent image.','remaining':'No42-image mandatory shortfall is inferred; current deployed HTTP/cache is separate.'},
 {'category':'Pets/puppets','specIds':['R4-19-10','R4-19-11'],'status':'VERIFIED_BINDINGS_AND_SOURCE_INTEGRATION','evidence':'44 beasts and16 puppets have valid descriptors. Existing bt_ex_0 and pp_01 portraits are now reused by codex and companion renderers.','remaining':'Only2 portraits are claimed; remaining supported glyph reuse is not a missing path.'},
 {'category':'Enemies/bosses','specIds':['R4-19-12','R4-19-13'],'status':'VERIFIED_BINDINGS_AND_SOURCE_INTEGRATION','evidence':'300 IDs resolve:6 actual images and294 glyphs. Hydra and exact blackwolfking/Hắc Hùng Bá Chủ have retained provenance. Focused fighter passes focusedEnemy.id; Master grid/detail/codex reuse the resolver.','remaining':'All300 resolver outputs were checked; fresh300 battle/detail browser interactions or dedicated phase artwork are not claimed.'},
 {'category':'Other UI glyph categories','specIds':['R4-19-08','R4-19-19'],'status':'VERIFIED_LOCAL_BINDINGS','evidence':'Formation12/artifact8/spirit5/meridian20/stat300/scroll100/quest550/trial110/effect10/avatar4 all resolve.','remaining':'Presentation binding does not certify gameplay acceptance for those IDs.'},
 {'category':'Skill and breakthrough VFX','specIds':['R4-19-15','R4-19-16'],'status':'IMPLEMENTED_SOURCE_AND_COMPONENT_NODE_EVIDENCE_BROWSER_PENDING','evidence':'Fresh exports600 tokens/9 families,32/16/0 particle budgets, one receipt-driven breakthrough glow. Exact modules/CSS/app hooks and component QA are hashed.','remaining':'Burst reflects aggregate committed casts, not guessed caster/target/damage events. Actual visibility, animation and device frame rate are unverified here.'},
 {'category':'UI sound','specIds':['R4-19-17'],'status':'IMPLEMENTED_SOURCE_AND_COMPONENT_NODE_EVIDENCE_BROWSER_PENDING','evidence':'Three original deterministic WebAudio earcons; default mute, trusted gesture, fixed.035 gain,max4 voices, separate account preference. No audio sample/media or paid API.','remaining':'No AudioContext was created in this inventory. Actual trusted startup, voice events and physical audibility remain separate.'},
 {'category':'Combat event sound','specIds':['R4-19-18'],'status':'NOT_ESTABLISHED_IN_THIS_SOURCE','evidence':'UI click earcons are not inferred from free-text battle lines or treated as authoritative combat sounds.','remaining':'Stable reviewed event mapping/dedup/mixer acceptance is a separate component; parallel hooks are not automatically imported.'}
]
ret=raw['baselineImageRetention']
report={'schemaVersion':1,'taskId':'R15-FRESH-ASSET-ACCEPTANCE','status':'VERIFIED_LOCAL_INVENTORY_BROWSER_PENDING','sourceSHA':raw['sourceSHA'],'comparisonSourceSHA':raw['comparisonSourceSHA'],'createdUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'summary':raw['summary'],'physicalImages':431,'categories':categories,'decode':decode['counts'],'original377':{'count':len(raw['source377']['rows']),'allPerFileHashesAndBytesMatch':all(x['hashMatches'] and x['bytesMatch'] for x in raw['source377']['rows']),'allSafeExactCatalogMapping':all(x['pathExact'] and x['mapExact'] and x['catalogExists'] and x['idSafe'] for x in raw['source377']['rows']),'allXmlSafety':all(not x['safetyIssues'] for x in decode['svgSafety']),'originalPack':raw['source377']['originalPack'],'zipFetchedThisAudit':False},'retention':{'baselineImages':ret['filesCompared'],'modified':len(ret['modified']),'removed':len(ret['removed']),'added':ret['added']},'mappingTables':raw['mappingTables'],'skills':{'catalogIds':raw['uiProbes']['skills']['catalogIds'],'glyphFamilies':len(raw['uiProbes']['skills']['glyphHistogram']),'freshPage':raw['uiProbes']['skills']['freshPage'],'detailSamples':len(raw['uiProbes']['skills']['detailSamples']),'detailWrites':raw['uiProbes']['skills']['detailWrites'],'detailSaveUnchanged':raw['uiProbes']['skills']['detailSaveUnchanged']},'effectsAndAudioReadOnlyExports':presentation,'fallback':{'allGlyphsKnown':all(x['validation']['knownGlyph'] for x in raw['bindings']),'stubDomLifecycle':raw['uiProbes']['lifecycle'],'sharedWebpRetryChain':False,'meaning':'Image failure reveals retained glyph/neutral surface. Preserved descriptor provenance is not a second-WebP retry chain.'},'classification':classes,'remainingAcceptance':['Actual R15 browser/HTTP/cache/trusted audio and visible VFX need controlled preview ownership. Local filesystem presence is not a current HTTP404 check.','R4-19-18 stable combat-event sound is outside current source.','Do not claim full Asset Pack complete from bindings or image counts alone.'],'ownerHashVerification':{'count':len(owners),'allMatchSource':True,'rows':owners},'physicalHashVerification':{'count':len(physical),'allMatchSource':True,'rows':physical},'sourceReferences':source_rows,'sourceOrGameplayMutations':0,'generatedAssetsInThisAudit':0,'publicationPerformed':False,'fullAssetPackAcceptanceCertified':False,'artifacts':[]}
for name in ['R15_RUNTIME_ASSET_INVENTORY.json','R15_ASSET_DECODE_SAFETY.json']:
 (out/(name+'.gz')).write_bytes(gzip.compress((out/name).read_bytes(),compresslevel=9,mtime=0))
for name in ['R15_RUNTIME_ASSET_INVENTORY.json','R15_RUNTIME_ASSET_INVENTORY.json.gz','R15_ASSET_DECODE_SAFETY.json','R15_ASSET_DECODE_SAFETY.json.gz','R15_PRESENTATION_EXPORT_PROBE.json','audit-runtime.mjs','decode-assets.py','summarize.py']:
 b=(out/name).read_bytes();report['artifacts'].append({'file':name,'path':str(out/name),'bytes':len(b),'sha256':sha(b)})
(out/'R15_ASSET_ACCEPTANCE_SUMMARY.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
table='\n'.join('| '+x['kind']+' | '+str(x['catalogIds'])+' | '+str(x['imageBindings'])+' | '+str(x['glyphBindings'])+' | '+str(x['imageFiles'])+' |' for x in categories)
md=f"""# R15 — Kiểm kê asset từ source bất biến

**SOURCE_SHA:** {raw['sourceSHA']}. Trạng thái **VERIFIED_LOCAL_INVENTORY_BROWSER_PENDING**. Audit này không sinh ảnh, sửa runtime, ghi save hoặc phát hành.

## Kết quả

- **431 file ảnh runtime:** 377 SVG, 52 WebP và 2 PNG. Hai font WOFF được ghi riêng.
- **3.591 logical bindings** từ 17 catalog thật: 640 binding ảnh và 2.951 binding glyph. Đây không phải 3.591 tranh riêng.
- Từng SVG khớp hash, byte, đường dẫn và ID của manifest gốc; XML 64×64 an toàn, không có tham chiếu ngoài hoặc mã thực thi. ZIP gốc không tải lại trong lần này.
- Toàn bộ **52 WebP và 2 PNG được giải mã pixel cục bộ**. Kích thước khớp descriptor, không có lỗi. Có 46 WebP với manifest sinh ảnh và 29 master được manifest tham chiếu có hash đúng. Sáu WebP kế thừa giữ nguyên nguồn.
- **429 ảnh baseline R11 giữ nguyên byte**, không sửa hoặc xóa. Hai ảnh thêm là Hydra và blackwolfking / Hắc Hùng Bá Chủ đã được duyệt.
- **198 file owner** và 433 file media/font khớp Git SOURCE trước/sau audit. Không có binding thiếu, orphan ID, đường dẫn không an toàn hoặc byte ảnh trùng.

## Catalog

| Loại | ID | Binding ảnh | Binding glyph | File ảnh hiệu lực |
| --- | ---: | ---: | ---: | ---: |
{table}

197 NPC dùng portrait vai trò và 42 district dùng ảnh vùng cha là reuse được MASTER_ASSET_PACK.md cho phép. Không ghi chúng thành 197 + 42 asset bắt buộc thiếu. 600 skill dùng 14 glyph thật; trang đầu 18 thẻ/18 SVG và 120 detail probe đều giữ nguyên trạng thái và không gọi save writer. 880 gear mở rộng tiếp tục dùng glyph.

## Những thay đổi sau R11

Focused fighter đã truyền đúng ID. Grid, detail và codex dùng resolver hiện hữu; 300 đối thủ resolve 6 portrait và 294 glyph. UI audio có 3 earcon nguyên bản, mặc định tắt, tối đa 4 voice và gain 0.035. Không có audio file không đồng nghĩa là chưa có UI sound.

Skill VFX có 600 token / 9 nhóm với ngân sách 32/16/0. Breakthrough glow dựa trên receipt, tối đa một hiệu ứng. Các owner và component QA được ghi hash. Audit chỉ đọc export thuần; không mở AudioContext hoặc gọi một lượt browser mới.

## Giới hạn

Actual R15 browser, HTTP, cache, trusted AudioContext và visible VFX còn chờ preview được kiểm soát. Local decode không phải 52 browser downloads; DOM stub fallback không phải kiểm tra 404. Fallback hiện glyph/nền, không thử tải WebP vai trò/vùng cha thứ hai.

Âm thanh chiến đấu R4-19-18 cần event feed ổn định được review. UI click earcon không thay thế tiếng hit/cast bằng cách đoán log text. Không chứng nhận toàn bộ Asset Pack hoàn thành từ coverage binding.

## Bằng chứng

Summary JSON chứa phân loại theo đặc tả và owner hash. Runtime inventory chứa toàn bộ 3.591 binding; decode report chứa từng file pixel/XML/hash/provenance. Hai JSON lớn có bản gzip lossless cho checkpoint; hash byte gốc được giữ trong summary.
"""
(out/'R15_ASSET_ACCEPTANCE_SUMMARY.md').write_text(md)
names=['R15_ASSET_ACCEPTANCE_SUMMARY.json','R15_ASSET_ACCEPTANCE_SUMMARY.md']+[x['file'] for x in report['artifacts']]
handoff={'sourceSHA':raw['sourceSHA'],'status':report['status'],'files':[{'file':name,'path':str(out/name),'bytes':len((out/name).read_bytes()),'sha256':sha((out/name).read_bytes())} for name in names]}
(out/'R15_ASSET_AUDIT_HANDOFF.json').write_text(json.dumps(handoff,indent=2)+'\n')
print(json.dumps({'sourceSHA':raw['sourceSHA'],'status':report['status'],'summarySHA256':sha((out/'R15_ASSET_ACCEPTANCE_SUMMARY.json').read_bytes()),'handoffSHA256':sha((out/'R15_ASSET_AUDIT_HANDOFF.json').read_bytes()),'physicalImages':431,'logicalBindings':3591,'retention':report['retention'],'decode':decode['counts']}))
