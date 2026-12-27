#include "farm.h"

/* Draw on a small fixed grid with the shoe soles on row 19. The far limbs pass
   behind the coat and the near limbs in front. Only a profile is reflected. */
typedef uint16_t Frame[WALK_H][WALK_W];

static void bar(Frame f, int x, int y, int width, int height, int color) {
    for (int j=y; j<y+height && j<WALK_H; ++j)
        for (int i=x; i<x+width && i<WALK_W; ++i)
            if (i>=0 && j>=0) f[j][i]=(uint16_t)color;
}

static void cap(Frame f, const WalkerStyle *a, bool side, bool back, int y) {
    int kind=a->hat_style;
    if (!kind) return;
    bool wide=kind==1 || kind==5 || kind==9 || kind==16;
    bool visor=kind==2 || kind==12 || kind==13;
    int brim=wide?1:3, crown=kind==11?0:1;
    bar(f,4,y+crown,6,4-crown,a->hat);
    bar(f,3,y+crown+1,8,3-crown,a->hat);
    bar(f,4,y+crown+1,4,1,a->trim);
    bar(f,3,y+3,8,1,94);
    if (kind==14 || kind==8) {
        bar(f,3,y+2,2,2,a->trim);bar(f,8,y+2,3,2,a->trim);
    } else {
        bar(f,brim,y+3,14-2*brim,1,a->trim);
        if (side && visor) bar(f,10,y+3,3,1,a->hat);
        if (back && (kind==2 || kind==7)) bar(f,6,y+3,2,1,a->hairstyle==23?a->skin_shadow:a->hair);
    }
}

/* Keep the eyes on two consecutive rows, inside the lenses. The bridge and
   rims have their own pixels so the gaze stays visible through the frames. */
static void eyes(Frame f, const WalkerStyle *a, bool side, int y) {
    int style=a->frames;
    bool wire=style==10 || style==11, round=wire || style==1 || style==7;
    bool narrow=a->eye_shape==3 || a->eye_shape==10;
    int rim=wire ? a->frame_light : a->glasses;
    if (style && style!=7) {
        if (side) bar(f,5,y+5,3,1,a->glasses);
        else bar(f,6,y+5,2,1,a->glasses);
    }
    for (int i=0;i<(side?1:2);i++) {
        int lens=side?8:i?8:2, x=lens+(i?1:2), light=lens+(i?2:1);
        if (style && (style!=7 || side || i)) {
            bar(f,lens+round,y+4,round?2:4,1,a->glasses);
            bar(f,lens,y+5,1,2,i?a->frame_light:rim);
            bar(f,lens+3,y+5,1,2,i?rim:a->frame_light);
            if (style!=4) bar(f,lens+1,y+7,2,1,style==8?250:wire?247:a->frame_light);
            if (style==6) {
                bar(f,lens+1,y+5,2,2,a->glasses);
                bar(f,lens+1,y+5,1,1,249);
                continue;
            }
        } else {
            bar(f,lens+1,y+4,2,1,a->skin_shadow);
        }
        bar(f,light,y+6,1,1,230);
        bar(f,x,y+5+narrow,1,2-narrow,a->eyes);
        if (narrow) bar(f,light,y+5,1,1,a->skin_light);
        if (a->eye_shape==8 || a->eye_shape==9) bar(f,light,y+5,1,1,231);
    }
}

