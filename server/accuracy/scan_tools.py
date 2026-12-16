# Drawing helpers shared by make-scans.py and make-hard-scans.py.
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(__file__).parent / "documents"
FONTS = "C:/Windows/Fonts/"
PAGE = (1240, 1600)
random = np.random.default_rng(7)  # fixed, so every run makes the same scans


def font(name, size):
    return ImageFont.truetype(FONTS + name, size)


def page(lines, face="arial.ttf", size=30, top=110, spacing=58):
    """Draws lines of text on a white page. Returns the image and its pen."""
    image = Image.new("L", PAGE, 255)
    pen = ImageDraw.Draw(image)
    for row, line in enumerate(lines):
        pen.text((110, top + row * spacing), line, font=font(face, size), fill=20)
    return image, pen


def speckle(image, amount):
    """Adds the random grain of a fax or photo."""
    noise = random.normal(0, amount, (image.height, image.width))
    return Image.fromarray(np.clip(np.asarray(image, float) + noise, 0, 255).astype("uint8"))
