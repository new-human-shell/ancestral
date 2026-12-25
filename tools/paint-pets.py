"""Original 24×32 pet sprites. One set of drawings powers both mobile and Linux."""
import argparse
import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BREEDS = [
    ('dog','jack-russell'), ('dog','golden-retriever'), ('dog','pomeranian'),
    ('cat','orange-tabby'), ('cat','white'), ('cat','black'),
    ('rabbit','holland-lop'), ('rabbit','dutch'), ('rabbit','angora'),
]
# Outline, shadow, coat, light, markings, ear lining. The lower outline stays warm.
COATS = [
    ('483834','a99c91','f3e5c8','fff3d9','b7693e','d29477'),
    ('583d38','ad7043','dba050','f7c577','9b623c','d78a64'),
    ('613e37','af6642','e5a354','ffd38a','f5c77c','d88b65'),
    ('61413e','b67443','e9a256','ffd58b','a6603e','e39d84'),
    ('534954','b1a9ae','eee4dc','fff7e7','d4c7c2','e5b4ac'),
    ('302c3e','474152','5b5769','827c88','413a4a','a5777c'),
    ('55423f','b58a6d','d8b38a','f4d3a3','a97b5f','ddab9d'),
    ('383646','514d61','625d6f','fbebd4','eee0d0','d5a0a3'),
    ('655661','c6b9b9','eee5db','fff3df','d9cdce','e2afa7')
]
DARK='302e3a'
PINK='c27f79'
PALETTE=['000000']
def color(code):
    if code not in PALETTE:
        PALETTE.append(code)
    return PALETTE.index(code)


class Pixels:
    def __init__(self,w=24,h=32):
        self.w,self.h=w,h
        self.rows=[bytearray(w) for _ in range(h)]
    def dot(self,x,y,c):
        if 0<=x<self.w and 0<=y<self.h: self.rows[y][x]=color(c)
    def rect(self,x,y,w,h,c):
        for j in range(y,y+h):
            for i in range(x,x+w): self.dot(i,j,c)
    def line(self,x,y,xx,yy,c,thick=1):
        n=max(abs(xx-x),abs(yy-y),1)
        for i in range(n+1):
            self.rect(round(x+(xx-x)*i/n),round(y+(yy-y)*i/n),thick,thick,c)
    def oval(self,x,y,w,h,c):
        for j in range(h):
            for i in range(w):
                if ((2*i+1-w)/w)**2+((2*j+1-h)/h)**2 <= 1.002:
                    self.dot(x+i,y+j,c)
    def poly(self,points,c):
        for y in range(min(p[1] for p in points),max(p[1] for p in points)+1):
            hits=[]
            for (x1,y1),(x2,y2) in zip(points,points[1:]+points[:1]):
                if min(y1,y2)<=y+.5<max(y1,y2):
                    hits.append(x1+(y+.5-y1)*(x2-x1)/(y2-y1))
            hits.sort()
            for a,b in zip(hits[::2],hits[1::2]):
                for x in range(math.ceil(a-.5),math.ceil(b-.5)): self.dot(x,y,c)
        for (x,y),(xx,yy) in zip(points,points[1:]+points[:1]): self.line(x,y,xx,yy,c)
    def edge(self,c):
        source=[bytes(row) for row in self.rows]
        for y in range(self.h):
            for x in range(self.w):
                if not source[y][x] and any(0<=xx<self.w and 0<=yy<self.h and source[yy][xx] for xx,yy in ((x-1,y),(x+1,y),(x,y-1),(x,y+1))):
                    self.dot(x,y,c)


