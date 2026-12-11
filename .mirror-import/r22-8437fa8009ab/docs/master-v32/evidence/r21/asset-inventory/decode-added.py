"""Read-only pixel/provenance verification for the four approved R21 additions.

The calling audit separately binds these bytes to an immutable Git SOURCE.
This decoder does not export, resize or rewrite any image.
"""
from pathlib import Path
from PIL import Image, __version__ as pillow_version
import datetime
import hashlib
import json
import re
import sys

root = Path(sys.argv[1]).resolve()
source = sys.argv[2]
assert re.fullmatch(r"[0-9a-f]{40}", source)
manifest_path = "docs/master-v32/R21_VILLAGE_PORTRAIT_MANIFEST.json"
generation_path = "art-source/master-r21/village-portraits-generation.json"


def local(relative):
    path = (root / relative).resolve()
    assert path.is_relative_to(root) and path.is_file(), relative
    return path


def receipt(relative):
    data = local(relative).read_bytes()
    return {"path": relative, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}


manifest = json.loads(local(manifest_path).read_text())
generation = json.loads(local(generation_path).read_text())
expected = {
    "npc:master.npc.village.guide": "dist/assets/npc/village-guide-lam-an-v1.webp",
    "npc:master.npc.village.herbalist": "dist/assets/npc/village-herbalist-lam-lan-v1.webp",
    "npc:master.npc.village.smith": "dist/assets/npc/village-smith-lam-khoi-v1.webp",
    "npc:master.npc.village.keeper": "dist/assets/npc/village-keeper-lam-an-v1.webp",
}
assert {a["id"]: a["path"] for a in manifest["assets"]} == expected
assert len(manifest["assets"]) == 4 and len(generation["assets"]) == 4
rows = []
for asset in manifest["assets"]:
    provenance = next(a for a in generation["assets"] if "npc:" + a["npcId"] == asset["id"])
    runtime = receipt(asset["path"])
    master = receipt(asset["source"])
    prompt = receipt(asset["promptRef"])
    assert runtime["sha256"] == asset["sha256"] and runtime["bytes"] == asset["bytes"]
    assert master["sha256"] == asset["sourceSha256"] and master["bytes"] == asset["sourceBytes"]
    for actual, recorded in [(runtime, provenance["runtime"]), (master, provenance["master"]), (prompt, provenance["prompt"])]:
        assert all(actual[key] == recorded[key] for key in ["path", "bytes", "sha256"])
    assert asset["tool"] == "image_gen.imagegen"
    assert generation["generatedWith"] == "image_gen.imagegen (built-in)"
    with Image.open(local(asset["path"])) as image:
        image.load()
        assert image.format == "WEBP" and image.size == (256, 256)
        raster = {"decoded": True, "format": image.format, "mode": image.mode, "width": image.width, "height": image.height}
    with Image.open(local(asset["source"])) as image:
        image.load()
        assert image.format == "PNG" and image.size == (1254, 1254)
        master.update({"decoded": True, "format": image.format, "mode": image.mode, "width": image.width, "height": image.height})
    rows.append({"logicalId": asset["id"], **runtime, **raster, "sourceMaster": master, "prompt": prompt})

assert sum(row["bytes"] for row in rows) == 70578
print(json.dumps({
    "taskId": "R21-FOUR-NEW-PORTRAIT-LOCAL-DECODE",
    "status": "VERIFIED_LOCAL_PIXEL_DECODE",
    "sourceSHA": source,
    "createdAtUTC": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "decoder": {"library": "Pillow", "version": pillow_version, "operation": "Image.open then full Image.load"},
    "manifest": receipt(manifest_path),
    "generationReceipt": receipt(generation_path),
    "rows": rows,
    "runtimeBytes": 70578,
    "runtimePixelDecodes": 4,
    "masterPixelDecodes": 4,
    "imageMutation": False,
    "imageGeneration": False,
    "browserDecodeClaim": False,
    "newSubjectiveVisualReviewClaim": False,
}, ensure_ascii=False))
