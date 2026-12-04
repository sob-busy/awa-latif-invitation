from PIL import Image
im = Image.open(r"F:\seri\invite mar\shots\full.png")
W, H = im.size
print(W, H)
step = 1700
for i in range(0, H, step):
    box = (0, i, W, min(i + step, H))
    im.crop(box).save(rf"F:\seri\invite mar\shots\part_{i//step}.png")
    print("part", i // step, box)
