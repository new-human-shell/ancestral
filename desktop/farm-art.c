#include "farm.h"
#include <stdlib.h>
#include <string.h>

/* Original indexed pixel scenery. All coordinates are in world-space square pixels.
   Characters use the family's saved avatar layers on top of this terrain. */
static int max_i(int a, int b) { return a > b ? a : b; }
static int min_i(int a, int b) { return a < b ? a : b; }
static uint32_t noise(int x, int y) {
    uint32_t n = (uint32_t)x * 2246822519u + (uint32_t)y * 3266489917u;
    n = (n ^ (n >> 15)) * 2246822519u;
    return n ^ (n >> 13);
}
static void pixel(FarmCanvas *c, int x, int y, int color) {
    x -= c->x;
    y -= c->y;
    if (x >= 0 && y >= 0 && x < c->w && y < c->h)
    {
        c->ink[y*c->w+x]=(unsigned char)color;
        c->depth[y*c->w+x]=(signed char)c->baseline;
    }
}
static void box(FarmCanvas *c, int x, int y, int w, int h, int color) {
    int xl = max_i(0, x - c->x), xr = min_i(c->w, x + w - c->x), yt = max_i(0, y - c->y),
        yb = min_i(c->h, y + h - c->y);
    if (xl >= xr)
        return;
    for (int j=yt;j<yb;j++) {
        memset(c->ink+j*c->w+xl,color,(size_t)(xr-xl));
        memset(c->depth+j*c->w+xl,(unsigned char)c->baseline,(size_t)(xr-xl));
    }
}
static void oval(FarmCanvas *c, int x, int y, int rx, int ry, int color) {
    for (int dy = -ry; dy <= ry; dy++) {
        int w = rx;
        while (w > 0 && w * w * ry * ry + dy * dy * rx * rx > rx * rx * ry * ry)
            w--;
        box(c, x - w, y + dy, 2 * w + 1, 1, color);
    }
}
static void window(FarmCanvas *c, int x, int y) {
    box(c, x - 1, y - 1, 8, 8, 94);
    box(c, x, y, 6, 6, 222);
    box(c, x, y, 2, 2, 229);
    box(c, x + 3, y, 2, 2, 186);
    box(c, x, y + 3, 2, 2, 117);
    box(c, x + 3, y + 3, 2, 2, 109);
    box(c, x - 2, y + 6, 10, 2, 58);
    box(c, x - 1, y + 6, 8, 1, 137);
}
static void tree(FarmCanvas *c, int x, int y, int n) {
    c->baseline=y;
    oval(c,x+3,y+1,7,2,65);
    box(c,x-2,y-10,4,11,58);box(c,x-1,y-8,2,8,94);
    box(c,x-3,y-1,2,2,94);pixel(c,x+2,y,94);
    box(c,x-3,y-10,2,4,94);box(c,x+1,y-12,2,4,94);
    oval(c,x+1,y-12,8,7,22);
    oval(c,x-3,y-14,6,6,28);oval(c,x+4,y-15,5,6,28);
    oval(c,x,y-18,6,6,64);oval(c,x-4,y-17,5,4,64);
    oval(c,x-2,y-20,4,3,106);box(c,x-5,y-20,4,1,149);
    box(c,x-7,y-15,4,1,106);box(c,x+2,y-17,3,1,106);pixel(c,x+4,y-16,106);
    box(c,x-3,y-11,3,1,64);pixel(c,x+1,y-8,28);
    if (n%3==0) {
        box(c,x+3,y-12,2,2,167);pixel(c,x+3,y-12,209);
        box(c,x-4,y-10,2,2,131);pixel(c,x-4,y-10,209);
    }
}
static void stone(FarmCanvas *c, int x, int y) {
    c->baseline=y;
    oval(c, x, y + 1, 4, 1, 65);
    box(c,x-3,y-2,6,3,60);box(c,x-2,y-2,4,2,102);
    box(c, x - 1, y - 3, 3, 1, 145);
    box(c, x - 1, y - 2, 2, 1, 188);pixel(c,x-2,y-1,145);
    box(c, x + 2, y - 1, 1, 2, 66);
}
static void fence(FarmCanvas *c, int x, int y, int w) {
    c->baseline=y+3;
    box(c, x, y, w, 1, 137);
    box(c, x, y + 2, w, 1, 94);
    for (int i = 0; i < w; i += 7) {
        box(c, x + i, y - 2, 2, 7, 94);
        box(c, x + i, y - 2, 1, 6, 180);
    }
}
static void cottage(FarmCanvas *c, int x, int n, unsigned beat) {
    c->baseline=6;
    int roof = n % 3 == 1 ? 103 : n % 3 == 2 ? 65 : 167, mid = n % 3 == 1 ? 96 : n % 3 == 2 ? 29 : 131;
    int light = n % 3 == 1 ? 146 : n % 3 == 2 ? 72 : 173;
    oval(c, x + 2, 7, 19, 3, 65);
    box(c, x - 16, -9, 32, 16, 58);
    box(c, x - 15, -8, 30, 13, 223);
    for (int y = -7; y <= 4; y += 3)
        box(c, x - 15, y, 30, 1, 180);
    box(c, x - 14, -7, 2, 13, 94);
    box(c, x + 12, -7, 2, 13, 94);
    box(c, x + 9, -24, 4, 12, 95);
    box(c, x + 8, -25, 6, 2, 138);
    int t = beat % 8;
    box(c, x + 10 + t / 4, -26 - t, 3, 2, 188);
    box(c, x + 12 + (t + 3) % 5, -32 - (t + 2) % 4, 2, 1, 151);
    for (int y = 0; y < 13; y++) {
        int half = 2 + y * 16 / 12;
        box(c, x - half, -21 + y, half * 2 + 1, 1, y == 12 ? 52 : mid);
        if (y < 11)
            box(c, x - half + 1, -21 + y, max_i(1, 2 * half - 2), 1, y % 3 == 1 ? light : roof);
        for (int k = 2 + (y / 3) % 2 * 3; k < 2 * half - 2; k += 7)
            if (y % 3 == 0)
                pixel(c, x - half + k, -21 + y, mid);
    }
    /* A pale timber gable breaks the roof plane over the front door. */
    for (int y=0;y<7;y++) {
        box(c,x-y,-16+y,2*y+1,1,94);
        if (y>1) box(c,x-y+1,-16+y,2*y-1,1,y%2?222:180);
    }
    box(c,x-1,-13,3,3,58);pixel(c,x,-12,117);
    box(c, x - 18, -9, 37, 2, 94);
    box(c, x - 19, -10, 39, 1, 180);
    window(c, x - 11, -5);
    window(c, x + 6, -5);
    for (int side=0;side<2;side++) {
        int sill=x+(side?6:-11);
        box(c,sill-1,2,8,2,94);
        for (int i=0;i<7;i+=2) {
            pixel(c,sill+i,1,65); pixel(c,sill+i-1,i%4?0:1,i%4?217:222);
        }
    }
    box(c, x - 4, -4, 9, 11, 58);
    box(c, x - 3, -3, 7, 10, 180);
    box(c, x - 2, -2, 5, 3, 94);
    box(c, x - 1, -1, 3, 1, 222);
    box(c, x - 2, 2, 2, 4, 137);
    pixel(c, x + 2, 3, 229);
    c->baseline=-100;
    box(c, x - 5, 7, 11, 2, 145);
    box(c, x - 6, 9, 13, 1, 101);
    c->baseline=6;
    box(c, x - 17, 1, 2, 4, 94);
    pixel(c, x - 16, 1, 229);
    oval(c, x + 16, 4, 3, 2, 29);
    pixel(c, x + 15, 3, 216);
    pixel(c, x + 17, 4, 211);
}
void landscape(FarmCanvas *c, const Village *v, unsigned beat) {
    memset(c->depth,(unsigned char)-100,(size_t)c->w*c->h);
    for (int j = 0; j < c->h; j++)
        for (int i = 0; i < c->w; i++) {
            int x = i + c->x, y = j + c->y;
            unsigned h = noise(x, y);
            int color;
            if (y < -32) {
                /* Layer two distant ridges behind the orchard. */
                int wave=(int)((unsigned)(x+16000)%52);
                int crest=-46+abs(wave-26)/4;
                int near=-39+abs((int)((unsigned)(x+16000)%34)-17)/5;
                color=y<crest?(y< -55?117:153):y<near?109:65;
                if (y==crest && y<near) color=151;
            } else if (y>=21 && y<=28+(int)(noise(x/9,7)%2)) {
                bool bridge=x>=48 && x<=56;
                color=bridge?(x%3?180:94):h%23==0?180:h%41==0?137:186;
            } else if (x>=49+(y/8)%3 && x<=55+(y/8)%3)
                color=(y%4==0 && ((unsigned)x+beat)%5<2)?152:h%8==0?73:67;
            else {
                int tuft=(int)(noise(x/6,y/3)%15);
                color=tuft<2?108:107;
                if (h%41==0) color=tuft<3?150:106;
                if (y==20 || (y==29 && h%4)) color=h%3?143:107;
            }
            c->ink[j * c->w + i] = (unsigned char)color;
        }
    const int first = max_i(0, (-c->x - c->w - 60) / HOUSE_SPACING),
              last = min_i(v->houses - 1, (-c->x + 80) / HOUSE_SPACING);
    for (int i = first; i <= last; i++) {
        int x = -i * HOUSE_SPACING;
        for (int s = 0; s < 5; s++)
            tree(c, x - 39 + s * 18, -28 + (s % 2) * 2, s + i);
        c->baseline=-100;
        box(c, x - 3, 10, 7, 11, 186);
        for (int k = 0; k < 9; k++)
            pixel(c, x - 2 + k % 5, 11 + k, 180);
        fence(c, x - 43, -2, 21);
        fence(c, x + 23, -5, 23);
        c->baseline=-100;
        box(c, x + 25, 4, 15, 10, 94);
        for (int k = 0; i && k < 3; k++)
            for (int q = 0; q < 3; q++) {
                int xx = x + 27 + 5 * q, yy = 5 + 3 * k;
                c->baseline=yy+1;
                box(c, xx, yy + 1, 3, 1, 58);
                pixel(c, xx, yy, 71);
                pixel(c, xx + 1, yy - 1, 150);
                pixel(c, xx + 2, yy, 106);
            }
        stone(c, x - 33, 10);
        stone(c, x + 28, 35);
        tree(c, x - 44, 42, 1);
        c->baseline=-100;
        for (int j = 0; j < 12; j++) {
            int xx = x - 28 + (int)(noise(i, j) % 14), yy = 11 + (int)(noise(j, 4) % 6);
            pixel(c, xx, yy, 64);
            pixel(c, xx, yy - 1, j % 2 ? 222 : 211);
        }
        cottage(c, x, i, beat);
    }
}
/* The player's nine garden beds sit by the first house. */
void garden_art(FarmCanvas *c, time_t now) {
    if (c->x > 39 || c->x + c->w <= 25 || c->y > 13 || c->y + c->h < -6)
        return;
    c->baseline = -100;
    box(c, 25, 4, 15, 10, 94);
    box(c, 25, 3, 15, 1, 180);
    box(c, 34, -1, 5, 5, 58);
    box(c, 35, -1, 3, 5, 137);
    box(c, 34, 1, 5, 1, 101);
    box(c, 34, -2, 5, 1, 223);
    box(c, 35, -2, 3, 1, 73);
    const int colors[] = {208, 213, 220, 149, 202, 225, 196};
    for (int i = 0; i < 9; i++) {
        Bed b = garden_bed(i, now);
        int x = 27 + 5 * (i % 3), y = 5 + 3 * (i / 3);
        box(c, x - 1, y, 4, 2, b.stage >= WATERED ? 58 : 130);
        if (b.stage == BARE) continue;
        pixel(c, x, y, b.stage == DRY ? 229 : 73);
        if (b.stage < SPROUT) continue;
        box(c, x, y - 1, 1, 2, 28);
        pixel(c, x - 1, y - 1, 108);
        pixel(c, x + 1, y - 1, 150);
        if (b.stage == RIPE) {
            box(c, x, y - 1, 2, 2, colors[b.crop % LEN(colors)]);
            pixel(c, x, y - 1, 229);
            pixel(c, x, y - 2, 106);
        }
    }
}
static void shelf(FarmCanvas *c, int x, int y) {
    box(c, x, y, 15, 7, 94);
    box(c, x + 1, y + 1, 13, 4, 58);
    int colors[] = {109, 173, 180, 132, 72, 138};
    for (int i = 0; i < 6; i++)
        box(c, x + 2 + i * 2, y + 1 + i % 2, 1, 4 - i % 2, colors[i]);
    box(c, x - 1, y + 6, 17, 1, 180);
}
void room_art(FarmCanvas *c, int rooms, bool phone, unsigned beat) {
    memset(c->depth,(unsigned char)-100,(size_t)c->w*c->h);
    memset(c->ink, 58, (size_t)c->w * c->h);
    int first = max_i(0, c->x / ROOM_WIDTH), last = min_i(rooms - 1, (c->x + c->w) / ROOM_WIDTH);
    for (int n = first; n <= last; n++) {
        int x = n * ROOM_WIDTH;
        c->baseline=-100;
        box(c, x, 0, ROOM_WIDTH, 41, 94);
        box(c, x + 1, 1, ROOM_WIDTH - 2, 12, 180);
        for (int i = 2; i < ROOM_WIDTH - 2; i += 5)
            box(c, x + i, 2, 1, 10, 137);
        box(c, x + 1, 13, ROOM_WIDTH - 2, 27, 180);
        for (int j = 13; j < 40; j += 4) {
            box(c, x + 1, j, ROOM_WIDTH - 2, 1, 137);
            for (int i = 4 + (j / 4) % 3 * 7; i < ROOM_WIDTH - 1; i += 23)
                box(c, x + i, j, 1, 4, 137);
        }
        box(c, x + 1, 1, ROOM_WIDTH - 2, 2, 94);
        box(c,x+1,10,ROOM_WIDTH-2,2,137);
        box(c,x+1,12,ROOM_WIDTH-2,1,58);
        for (int i=7;i<ROOM_WIDTH-4;i+=10) {
            pixel(c,x+i,5,222);pixel(c,x+i+1,6,222);
        }
        box(c, x + 2, 2, 2, 11, 94);
        box(c, x + 68, 2, 2, 11, 94);
        window(c, x + 14, 5);
        window(c, x + 45, 5);
        box(c, x+24,22,25,1,223);box(c,x+24,29,25,1,223);
        box(c, x + 25, 21, 23, 10, 95);
        box(c, x + 26, 22, 21, 8, 138);
        box(c, x + 27, 23, 19, 6, 60);
        for (int i = 0; i < 8; i++) {
            pixel(c, x + 28 + i * 2, 24, 180);
            pixel(c, x + 29 + i * 2, 27, 173);
        }
        c->baseline=19;
        box(c, x + 49, 13, 19, 7, 137);
        box(c, x + 50, 14, 18, 4, 222);
        shelf(c, x + 53, 6);
        box(c, x + 56, 14, 8, 3, 95);
        box(c, x + 57, 14, 4, 1, 223);
        box(c, x + 6, 14, 13, 2, 94);
        box(c, x + 7, 16, 2, 4, 94);
        box(c, x + 16, 16, 2, 4, 94);
        if (!n && phone) {
            box(c, x + 8, 9, 8, 4, 235);
            box(c, x + 7, 9, 2, 2, 22);
            box(c, x + 15, 9, 2, 2, 22);
            box(c, x + 10, 9, 4, 1, 151);
            box(c, x + 11, 11, 3, 2, 180);
            pixel(c, x + 12, 11, 58);
        } else {
            box(c, x + 10, 11, 4, 3, 131);
            oval(c, x + 12, 9, 3, 2, 65);
        }
        c->baseline=32;
        box(c,x+4,31,2,2,58);box(c,x+11,31,2,2,58);
        box(c, x + 4, 28, 9, 5, 94);
        box(c, x + 5, 27, 7, 4, 109);
        box(c, x + 5, 26, 6, 2, 65);
        c->baseline=35;
        box(c, x + 53, 31, 10, 5, 94);
        box(c,x+54,30,8,4,173);
        box(c,x+55,30,5,1,216);box(c,x+57,32,3,1,131);
        c->baseline=-100;
        box(c, x + 31, 2, 9, 8, 94);
        box(c, x + 32, 3, 7, 5, 223);
        box(c, x + 32, 6, 7, 2, 107);
        pixel(c, x + 37, 4, 221);
        if (!n) {
            box(c, x + 30, 39, 12, 2, 137);
            for (int k = 0; k < 6; k++)
                pixel(c, x + 31 + k * 2, 39, 222);
        }
        if (n) {
            box(c, x - 2, 23, 4, 6, 180);
        }
        if (beat % 6 < 3)
            pixel(c, x + 47, 5, 229);
    }
}
/* A prop can cover a face while leaving the ground behind it walkable. */
static void actor_pixel(FarmCanvas *c, int wx, int wy, int color, int foot_y) {
    int x=wx-c->x,y=wy-c->y;
    if (x>=0 && y>=0 && x<c->w && y<c->h) {
        int off=y*c->w+x;
        if (foot_y>=c->depth[off]) {
            c->ink[off]=(unsigned char)color;
            c->depth[off]=(signed char)foot_y;
        }
    }
}
void paint_character(FarmCanvas *c, Point feet, const WalkerStyle *look, Facing facing, unsigned stride) {
    if (feet.x+WALK_W<c->x || feet.x-WALK_W>c->x+c->w || feet.y<c->y || feet.y-WALK_H>c->y+c->h)
        return;
    uint16_t sprite[WALK_H][WALK_W];
    if (look->pet>=0) pet_sprite(look->pet,facing,stride,&sprite[0][0],WALK_W,WALK_H);
    else walker_frame(look,facing,stride,sprite);
    for (int x=-2;x<=2;x++) actor_pixel(c,feet.x+x,feet.y,101,feet.y);
    for (int y=0;y<WALK_H;y++) for (int x=0;x<WALK_W;x++) {
        int color=sprite[y][x];
        if (color!=CLEAR_PIXEL)
            actor_pixel(c,feet.x+x-WALK_W/2,feet.y-WALK_H+1+y,color,feet.y);
    }
}
