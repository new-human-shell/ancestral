#include "farm.h"

/* Draw on a small fixed grid with the shoe soles on row 19. The far limbs pass
   behind the coat and the near limbs in front. Only a profile is reflected. */
typedef uint16_t Frame[WALK_H][WALK_W];

static void bar(Frame f, int x, int y, int width, int height, int color) {
    for (int j=y; j<y+height && j<WALK_H; ++j)
        for (int i=x; i<x+width && i<WALK_W; ++i)
            if (i>=0 && j>=0) f[j][i]=(uint16_t)color;
}

static void cap(Frame f, const WalkerStyle *a, bool side, bool back) {
    int kind=a->hat_style;
    if (!kind) return;
    bool wide=kind==1 || kind==5 || kind==9 || kind==16;
    bool visor=kind==2 || kind==12 || kind==13;
    int brim=wide?1:3, crown=kind==11?0:2;
    bar(f,4,crown,6,4-crown+1,a->hat);
    bar(f,3,crown+1,8,4-crown,a->hat);
    bar(f,4,crown+1,4,1,a->trim);
    bar(f,3,4,8,1,94);
    if (kind==14 || kind==8) {
        bar(f,3,2,2,2,a->trim);bar(f,8,2,3,2,a->trim);
    } else {
        bar(f,brim,4,14-2*brim,1,a->trim);
        if (side && visor) bar(f,10,4,3,1,a->hat);
        if (back && (kind==2 || kind==7)) bar(f,6,4,2,1,a->hairstyle==23?a->skin_shadow:a->hair);
    }
}