static void hair(Frame f, const WalkerStyle *a, bool side, bool back, int y) {
    int h=a->hairstyle, base=a->hair, shadow=a->hair_shadow, shine=a->hair_light;
    bool bob=h==7, long_hair=h==8 || h==9 || h==13 || (h>=17 && h<=19);
    bool parted=h==19 || h==24 || h==25;
    if (!h || h==23) {
        if (h==23) {
            bar(f,5,y+1,3,1,a->skin_light);
            bar(f,4,y+2,2,1,a->skin_light);
            bar(f,5,y+3,1,1,a->skin_light);
        }
        return;
    }
    bar(f,4,y,6,1,shadow);
    bar(f,2,y+1,10,2,shadow);
    bar(f,3,y+1,8,2,base);
    bar(f,1,y+2,2,4,shadow);
    bar(f,2,y+2,2,2,base);
    if (side) {
        bar(f,1,y+3,5,5,shadow);
        bar(f,2,y+2,4,5,base);
        bar(f,6,y+3,1,2,base);
        bar(f,3,y+3,2,1,shine);
    } else {
        bar(f,11,y+2,2,4,shadow);
        bar(f,10,y+2,2,2,base);
        if (back) {
            bar(f,2,y+3,10,5,base);
            bar(f,3,y+8,8,1,shadow);
        }
    }
    if (bob || long_hair) {
        int len=bob?6:8;
        if (back) {
            bar(f,2,y+4,10,len,shadow);
            bar(f,3,y+4,8,len-1,base);
            bar(f,4,y+5,1,len-2,shine);
        } else {
            bar(f,1,y+4,1,len,base);
            bar(f,2,y+7,side?4:1,len-3,shadow);
            if (!side) {
                bar(f,12,y+4,1,len,base);
                bar(f,11,y+7,1,len-3,shadow);
            }
        }
    }
    if (parted) {
        bar(f,3,y+1,3,1,shine);
        bar(f,2,y+2,2,1,shine);
        bar(f,9,y+1,2,1,shine);
        if (!back) {
            bar(f,side?8:6,y+2,2,1,a->skin_shadow);
            if (h==24 && !side) {
                bar(f,2,y+3,1,5,base);
                bar(f,11,y+3,1,5,base);
            }
        }
    } else {
        bar(f,4,y+1,3,1,shine);
        bar(f,3,y+2,2,1,shine);
        if (!back && h!=2 && h!=15) bar(f,side?7:4,y+3,h==22?5:2,1,base);
    }
    if (h==16 || h==18) {
        bar(f,2,y+3,1,3,247);
        bar(f,3,y+2,h==18?1:3,1,249);
        if (h==16 && !side) bar(f,11,y+3,1,3,247);
        if (h==18 && back) bar(f,3,y+5,1,5,247);
    }
    if (h>=4 && h<=6) {
        bar(f,2,y,2,1,base);
        bar(f,8,y+1,2,1,shine);
        bar(f,10,y,2,2,base);
    }
    if (h==10 || h==20 || h==24 || h==25) {
        int end=h==24?10:h==25?13:12, top=h==10?4:7;
        int x=side?0:back?5:1;
        if (side || back || h!=24) {
            bar(f,x,y+top,3,end-top,shadow);
            if (h!=24) bar(f,x+1,y+top+1,1,end-top-2,shine);
            bar(f,x,y+top,3,1,h==20?131:base);
            if (h==25) bar(f,x+1,y+end,2,1,shadow);
        }
    } else if (h==11) {
        bar(f,side?0:5,y,4,2,base);
        bar(f,side?1:6,y,2,1,shine);
    } else if (h==12 || h==14 || h==22) {
        int top=h==12?6:4;
        for (int i=0;i<(side?1:2);i++) {
            int x=i?12:0;
            bar(f,x,y+top,2,6,base);
            bar(f,x,y+top,2,1,i?211:221);
            bar(f,x+i,y+top+5,1,2,shadow);
            bar(f,x+i,y+top+2,1,2,shine);
        }
    }
}

static void head(Frame f, const WalkerStyle *a, bool side, bool back, int y) {
    /* A rounded skull and a separate jaw leave a full row for the smile. */
    const int outline=a->contour, s=a->skin, shade=a->skin_shadow;
    const int left=side?1:0;
    bar(f,4+left,y,6,1,outline);
    bar(f,3+left,y+1,8,1,outline);
    bar(f,2+left,y+2,10,6,outline);
    bar(f,4+left,y+1,6,1,s);
    bar(f,3+left,y+2,8,6,s);
    bar(f,2+left,y+4,10,3,s);
    bar(f,3+left,y+8,8,1,outline);
    bar(f,4+left,y+8,6,1,s);
    bar(f,4+left,y+9,6,1,shade);
    bar(f,5+left,y+10,4,1,outline);
    if (a->jaw==3 || a->jaw==1) bar(f,3+left,y+8,8,1,s);
    if (a->jaw==1) bar(f,5+left,y+9,4,1,s);
    hair(f,a,side,back,y);
    if (!back) {
        if (side) {
            bar(f,12,y+6,1,1,shade);
            bar(f,6,y+6,1,2,shade);
            bar(f,8,y+7,2,1,a->cheek);
        } else {
            bar(f,3,y+7,2,1,a->cheek);
            bar(f,9,y+7,2,1,a->cheek);
        }
        eyes(f,a,side,y);
        if (a->detail==2 || a->detail==5) {
            int metal=a->detail==5?252:221;
            bar(f,side?6:2,y+7,1,2,metal);
            if (!side) bar(f,11,y+7,1,2,metal);
        }
        int beard=a->beard;
        if (beard) {
            int b=a->hair;
            if (beard!=2 && beard!=5) {
                bar(f,side?7:4,y+9,6-left,1,b);
                bar(f,side?8:5,y+10,4,1,a->hair_shadow);
            }
            if (beard!=2 && beard!=10) {
                bar(f,side?7:4,y+8,1,1,b);
                if (!side) bar(f,9,y+8,1,1,b);
            }
            if (beard==2 || beard==4) bar(f,side?9:5,y+7,side?2:4,1,b);
            if (beard==13) {
                bar(f,side?7:4,y+8,1,1,246);
                bar(f,side?9:6,y+9,1,1,249);
                if (!side) bar(f,9,y+8,1,1,247);
            }
        }
        int mouth=side?9:6;
        if (a->expression==1) bar(f,mouth-1,y+8,side?3:4,1,a->lip);
        bar(f,mouth,y+8,2,1,a->expression==1?230:a->lip);
        if (a->expression==3) bar(f,mouth-1,y+8,1,1,shade);
        if (a->expression==2) bar(f,mouth,y+9,2,1,a->cheek);
    }
    cap(f,a,side,back,y);
}
static void leg(Frame f, const WalkerStyle *a, int x, int knee, int shoe, int sole, bool profile) {
    bar(f,x,14,2,3,a->trousers);
    bar(f,knee,16,2,sole-16,a->pants_style==2?a->skin:a->trousers);
    int shoe_color=a->shoes==5?a->skin_shadow:a->footwear;
    bar(f,shoe,sole-1,profile?3:2,2,shoe_color);
    if(a->shoes!=5) bar(f,shoe,sole,profile?3:2,1,235);
}

