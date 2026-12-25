#!/usr/bin/env python3
"""Crops the renders in out/ to what is visible and saves them for the site. Needs Pillow 11.3 or newer."""
import pathlib
from PIL import Image

HERE = pathlib.Path(__file__).parent
ART = HERE.parent.parent / "client" / "src" / "assets" / "art"
ART.mkdir(parents=True, exist_ok=True)

# The tiffin keeps its frame: the page writes the pickup code on its tag.
tiffin = Image.open(HERE / "out" / "tiffin.png").resize((690, 720), Image.LANCZOS)
tiffin.save(ART / "tiffin.webp", quality=84, method=6)

for name, width in (("crate", 1120), ("empty-crate", 560)):
    picture = Image.open(HERE / "out" / f"{name}.png")
    # The faintest 1% of the shadow fades to nothing, so the crop leaves no straight edge.
    picture.putalpha(picture.getchannel("A").point(lambda a: max(0, a - 3) * 255 // 252))
    picture = picture.crop(picture.getchannel("A").getbbox())
    picture = picture.resize((width, round(picture.height * width / picture.width)), Image.LANCZOS)
    picture.save(ART / f"{name}.avif", quality=62, speed=3)
    picture.save(ART / f"{name}.webp", quality=80, method=6)
    print(name, picture.size)
