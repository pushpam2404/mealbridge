#!/usr/bin/env python3
"""Downloads the CC0 scans (polyhaven.com), three single-header libraries and the Open Image Denoise build the renderer needs. Nothing here is committed."""
import io
import json
import pathlib
import tarfile
import urllib.request

HERE = pathlib.Path(__file__).parent
API = "https://api.polyhaven.com/files/"
MODELS = ["plastic_crate_03", "croissant", "hamburger_buns", "food_apple_01", "bananas", "yellow_onion", "sweet_potato"]
STUDIOS = ["studio_small_09"]
LIBS = {
    "cgltf.h": "https://raw.githubusercontent.com/jkuhlmann/cgltf/v1.15/cgltf.h",
    "stb_image.h": "https://raw.githubusercontent.com/nothings/stb/master/stb_image.h",
    "stb_image_write.h": "https://raw.githubusercontent.com/nothings/stb/master/stb_image_write.h",
}

OIDN = "https://github.com/RenderKit/oidn/releases/download/v2.5.1/oidn-2.5.1.arm64.macos.tar.gz"


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "scenery-fetch/1.0"}), timeout=120).read()


def save(url, path):
    if path.exists():
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    part = path.with_suffix(".part")
    part.write_bytes(get(url))
    part.rename(path)
    print(path.relative_to(HERE), path.stat().st_size // 1024, "KB", flush=True)


def files(name):
    return json.loads(get(API + name))


def model(name):
    folder = HERE / "assets" / name
    gltf = files(name)["gltf"]["2k"]["gltf"]
    save(gltf["url"], folder / "model.gltf")
    for path, entry in gltf["include"].items():
        save(entry["url"], folder / path)


for lib, url in LIBS.items():
    save(url, HERE / "lib" / lib)
if not (HERE / "lib" / "oidn").exists():
    with tarfile.open(fileobj=io.BytesIO(get(OIDN))) as tar:
        tar.extractall(HERE / "lib", filter="data")
    (HERE / "lib" / "oidn-2.5.1.arm64.macos").rename(HERE / "lib" / "oidn")
for item in MODELS:
    model(item)
for item in STUDIOS:
    save(files(item)["hdri"]["2k"]["hdr"]["url"], HERE / "assets" / f"{item}.hdr")
