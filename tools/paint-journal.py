"""Draw Ancestral's journal icons and market art. Launcher assets use tools/icons.sh."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'app/src/main/assets/art'
INK = '#463a3b'
GREEN = '#47715b'
MOSS = '#81a35c'
LIME = '#bfd27d'
WOOD = '#8b5946'
CLAY = '#b97052'
HONEY = '#dfab64'
GOLD = '#f2c979'
CREAM = '#fff0b9'
DUSK = '#52636b'
TEAL = '#72948b'


class Pixel:
    def __init__(self, size=(24,24), background=None):
        self.im=Image.new('RGBA', size, background)
        self.d=ImageDraw.Draw(self.im)

    def poly(self, points, fill, edge=None):
        self.d.polygon(points,fill=fill,outline=edge)

    def box(self, x,y,x2,y2, fill):
        self.d.rectangle((x,y,x2,y2), fill)

    def line(self, points, fill):
        self.d.line(points, fill)

    def save(self, name):
        self.im.save(ART / (name+'.png'), optimize=True)


def navigation():
    h=Pixel()
    h.box(14,2,17,8,INK);h.box(15,3,16,5,'#a07f66');h.box(14,2,18,3,DUSK)
    h.poly([(2,12),(11,5),(15,5),(22,12),(21,14),(20,14),(20,21),(4,21),(4,14)],WOOD,INK)
    h.box(5,12,18,20,'#dfc18b');h.box(15,13,19,20,'#c59871')
    h.poly([(1,11),(10,3),(14,3),(23,11),(22,13),(13,6),(4,14),(1,14)],CLAY,INK)
    h.line([(3,11),(11,4),(14,4),(21,10)],'#eea16c')
    h.line([(7,9),(10,9),(14,5)],'#cb7954')
    h.box(6,15,9,20,WOOD);h.box(7,16,8,20,'#a6714b')
    h.box(11,13,16,17,DUSK);h.box(12,14,15,16,'#f5ce74');h.box(14,14,14,16,WOOD)
    h.box(11,17,17,17,WOOD);h.box(3,21,21,22,'#535344')
    h.poly([(17,21),(17,19),(19,17),(20,18),(22,16),(23,17),(22,20),(21,21)],GREEN)
    h.box(20,18,21,18,LIME);h.save('home')
    s=Pixel()
    s.poly([(2,9),(5,8),(10,9),(13,13),(13,16),(8,15),(4,13)],GREEN,INK)
    s.poly([(3,9),(6,9),(11,12),(9,12),(5,10)],MOSS)
    s.poly([(11,13),(11,10),(14,5),(18,3),(23,3),(22,7),(18,11),(14,12)],GREEN,INK)
    s.poly([(12,11),(15,6),(20,4),(21,4),(18,7)],MOSS);s.line([(15,8),(17,6),(20,5)],LIME)
    s.line([(11,17),(12,12),(16,8)],GREEN);s.line([(12,17),(13,13)],MOSS)
    s.poly([(5,17),(8,15),(12,16),(15,15),(19,17),(20,19),(18,22),(6,22),(3,19)],WOOD,INK)
    s.line([(5,18),(9,17),(13,18),(17,16)],HONEY);s.box(8,20,9,20,CLAY);s.save('seed')
    k=Pixel()
    def bust(x,y,skin,hair,shirt,w=6):
        k.poly([(x+1,y+6),(x+w-1,y+6),(x+w+1,y+9),(x+w+1,y+11),(x-1,y+11),(x-1,y+9)],shirt,INK)
        k.poly([(x,y+1),(x+2,y),(x+w-2,y),(x+w,y+2),(x+w-1,y+6),(x+w-2,y+7),(x+2,y+7),(x+1,y+5)],skin,INK)
        k.poly([(x,y+1),(x+1,y),(x+w-1,y),(x+w,y+2),(x+w-2,y+2),(x+2,y+1),(x+1,y+4),(x,y+4)],hair)
        k.box(x+2,y+4,x+2,y+4,INK);k.box(x+w-2,y+4,x+w-2,y+4,INK)
    bust(2,5,'#cd9270','#64504b','#698b83');bust(15,4,'#a57150','#443a3c','#bd7958')
    bust(8,10,'#e6b784','#805943','#ceb16d');k.box(10,19,12,19,'#f8d491');k.save('kin')
    m=Pixel()
    m.poly([(1,8),(12,2),(22,7),(22,18),(20,20),(3,20),(1,18)],'#d3a367',INK)
    m.poly([(2,8),(12,3),(21,8),(12,15)],'#f2d49a');m.line([(5,8),(11,5),(15,5)],CREAM)
    m.poly([(2,9),(12,15),(21,9),(21,18),(3,19)],'#f6dfab',INK)
    m.line([(3,17),(8,13)],'#b88b60');m.line([(16,13),(20,17)],'#b88b60')
    m.poly([(10,12),(13,12),(14,14),(13,16),(10,16),(9,14)],'#b7664e',WOOD);m.box(11,13,12,13,'#e69962');m.save('message')
    b=Pixel()
    b.poly([(1,5),(4,3),(10,4),(12,5),(15,4),(21,3),(23,5),(23,20),(15,20),(12,22),(9,21),(1,20)],GREEN,INK)
    b.poly([(3,4),(8,4),(11,6),(11,19),(7,17),(3,17)],'#f6db9d',WOOD)
    b.poly([(12,6),(15,4),(21,4),(21,17),(16,17),(12,19)],'#e1be86',WOOD)
    for y in [8,11,14]:
        b.line([(4,y),(7,y),(9,y+1)],'#b6946f');b.line([(15,y+1),(18,y),(20,y)],'#a88365')
    b.line([(4,5),(8,5),(10,6)],CREAM);b.poly([(16,15),(18,15),(18,21),(17,20),(16,21)],'#af6356')
    b.save('book')


def supplies():
    c=Pixel()
    for x,y in [(0,12),(3,9),(10,14)]:
        c.poly([(x,y+1),(x+3,y-1),(x+8,y-1),(x+11,y+1),(x+11,y+5),(x+8,y+7),(x+3,y+7),(x,y+5)],HONEY,INK)
        c.line([(x+1,y+3),(x+4,y+5),(x+8,y+5),(x+10,y+4)],WOOD);c.box(x+3,y,x+8,y,GOLD)
    c.poly([(11,1),(16,1),(20,5),(20,10),(16,14),(11,14),(7,10),(7,5)],HONEY,INK)
    c.poly([(11,3),(16,3),(18,5),(18,10),(16,12),(11,12),(9,10),(9,5)],GOLD,'#b47c49')
    c.line([(12,9),(15,5),(16,5)],WOOD);c.box(12,5,13,7,'#ca9252');c.box(9,5,9,8,CREAM);c.save('coin')
    t=Pixel()
    t.poly([(4,4),(18,3),(21,5),(20,22),(4,22),(2,20)],WOOD,INK)
    t.poly([(5,6),(18,5),(18,20),(5,20)],'#f4dba1','#ca9f6a')
    t.box(8,2,15,5,INK);t.box(9,2,14,4,TEAL);t.box(10,2,13,2,'#adbf9d')
    for y in [8,12,16]:
        t.box(7,y,9,y+2,GREEN);t.line([(7,y+1),(8,y+2),(10,y-1)],LIME);t.box(12,y+1,16,y+1,'#947057')
    t.save('task')
    l=Pixel();l.line([(6,12),(6,7),(8,4),(10,3),(14,3),(17,5),(18,7),(18,12)],INK)
    l.line([(8,11),(8,7),(10,5),(14,5),(16,7),(16,11)],TEAL)
    l.poly([(4,10),(19,10),(21,12),(21,19),(18,22),(5,22),(3,20),(3,12)],HONEY,INK)
    l.box(5,12,18,13,GOLD);l.box(5,19,18,20,CLAY);l.box(11,14,13,16,INK);l.box(12,16,12,18,INK);l.save('lock')
    g=Pixel()
    # An embroidered repository patch and branching stitches.
    g.poly([(6,2),(16,2),(21,6),(22,15),(18,21),(6,21),(2,17),(2,7)],DUSK,INK)
    g.line([(6,4),(15,4),(19,7)],'#8ca49b');g.line([(6,19),(15,19),(19,15)],'#354d50')
    g.line([(8,6),(8,17)],CREAM);g.line([(9,12),(13,12),(16,9),(16,7)],GOLD)
    for x,y in [(8,6),(8,16),(16,6)]:
        g.box(x-1,y-1,x+1,y+1,HONEY);g.box(x,y,x,y,CREAM)
    g.save('github')
    glyph={'G':['0111','1000','1011','1001','0111'],'i':['1','0','1','1','1'],'t':['010','111','010','010','011'],
           'H':['1001','1001','1111','1001','1001'],'u':['0000','1001','1001','1001','0111'],'b':['1000','1000','1110','1001','1110']}
    label=Pixel((31,7));x=0
    for char in 'GitHub':
        for y,row in enumerate(glyph[char]):
            for j,on in enumerate(row):
                if on=='1':label.box(x+j,y+1,x+j,y+1,INK)
        x+=len(glyph[char][0])+1
    label.save('githublabel')
    for name,base,high,low in [('empty','#d6bf91','#e8d6a7','#b89a74'),('full','#d46d57','#f2a576','#a6504b'),
                                ('shared','#79a270','#bbcf86','#588063'),('harvest','#e3aa55','#ffe5a0','#b88248')]:
        im=Pixel((16,16))
        outline=[(1,4),(3,2),(5,2),(7,4),(9,2),(12,2),(14,4),(14,8),(10,12),(7,15),(1,9),(0,7)]
        im.poly(outline,base,INK)
        im.poly([(2,7),(7,11),(12,6),(13,5),(13,8),(7,13)],low)
        im.box(3,4,5,4,high);im.box(2,5,3,6,high);im.box(10,3,11,3,high)
        im.save('heart-'+name)


def companions():
    a=Pixel()
    a.poly([(9,7),(8,5),(5,4),(4,1),(9,2),(12,5),(14,3),(19,2),(18,5),(14,7)],GREEN,INK)
    a.line([(6,2),(10,5)],MOSS);a.line([(13,6),(16,4)],LIME)
    a.box(1,12,3,17,WOOD);a.box(20,12,22,17,WOOD)
    a.poly([(4,7),(7,6),(17,6),(20,8),(20,18),(18,21),(6,21),(3,18),(3,10)],HONEY,INK)
    a.box(6,8,17,8,GOLD);a.box(5,9,18,16,WOOD);a.box(6,10,17,15,'#344f4d')
    a.box(8,11,9,13,LIME);a.box(14,11,15,13,LIME);a.box(8,11,9,11,CREAM);a.box(14,11,15,11,CREAM)
    a.box(10,17,14,18,CLAY);a.box(11,18,13,18,INK);a.box(6,19,7,19,GOLD);a.save('agent')
    a=Pixel((18,18));outer=[(6,0),(11,0),(11,2),(14,3),(15,2),(17,5),(15,7),(17,8),(17,11),(15,12),(16,14),(13,16),(11,15),(10,17),(7,17),(6,15),(3,16),(1,13),(3,11),(0,10),(0,7),(2,6),(1,4),(4,2),(6,3)]
    a.poly(outer,'#a77e4b',INK);a.d.ellipse((3,3,14,14),fill=HONEY,outline=WOOD)
    a.d.arc((4,4,13,13),185,310,GOLD);a.d.ellipse((6,6,11,11),fill=INK);a.d.ellipse((7,7,10,10),fill='#637764');a.save('gear')


def market():
    # The empty lot, loading bays and flat canopy contrast the inhabited homestead.
    im=Pixel((256,96),'#b2c6c4');r,l,p=im.box,im.line,im.poly
    r(0,0,255,15,'#c6d5ce');r(0,36,255,57,'#a5b5ae')
    for x,y,w in [(5,12,30),(56,9,38),(136,13,46),(199,8,40)]:
        r(x,y,x+w,y+2,'#d7dfd3');r(x+5,y-2,x+w-8,y,'#d7dfd3')
    for x,y,w in [(0,29,22),(18,35,20),(40,28,26),(74,32,19),(107,30,35),(146,34,20),(185,25,28),(217,30,30),(242,33,16)]:
        r(x,y,x+w,46,'#94a8a6');r(x+2,y-2,x+w-3,y+1,'#a1b2ac')
    r(0,64,255,95,'#818f8e');r(0,65,255,68,'#9da6a1')
    p([(21,40),(38,32),(213,32),(236,41),(235,65),(20,65)],'#8d9b96','#56666a')
    p([(21,40),(37,33),(213,33),(233,40)],'#b8c0b4')
    r(19,39,236,43,'#566b72');r(18,39,236,40,'#c6cec0');r(22,44,233,63,'#aab8ad')
    r(24,44,232,45,'#6f837e');r(22,62,234,65,'#728581')
    for x in range(27,224,24):
        if 96<x<152:continue
        r(x,48,x+17,59,'#526972');r(x+1,49,x+16,57,'#79949a')
        p([(x+2,49),(x+9,49),(x+3,57),(x+1,57)],'#a0b4b0')
        r(x+8,48,x+9,58,'#667e82');r(x,59,x+17,60,'#d0cbb4')
    r(99,45,151,64,'#617477');r(103,48,147,64,'#4e636c')
    for x in [104,115,126,137]:
        r(x,49,x+8,62,'#819a9b');l([(x+1,55),(x+6,50)],'#a7b7af')
    r(95,42,155,45,'#718786');r(96,42,154,43,'#d3cbb6')
    for x in [98,150]:r(x,45,x+2,63,'#cccbba')
    for x in [92,157]:r(x,60,x+1,66,'#b0996e')
    # Store name in individually drafted, low-contrast illuminated capitals.
    glyph={'M':['10101','11111','10101','10101','10101'],'E':['111','100','110','100','111'],
           'G':['111','100','101','101','111'],'A':['010','101','111','101','101'],
           'R':['110','101','110','101','101'],'T':['111','010','010','010','010']}
    r(99,28,153,40,'#61747a');r(99,27,153,28,'#b5bcb0');r(99,40,153,40,'#42595f')
    x=106
    for ch in 'MEGAMART':
        for y,row in enumerate(glyph[ch]):
            for col,v in enumerate(row):
                if v=='1':r(x+col,32+y,x+col,32+y,'#d9d8bb')
        x+=len(glyph[ch][0])+1
    r(0,68,255,68,'#bac0ae');r(0,71,255,71,'#738481')
    for x in range(-12,260,27):
        l([(x,92),(x+9,77)],'#c6c6ac');l([(x+9,77),(x+25,77)],'#adb5a5')
    for x,y in [(14,66),(241,68)]:
        r(x,y-27,x+1,y,'#5a6c70');r(x-4,y-27,x+4,y-26,'#58686a')
        r(x-4,y-25,x-2,y-25,'#c7c6a5');r(x+2,y-25,x+4,y-25,'#c7c6a5')
    # A cart corral and two asphalt seams are the only foreground details.
    for x in [39,54,69]:l([(x,84),(x,77),(x+3,75),(x+4,76),(x+4,83)],'#5f7476')
    l([(39,78),(68,78)],'#a7b7ac');l([(55,89),(104,88),(107,87),(131,87)],'#748584')
    im.save('megastore')


def materials():
    # Small seamless picture tiles. Controls and type sit on a quieter grain.
    wood=Pixel((80,32),'#755044')
    r,l=wood.box,wood.line
    for x,y,size in [(2,4,11),(29,5,23),(64,5,7),(6,11,12),(48,10,15),
                     (0,18,9),(22,22,22),(61,24,16),(8,27,8)]:
        r(x,y,x+size,y,'#805749')
    l([(7,7),(17,7),(22,8),(29,8)],'#60443e')
    l([(43,22),(47,22),(50,20),(57,20),(60,21),(66,21)],'#65483f')
    l([(47,18),(54,17),(58,18)],'#805c49')
    wood.save('wood-grain')
    leaf=Pixel((80,24),'#344f48')
    for x,y,w in [(0,2,16),(27,4,14),(62,2,12),(8,14,18),(44,18,22),(1,19,7)]:
        leaf.box(x,y,x+w,y,'#3b564c')
    leaf.line([(42,7),(51,7),(55,6),(60,6)],'#304a44')
    leaf.line([(15,17),(20,16),(24,16)],'#405b4d');leaf.save('green-grain')
    paper=Pixel((28,28),'#f0dcae')
    for x,y in [(2,4),(18,8),(9,16),(22,21),(4,25)]:
        paper.box(x,y,x+1,y,'#ead5a8')
    for x,y in [(8,2),(24,12),(13,21),(19,25)]:paper.box(x,y,x+2,y,'#f4e1b5')
    paper.save('paper-grain')


if __name__=='__main__':
    navigation();supplies();companions();market();materials()