def pose_frame(idx,view,pose):
    species,breed=BREEDS[idx]
    outline,shade,coat,light,mark,ear=COATS[idx]
    p=Pixels()
    # Frames 1–4 are contact, passing, opposite contact, opposite passing.
    a=(0,2,0,-2,0)[pose]
    lift=(0,0,1,0,1)[pose]
    twitch=(0,-1,0,1,0)[pose]
    y=lift if species!='rabbit' else (0,0,2,1,0)[pose]
    def oval(x,yy,w,h,c): p.oval(x,yy-y,w,h,c)
    def rect(x,yy,w,h,c): p.rect(x,yy-y,w,h,c)
    def line(x,yy,xx,yyy,c,wide=1):p.line(x,yy-y,xx,yyy-y,c,wide)
    def poly(points,c):p.poly([(x,yy-y) for x,yy in points],c)
    def eye(x,yy):
        rect(x,yy,2,2,DARK)
        if breed=='black':rect(x,yy,1,1,'d5be78')
    def feet_side(x,yy,xx,yyy,c):
        line(x,yy,xx,yyy,c,2);rect(xx,yyy,3,2,c)
    if view==2:
        if species=='dog':
            golden=idx==1; pom=idx==2
            base=7 if pom else 5
            # Far paws have a cooler shadow and move in counterphase.
            for x,step in ((base+1,-a),(15,a)):
                feet_side(x,25,x+step,28+(pose==4),shade)
            if pom:
                oval(3,17+twitch,8,9,shade);oval(2,16+twitch,7,7,light);oval(4,18+twitch,4,4,coat)
            elif golden:
                poly([(6,23),(3,22),(1,19+twitch),(1,21+twitch),(2,24),(6,26)],shade)
                line(1,20+twitch,5,23,light)
            else:
                line(5,23,3,19+twitch,mark,2);rect(3,18+twitch,2,2,light)
            oval(base,20,13 if not pom else 12,8,coat);oval(base+2,24,11,4,shade)
            if idx==0: oval(7,20,5,4,mark)
            for x,step in ((base+2,a),(15,-a)):
                feet_side(x,25,x+step,29-(pose==2 and x<14),coat)
            if pom:
                poly([(13,16),(17,17),(20,21),(19,25),(17,24),(16,27),(14,25),(12,26),(11,22)],light)
            hx=16;hy=15 if golden else 17 if not pom else 16
            oval(hx-3,hy,8,8,coat);oval(hx,hy+4,6,4,light)
            if pom:poly([(hx-2,hy+2),(hx-2,hy-3),(hx+1,hy)],coat);rect(hx-1,hy-1,1,2,ear)
            elif golden:oval(hx-4,hy+1,4,8,shade);line(hx-3,hy+2,hx-3,hy+5,mark)
            else:oval(hx-2,hy,6,5,mark);poly([(hx-3,hy),(hx+1,hy),(hx-2,hy+5)],shade)
            eye(19,hy+3);rect(21,hy+5,2,1,DARK);rect(11,22,3,1,light)
        elif species=='cat':
            line(6,24,2,21,coat,2);line(2,21,2+twitch,15,coat,2);line(2+twitch,15,4+twitch,13,mark,2)
            feet_side(8,25,8-a,28,shade);feet_side(14,25,14+a,28,shade)
            oval(5,22,12,6,coat);oval(6,24,9,3,shade)
            feet_side(8,25,8+a,29,coat);feet_side(15,24,15-a,29,coat)
            oval(13,17,8,8,coat);poly([(13,20),(13,15),(16,18)],coat);poly([(17,18),(19,14),(20,20)],coat)
            rect(18,17,1,2,ear);oval(17,21,5,3,light);eye(18,20);rect(21,22,1,1,PINK)
            if idx==3:
                for x in (7,10,13):line(x,22,x-1,24,mark)
                rect(16,18,2,1,mark)
        else:
            lop=idx==6; fluff=idx==8
            oval(3,23,5,4,light);oval(5,21,12,8,coat);oval(6,24,7,5,shade)
            # Tucked hind paws and extending forepaws create a hop rather than a trot.
            oval(6-(pose==1),28,7+(pose==1),2,light)
            rect(15+(pose==3),27,2,2,coat);rect(15+(pose==3),29,3,1,light)
            oval(12,19,8,7,coat);oval(16,22,5,3,light)
            if lop:
                oval(11,18,4,8,shade);rect(12,21,1,4,ear)
            else:
                line(14,20,12-twitch,13,shade,2);line(16,19,16-twitch,11,coat,2);line(17,17,17-twitch,13,ear)
            if idx==7:oval(15,19,4,4,light);rect(11,22,3,5,light)
            if fluff:
                poly([(4,24),(4,21),(7,21),(8,19),(10,21),(14,20),(15,24),(16,27),(12,28),(6,28)],light)
            eye(17,21);rect(20,23,1,1,PINK)
    else:
        back=view==1; dog=species=='dog'; cat=species=='cat'; rabbit=species=='rabbit'
        pom=idx==2;golden=idx==1
        hy=14 if golden else 16 if dog else 19 if rabbit else 17
        hx=11; width=13 if pom else 12 if golden else 10
        for sign in (-1,1):
            phase=sign*a
            x=hx+(4 if golden else 3)*sign
            rect(x-1,25,3,4,shade)
            oval(x-1,28+(1 if phase>0 else -1 if phase<0 else 0),3,2,light if not back else shade)
        oval(hx-width//2,hy+4,width,29-(hy+4),coat)
        oval(hx-width//2,25,width,3,shade)
        if not back and (pom or golden):poly([(7,22),(9,22),(11,20),(15,22),(16,24),(13,24),(12,26),(10,24),(8,25)],light)
        if cat:
            bottom=25 if not back else 27
            line(15,bottom,18,22,coat,2);line(18,22,18+twitch,17,mark,2)
        if dog:
            if pom:
                oval(14,20+twitch,6,6,light);oval(16,22+twitch,3,3,coat)
            else:
                line(13 if back else 15,25,16+twitch,23,shade,2)
                line(16+twitch,23,17+twitch,20,coat,2)
        if rabbit and back: oval(9,25,5,4,light)
        if rabbit and idx!=6:
            line(9,hy+2,7-twitch,hy-6,coat,3);line(14,hy+2,15+twitch,hy-7,coat,3)
            if not back:line(9,hy,8-twitch,hy-4,ear);line(15,hy,16+twitch,hy-5,ear)
        if cat or pom:
            poly([(6,hy+4),(6,hy-2),(10,hy+1)],coat);poly([(13,hy+1),(17,hy-2),(17,hy+4)],coat)
            if not back:rect(7,hy,1,2,ear);rect(16,hy,1,2,ear)
        oval(6,hy,12,9,coat)
        if dog and not pom:
            if idx==0:
                oval(5,hy,5,5,mark);poly([(5,hy+1),(8,hy),(5,hy+5)],shade)
                poly([(15,hy),(18,hy+1),(18,hy+4)],mark)
            else:
                oval(4,hy+1,4,7,shade);oval(16,hy+1,4,7,shade)
        if idx==6:
            oval(4,hy+1,4,8,shade);oval(16,hy+1,4,8,shade)
            if not back:rect(5,hy+3,1,4,ear);rect(17,hy+3,1,4,ear)
        if idx==7:oval(10,hy,4,7,light);oval(9,hy+5,7,3,light)
        if idx==8:poly([(5,hy+5),(8,hy+3),(16,hy+3),(19,hy+5),(17,hy+6),(18,hy+7),(15,hy+7),(12,hy+9),(8,hy+7),(5,hy+7)],light)
        if cat and idx==3:
            for x in (8,11,14):rect(x,hy,1,3 if x==11 else 2,mark)
        if not back:
            oval(9,hy+5,6,3,light);eye(8,hy+3);eye(14,hy+3)
            rect(11,hy+5,2,1,DARK if dog else PINK);rect(12,hy+6,1,1,shade)
        else:
            line(8,hy+2,11,hy+1,light)
            if idx==0:oval(7,hy+1,5,4,mark)
            if pom:rect(7,hy+6,2,1,light)
    p.edge(outline)
    return p


def png(rows,palette):
    height,width=len(rows),len(rows[0])
    def chunk(name,data):
        return struct.pack('>I',len(data))+name+data+struct.pack('>I',zlib.crc32(name+data)&0xffffffff)
    colors=b''.join(bytes.fromhex(c) for c in palette)
    return (b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>2I5B',width,height,8,3,0,0,0))
            +chunk(b'PLTE',colors)+chunk(b'tRNS',b'\0')+
            chunk(b'IDAT',zlib.compress(b''.join(b'\0'+bytes(row) for row in rows),9))+chunk(b'IEND',b''))


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--c-header',type=Path)
    args=parser.parse_args()
    frames=[[[pose_frame(i,d,k).rows for k in range(5)] for d in range(3)] for i in range(len(BREEDS))]
    if args.c_header:
        def array(a):
            if isinstance(a,bytearray): return '{'+','.join(map(str,a))+'}'
            return '{'+',\n'.join(array(s) for s in a)+'}'
        content='/* Generated by tools/paint-pets.py. Palette entries are 0xRRGGBB. */\n'
        for name,field in [('species',0),('breeds',1)]:
            content+='static const char *const farm_pet_'+name+'[9] = {'+','.join('"'+b[field]+'"' for b in BREEDS)+'};\n'
        content+='static const unsigned farm_pet_palette[] = {'+','.join('0x'+c for c in PALETTE)+'};\n'
        content+='static const unsigned char farm_pet_pixels[9][3][5][32][24] = '+array(frames)+';\n'
        args.c_header.parent.mkdir(parents=True,exist_ok=True)
        args.c_header.write_text(content)
        return
    dest=ROOT/'app/src/main/assets/art'
    rows=[bytearray(24*5) for _ in range(len(BREEDS)*3*32)]
    for i,(_,breed) in enumerate(BREEDS):
        for d in range(3):
            for k in range(5):
                for y,row in enumerate(frames[i][d][k]):
                    rows[(i*3+d)*32+y][k*24:k*24+24]=row
        # Portraits crop the front pose close enough to read in the Family list.
        tile=[row[1:23] for row in frames[i][0][0][9:31]]
        (dest/('pet-'+breed+'.png')).write_bytes(png(tile,PALETTE))
    (dest/'pet-walk.png').write_bytes(png(rows,PALETTE))


if __name__=='__main__':
    main()
