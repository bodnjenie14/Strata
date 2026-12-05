"""Draw the Strata shortcut icon (strata.ico + strata.png) with Pillow."""
from PIL import Image, ImageDraw

S = 1024
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.rounded_rectangle([0, 0, S, S], radius=int(S * 0.22), fill=(20, 24, 33, 255))


def slab(cx, cy, rx, ry, depth, col):
    top = [(cx, cy - ry), (cx + rx, cy), (cx, cy + ry), (cx - rx, cy)]
    bot = [(x, y + depth) for x, y in top]
    d.polygon([top[3], bot[3], bot[2], top[2]], fill=tuple(int(c * 0.72) for c in col) + (255,))
    d.polygon([top[1], bot[1], bot[2], top[2]], fill=tuple(int(c * 0.88) for c in col) + (255,))
    d.polygon(top, fill=col + (255,))


slab(512, 390, 355, 150, 78, (147, 197, 253))
slab(512, 545, 355, 150, 78, (56, 189, 248))
slab(512, 700, 355, 150, 78, (37, 99, 235))

img.save(r"G:\qwen\strata.ico", sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)])
img.resize((256, 256), Image.LANCZOS).save(r"G:\qwen\strata.png")
print("icon written")
