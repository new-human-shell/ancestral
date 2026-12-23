"""Original low-resolution sprite art for Ancestral. No external assets."""
from PIL import Image, ImageDraw
from pathlib import Path
import random
root=Path(__file__).resolve().parents[1]/'app/src/main'
out=root/'assets/art'; out.mkdir(parents=True,exist_ok=True)
def save(im,n): im.save(out/(n+'.png'),optimize=True)
def tile(w,h,bg=None): 
    im=Image.new('RGBA',(w,h),bg or (0,0,0,0));return im,ImageDraw.Draw(im)
def rect(d,x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),fill=c)
def poly(d,p,c):d.polygon(p,fill=c)
def avatar(i):
    im,d=tile(32,32)
    skin=['#efbd84','#b97950','#f4ce9a','#8c5138','#d99a68','#f1b5a0','#bd7957','#eac397'][i%8]
    shade=['#be7c50','#84503c','#cf995d','#604034','#ae6648','#bc7668','#8a4c3d','#b88758'][i%8]
    hair=['#583d30','#352923','#c28a41','#1c2e2e','#7c3931','#79564b','#34313e','#62544c'][i%8]
    cloth=['#477e75','#866a9f','#af5a40','#556f9b','#77954d','#ad8054','#ab6376','#4b7977'][i%8]
    bg=['#a9c790','#ebbe88','#abcecd','#d8bea5','#ded399','#c0b3d2','#bcce9a','#d4b895'][i%8]
    rect(d,0,0,32,32,bg);rect(d,0,26,32,6,'#52735a')
    # silhouette, body & neck
    poly(d,[(5,31),(5,26),(8,23),(12,22),(12,19),(20,19),(20,22),(24,23),(27,26),(27,31)],'#49382f')
    rect(d,7,26,18,6,cloth);rect(d,9,24,14,8,cloth);rect(d,12,22,8,4,shade);rect(d,13,22,6,3,skin)
    rect(d,10,27,2,5,'#d9af68');rect(d,20,27,2,5,'#d9af68');rect(d,12,29,8,3,'#3d5360')
    # head
    rect(d,9,7,14,13,hair);rect(d,10,9,12,13,shade);rect(d,11,9,10,12,skin)
    rect(d,8,13,3,5,shade);rect(d,21,13,3,5,shade);rect(d,9,13,2,3,skin);rect(d,21,13,2,3,skin)
    rect(d,12,13,2,2,'#332d26');rect(d,18,13,2,2,'#332d26')
    rect(d,15,15,2,2,shade);rect(d,14,19,4,1,'#985244')
    rect(d,11,10,3,2,hair);rect(d,9,9,2,6,hair);rect(d,21,9,2,5,hair)
    if i in (0,3,6,9,12,15):
      # straw hat; blocky stepped silhouette and woven bands
      rect(d,5,8,22,3,'#7c502f');rect(d,3,7,26,2,'#e9b85b')
      rect(d,6,6,20,3,'#ffdb85');rect(d,10,2,12,5,'#a86e35')
      rect(d,11,3,10,3,'#f1c66e');rect(d,10,6,12,2,'#85533a')
      rect(d,5,8,22,1,'#ffdc91')
    elif i%4==1:
      rect(d,8,5,16,6,hair);rect(d,10,4,12,2,hair);rect(d,7,11,3,11,hair);rect(d,22,11,3,11,hair);rect(d,11,7,10,1,'#a86a42')
    else:
      rect(d,9,5,14,5,hair);rect(d,11,4,10,2,hair);rect(d,9,9,4,3,hair);rect(d,13,8,8,2,hair)
      if i%4==2:rect(d,10,6,12,1,'#d2b85d')
    if i>=8:
      rect(d,11,12,4,1,'#4a3830');rect(d,17,12,4,1,'#4a3830');rect(d,11,15,4,1,'#4a3830');rect(d,17,15,4,1,'#4a3830');rect(d,15,13,2,1,'#4a3830')
    return im
for i in range(16):save(avatar(i),f'avatar{i}')
# application emblem: straw-hatted gardener in an orchard at morning
im=avatar(0);d=ImageDraw.Draw(im)
rect(d,0,30,32,2,'#385a43')
im.resize((192,192),Image.Resampling.NEAREST).save(root/'res/mipmap-xxxhdpi/ic_launcher.png')
# pixel landscape
r=random.Random(22)
im,d=tile(200,90,'#b9ddd2')
rect(d,0,0,200,32,'#a8d7d0');rect(d,0,0,200,10,'#a0c9cb')
# dawn clouds and sun
for x,y in [(7,12),(108,9),(155,14)]:
    rect(d,x,y,31,5,'#f8e4b8');rect(d,x+6,y-4,11,6,'#f8e4b8');rect(d,x+19,y-2,9,4,'#f8e4b8')
