from PIL import Image
import sys
src = sys.argv[1] if len(sys.argv) > 1 else r"F:\seri\invite mar\shots\mobile.png"
step = int(sys.argv[2]) if len(sys.argv) > 2 else 1800
prefix = sys.argv[3] if len(sys.argv) > 3 else "m"
im = Image.open(src)
W, H = im.size
print(W, H)
for i in range(0, H, step):
    box = (0, i, W, min(i + step, H))
    im.crop(box).save(rf"F:\seri\invite mar\shots\{prefix}_{i//step}.png")
    print(prefix, i // step, box)