static void head(Frame f, const WalkerStyle *a, bool side, bool back, int dy) {
    const int hair=a->hairstyle;
    bool tucked=hair==17 || hair==18;
    bool long_hair=hair==8 || hair==9 || hair==12 || hair==13 || hair==14 || tucked || hair==19;
    bool bob=hair==7, pony=hair==10, bun=hair==11;
    int x=side?4:3;
    bar(f,x+1,2+dy,6,1,235);
    bar(f,x,3+dy,8,4,235);
    bar(f,x+1,3+dy,6,6,a->skin);
    bar(f,x+1,8+dy,5,1,a->skin_shadow);
    if (hair==23) {
        bar(f,x+1,2+dy,6,1,a->skin_shadow);
        bar(f,x+2,2+dy,4,1,a->skin);
        bar(f,x,3+dy,8,2,a->skin);
        bar(f,x+1,3+dy,2,1,a->skin_light);
    } else if (hair) {
        if (back) {
            bar(f,3,3+dy,8,5,a->hair);bar(f,4,2+dy,6,6,a->hair);
            bar(f,4,3+dy,3,1,a->hair_light);bar(f,8,4+dy,2,1,a->hair_light);
            bar(f,4,8+dy,2,1,a->hair);bar(f,7,8+dy,2,1,a->hair);
            if (long_hair || bob) {
                bar(f,3,7+dy,8,bob?3:5,a->hair);
                bar(f,4,7+dy,1,bob?2:4,a->hair_light);
                bar(f,8,6+dy,1,bob?2:4,a->hair_light);
                if (hair==12 || hair==14) bar(f,6,9+dy,2,3,a->shirt);
            }
        } else {
            bar(f,x,3+dy,8,2,a->hair);bar(f,x+1,2+dy,6,1,a->hair);
            bar(f,x,5+dy,side?3:1,long_hair?7:bob?5:2,a->hair);
            if (!side) bar(f,x+7,5+dy,1,long_hair?7:bob?4:2,a->hair);
            bar(f,x+1,3+dy,3,1,a->hair_light);
            if (hair==1 || hair==3 || hair==7 || hair==9) bar(f,x+3,4+dy,3,1,a->hair_light);
        }
        if (hair==16) {
            bar(f,x,4+dy,1,2,247);
            bar(f,x+1,3+dy,2,1,249);
            if (!side) bar(f,x+7,4+dy,1,2,247);
        } else if (tucked) {
            bar(f,x+1,4+dy,2,1,a->hair_light);
            if (!side && !back) bar(f,x+7,7+dy,1,3,a->skin_shadow);
            if (hair==18) {
                bar(f,x+1,4+dy,1,1,249);
                bar(f,x,5+dy,1,back?4:2,247);
            }
        } else if (hair==19) {
            bar(f,x+3,3+dy,1,1,a->hair);
            bar(f,x+5,3+dy,2,1,a->hair_light);
            if (!side && !back) bar(f,x+3,4+dy,2,1,a->skin);
        } else if (hair==20) {
            if (side || back) {
                int tail=side?2:6;
                bar(f,tail,7+dy,2,5,a->hair);
                bar(f,tail,7+dy,2,1,131);
                bar(f,tail,8+dy,1,2,a->hair_light);
            } else {
                bar(f,x+6,9+dy,1,2,a->hair);
            }
        } else if (hair==21) {
            bar(f,x+4,2+dy,2,1,a->hair_light);
            bar(f,x+2,4+dy,2,1,a->hair_light);
            if (!back) bar(f,x+2,5+dy,1,1,a->hair);
        } else if (hair==22) {
            if (!back) bar(f,x+1,4+dy,5,1,a->hair_light);
            for (int i=0;i<(side?1:2);i++) {
                int tie=side?3:i?11:1;
                bar(f,tie,4+dy,2,4,a->hair);
                bar(f,tie,5+dy,2,1,i?211:221);
                bar(f,tie+i,8+dy,1,1,a->hair_light);
            }
        }
        if (pony||bun) bar(f,side?2:5,(bun?1:6)+dy,bun?3:2,bun?3:5,a->hair);
        if (hair==4||hair==5||hair==6) {
            bar(f,x+1,1+dy,2,2,a->hair);bar(f,x+5,2+dy,2,2,a->hair_light);
        }
        if (hair==12 || hair==14) bar(f,x-1,7+dy,2,4,a->hair);
    }
    if (!back) {
        if (side) {
            bar(f,9,5+dy,1,1,a->eyes);bar(f,11,6+dy,1,1,a->skin);
            bar(f,5,6+dy,1,1,a->skin_shadow);
        } else {
            bar(f,4,5+dy,2,1,a->skin_shadow);bar(f,8,5+dy,2,1,a->skin_shadow);
            bar(f,5,6+dy,1,1,a->eyes);bar(f,8,6+dy,1,1,a->eyes);
            bar(f,6,7+dy,1,1,a->skin_shadow);
        }
        if (a->frames) {
            int rim=a->frames==8?180:a->glasses;
            if (side) {bar(f,6,5+dy,5,1,a->glasses);bar(f,9,6+dy,2,1,rim);}
            else {
                bar(f,3,5+dy,8,1,a->glasses);
                int lens=a->frames==8 || a->frames==10?1:2;
                bar(f,4,6+dy,lens,1,rim);bar(f,10-lens,6+dy,lens,1,rim);
            }
        }
        if (a->expression)
            bar(f,side?9:6,8+dy,a->expression==3?1:2,1,a->expression==1?230:131);
        if (a->beard) {
            int by=7+dy;
            bar(f,side?8:5,by,side?3:4,1,a->hair);
            if (a->beard!=2 && a->beard!=5) bar(f,side?7:5,by+1,side?3:4,1,a->hair);
            if (a->beard==13) {
                bar(f,side?7:4,by,1,2,246);
                bar(f,side?9:6,by+1,1,1,250);
                if (!side) bar(f,9,by,1,2,247);
            }
        }
    } else if (!hair || hair==23) {
        bar(f,4,6+dy,1,1,a->skin_shadow);bar(f,9,6+dy,1,1,a->skin_shadow);
    }
    cap(f,a,side,back);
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
    head(f,a,side,back,dy);
    if (facing==WEST) {
        for (int j=0;j<WALK_H;j++) for (int i=0;i<WALK_W/2;i++) {
            uint16_t tmp=f[j][i];f[j][i]=f[j][WALK_W-1-i];f[j][WALK_W-1-i]=tmp;
        }
    }
}