void walker_frame(const WalkerStyle *a, Facing facing, unsigned stride, Frame f) {
    for (int j=0;j<WALK_H;j++) for (int i=0;i<WALK_W;i++) f[j][i]=CLEAR_PIXEL;
    const bool side=facing==EAST || facing==WEST, back=facing==NORTH;
    /* Contact, pass, opposite contact, pass. Idle also uses the planted pose. */
    int swing=stride==1?1:stride==3?-1:0, dy=swing?0:1;
    if (side) {
        leg(f,a,6,6-swing,6-2*swing,18,true);
        leg(f,a,7,7+swing,7+2*swing,19,true);
    } else {
        int lead=back?-swing:swing;
        leg(f,a,4,lead>0?3:4,lead>0?3:4,lead<0?17:19,false);
        leg(f,a,8,lead<0?9:8,lead<0?9:8,lead>0?17:19,false);
    }
    int l=side?5:4, w=side?5:6;
    bar(f,l,9+dy,w,5,a->shirt);bar(f,l,14+dy,w,1,a->sleeve);
    bar(f,l,10+dy,1,4,a->sleeve);
    if (back) bar(f,5,10+dy,4,1,a->sleeve);
    else if (!side) {bar(f,6,10+dy,2,1,a->skin_shadow);bar(f,8,12+dy,2,1,a->sleeve);}
    if (a->pants_style==3 || a->pants_style==7)
        bar(f,l-1,14,w+2,a->pants_style==7?4:3,a->trousers);
    if (a->shirt_style==2 || a->shirt_style==8) {
        bar(f,l,12+dy,w,1,a->sleeve);
        if (a->shirt_style==2) bar(f,l+2,10+dy,1,4,a->sleeve);
    } else if (a->shirt_style==14 && !side && !back) {
        bar(f,5,10+dy,4,2,230);
        bar(f,6,12+dy,2,1,230);
        bar(f,7,13+dy,1,2,a->sleeve);
    } else if (a->shirt_style==4 || a->shirt_style==9) {
        bar(f,l+1,10+dy,1,4,a->trousers);bar(f,l+w-2,10+dy,1,4,a->trousers);
    }
    bool bare_arms=a->shirt_style==12;
    if (bare_arms) {
        bar(f,l+1,11+dy,1,1,180);bar(f,l+2,12+dy,1,1,108);
        bar(f,l+w-2,13+dy,1,1,180);
    } else if (a->shirt_style==13) {
        bar(f,l+1,11+dy,1,1,65);bar(f,l+1,12+dy,1,1,160);
        bar(f,l+w-2,12+dy,1,1,65);bar(f,l+w-2,13+dy,1,1,160);
    }
    if (side) {
        bar(f,6,10+dy,2,3,bare_arms?a->skin_shadow:a->sleeve);
        bar(f,6-swing,12+dy,2,2,bare_arms?a->skin:a->shirt);
        bar(f,6-2*swing,14+dy,2,2,a->skin);
    } else {
        bar(f,2,10+dy,2,3,bare_arms?a->skin:a->sleeve);
        bar(f,10,10+dy,2,3,bare_arms?a->skin:a->sleeve);
        bar(f,2,13+dy+(back?-swing:swing),2,2,a->skin);
        bar(f,10,13+dy+(back?swing:-swing),2,2,a->skin);
    }
    /* Age changes the height of the body. Preserve each eye, rim and smile
       pixel by adding the unscaled head afterwards on the same foot anchor. */
    const int heights[]={14,16,18,WALK_H,19};
    int offset=WALK_H-heights[a->age_stage];
    if (offset) {
        Frame scaled;
        int w=a->age_stage<2?10:WALK_W;
        int top=9+offset, h=WALK_H-top;
        for (int j=0;j<WALK_H;j++) for (int i=0;i<WALK_W;i++) scaled[j][i]=CLEAR_PIXEL;
        for (int j=0;j<h;j++) for (int i=0;i<w;i++) {
            int sy=9+(2*j+1)*(WALK_H-9)/(2*h), sx=(2*i+1)*WALK_W/(2*w);
            scaled[top+j][(WALK_W-w)/2+i]=f[sy][sx];
        }
        for (int j=0;j<WALK_H;j++) for (int i=0;i<WALK_W;i++) f[j][i]=scaled[j][i];
    }
    head(f,a,side,back,dy+offset);
    if (facing==WEST) {
        for (int j=0;j<WALK_H;j++) for (int i=0;i<WALK_W/2;i++) {
            uint16_t tmp=f[j][i];f[j][i]=f[j][WALK_W-1-i];f[j][WALK_W-1-i]=tmp;
        }
    }
}