rect(d,167,2,16,18,'#f6d37b');rect(d,162,7,26,8,'#f6d37b')
poly(d,[(0,42),(0,33),(17,22),(36,39),(53,21),(68,30),(82,19),(102,32),(115,23),(140,40),(158,23),(183,28),(199,18),(199,54)],'#7fa694')
poly(d,[(0,52),(0,41),(17,35),(36,45),(56,32),(81,44),(111,34),(133,43),(159,36),(182,38),(199,32),(199,56)],'#538b79')
rect(d,0,52,200,38,'#95b663');rect(d,0,81,200,9,'#78a352')
# field path
poly(d,[(80,51),(105,51),(109,65),(132,90),(63,90),(92,67)],'#d4ad75')
poly(d,[(86,52),(92,52),(100,65),(75,90),(63,90),(92,67)],'#c39460')
for _ in range(270):
    x,y=r.randrange(200),r.randrange(52,90)
    if 65+(90-y)//2<x<132-(90-y)//2: continue
    rect(d,x,y,r.choice([1,2,3]),1,r.choice(['#7c9e51','#a6c772','#6e934e','#bad27f']))
# cottage
rect(d,24,36,43,32,'#624b38');rect(d,27,39,37,27,'#e4bd78')
for y in range(42,65,5):rect(d,27,y,37,1,'#c69a5c')
poly(d,[(18,43),(33,22),(58,22),(73,43)],'#5f423d')
poly(d,[(20,39),(34,24),(58,24),(70,39)],'#b55b4c')
for y in (28,33,38):rect(d,32-(y-28)//2,y,31+(y-28),1,'#e08260')
rect(d,48,48,10,18,'#744d37');rect(d,50,49,6,17,'#a87545');rect(d,54,57,1,2,'#f9d17c')
rect(d,31,47,11,12,'#684c40');rect(d,33,49,7,8,'#7fb9b4');rect(d,36,49,1,8,'#ede5b0')
rect(d,51,20,6,11,'#75514a');rect(d,50,19,8,3,'#8b6660')
# orchard trees
def tree(x,y):
  rect(d,x-2,y+10,4,16,'#79523c');rect(d,x+1,y+11,2,15,'#593e30')
  poly(d,[(x-14,y+15),(x-14,y+5),(x-9,y-2),(x-4,y-8),(x+7,y-8),(x+13,y-1),(x+16,y+9),(x+11,y+15)],'#3d6d4e')
  poly(d,[(x-12,y+8),(x-10,y),(x-5,y-6),(x+5,y-6),(x+11,y+1),(x+12,y+8),(x+5,y+12),(x-7,y+12)],'#628f4d')
  for xx,yy in [(-7,2),(4,-2),(8,6),(-3,9)]:rect(d,x+xx,y+yy,3,3,'#e8a053');rect(d,x+xx,y+yy,1,1,'#f7ce7d')
tree(13,43);tree(180,40);tree(163,49)
# vegetable rows
for yy in (63,74,85):
  for x in (126,137,148):
    rect(d,x-4,yy-1,9,5,'#805940');rect(d,x-3,yy,7,2,'#b58455')
    rect(d,x,yy-5,2,4,'#39734a');rect(d,x-2,yy-7,3,3,'#5c984f');rect(d,x+1,yy-8,3,3,'#76b65d')
    rect(d,x,yy-1,2,3,'#e9a05c')
# fence
for x in range(4,59,9):rect(d,x,73,3,11,'#b07940');rect(d,x+1,74,1,9,'#e9bf7a')
rect(d,4,76,55,2,'#c18d4d');rect(d,4,81,55,2,'#c18d4d')
# foreground pair of tiny people
for x,h,c in [(86,'#deb96f','#477b78'),(101,'#85553d','#af5f49')]:
    rect(d,x,73,7,5,h);rect(d,x-2,72,11,2,h);rect(d,x+1,76,5,4,'#dfaa77');rect(d,x,80,7,5,c);rect(d,x+1,85,2,4,'#4d514b');rect(d,x+4,85,2,4,'#4d514b')
save(im,'homestead')
# faceless company art, an original "MEGAMART" industrial store 
im,d=tile(160,64,'#aeb6b2');rect(d,0,45,160,19,'#8a918d');rect(d,0,51,160,2,'#cbc8ae')
rect(d,14,17,132,31,'#52646b');rect(d,17,19,126,27,'#869b9e');rect(d,10,12,140,10,'#4f6469');rect(d,10,11,140,2,'#74959a')
for x in range(25,139,22):
    rect(d,x,27,14,12,'#4c646a');rect(d,x+1,28,12,3,'#b8d3c7');rect(d,x+7,32,1,7,'#98aeab')
rect(d,71,30,18,18,'#36494d');rect(d,73,32,14,16,'#7b9792');rect(d,79,32,1,16,'#31474a')
for x in (5,43,114,152):rect(d,x,49,1,10,'#d7d3bc')
save(im,'megastore')
# interface icon sprites in a unified brown-green palette
def ink(name,fn):
    im,d=tile(24,24);fn(d);save(im,name)
dark='#614736';gold='#d9a15b';green='#5b894e';cream='#f7d58d';brown='#a86a3d'
def home(d):
  poly(d,[(2,11),(12,2),(22,11),(20,13),(4,13)],dark);poly(d,[(5,11),(12,5),(19,11)],'#bd6553');rect(d,5,12,14,10,dark);rect(d,6,12,12,9,gold);rect(d,10,15,4,6,brown);rect(d,7,14,2,3,'#a7d7ca')
def seed(d):
  rect(d,3,18,18,4,dark);rect(d,5,17,14,3,brown);rect(d,11,6,2,12,green);poly(d,[(12,10),(12,4),(18,2),(21,2),(21,6),(17,10)],green);poly(d,[(11,14),(6,13),(3,10),(3,6),(8,7),(11,11)],'#83a95b')
def kin(d):
  for x,y in [(3,7),(13,7),(8,3)]:rect(d,x,y,7,7,dark);rect(d,x+1,y+1,5,4,cream);rect(d,x+2,y+5,3,1,brown)
  rect(d,1,16,10,6,dark);rect(d,2,16,8,5,green);rect(d,13,16,10,6,dark);rect(d,14,16,8,5,'#b76b4e');rect(d,7,13,10,9,dark);rect(d,8,13,8,8,gold)
def task(d):
  rect(d,5,3,14,19,dark);rect(d,6,5,12,16,cream);rect(d,9,2,6,4,brown)
  for y in (9,14,19):
    rect(d,8,y,2,1,green);rect(d,12,y,4,1,brown)
def book(d):
  rect(d,3,4,18,18,dark);rect(d,4,5,7,15,cream);rect(d,13,5,7,15,'#e3ba72');rect(d,11,5,2,16,brown)
  for y in [8,11,14]:rect(d,6,y,3,1,brown);rect(d,15,y,3,1,brown)
def coin(d):
  rect(d,5,4,14,2,dark);rect(d,3,6,18,12,dark);rect(d,5,18,14,2,dark);rect(d,5,7,14,10,gold);rect(d,7,6,10,12,cream);rect(d,11,8,2,8,brown);rect(d,9,9,6,1,brown);rect(d,9,14,6,1,brown)
for n,f in [('home',home),('seed',seed),('kin',kin),('task',task),('book',book),('coin',coin)]:ink(n,f)
def envelope(d):
  rect(d,2,5,20,15,dark);rect(d,3,6,18,13,cream);poly(d,[(3,7),(12,14),(21,7),(21,9),(12,16),(3,9)],brown);rect(d,3,18,18,1,gold)
ink('message',envelope)

# Small original heart tiles and a pixel-cat badge for repository references.
def heart(name,fill,highlight):
  im,d=tile(16,16)
  poly(d,[(1,4),(3,2),(6,2),(8,4),(10,2),(13,2),(15,4),(15,8),(8,15),(1,8)],'#67442c')
  poly(d,[(2,5),(4,3),(6,3),(8,5),(10,3),(12,3),(14,5),(14,8),(8,14),(2,8)],fill)
  rect(d,4,4,2,2,highlight);rect(d,3,5,1,2,highlight)
  save(im,name)
heart('heart-empty','#e2ba85','#f3d7a0')
heart('heart-full','#c95447','#f7a18c')
heart('heart-shared','#6d945b','#c9da99')
heart('heart-harvest','#e1ad48','#ffe3a1')
def github(d):
  # A tiny cat silhouette, rendered directly on a pixel grid.
  rect(d,5,3,14,18,'#2f3335');rect(d,3,6,18,12,'#2f3335')
  poly(d,[(5,3),(5,1),(10,5),(14,5),(19,1),(19,6)],'#2f3335')
  rect(d,6,8,12,8,'#f8e6bd');rect(d,8,10,2,2,'#2f3335');rect(d,14,10,2,2,'#2f3335')
  rect(d,11,13,2,1,'#2f3335');rect(d,10,17,4,5,'#2f3335')
  poly(d,[(6,19),(4,18),(2,15),(1,16),(3,20),(7,21),(10,20)],'#2f3335')
ink('github',github)
def lock(d):
  rect(d,7,3,10,11,dark);rect(d,9,5,6,7,'#ffe7ad');rect(d,4,10,16,12,dark);rect(d,6,12,12,8,gold)
  rect(d,11,14,2,4,dark)
ink('lock',lock)
glyphs={
'G':["01110","10001","10000","10111","10001","10001","01110"],
'i':["010","000","110","010","010","010","111"],
't':["010","010","111","010","010","011","001"],
'H':["10001","10001","10001","11111","10001","10001","10001"],
'u':["00000","00000","10001","10001","10001","10011","01101"],
'b':["10000","10000","10110","11001","10001","10001","11110"]}
word='GitHub';im,d=tile(sum(len(glyphs[g][0])+1 for g in word)-1,7)
x=0
for g in word:
  for y,row in enumerate(glyphs[g]):
    for xx,pixel in enumerate(row):
      if pixel=="1":rect(d,x+xx,y,1,1,'#3d352b')
  x+=len(glyphs[g][0])+1
save(im,'githublabel')
