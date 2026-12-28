#include "farm.h"

/* A terminal half-block is one art pixel. Heads, sleeves, trousers and boots
   each occupy their own rows, with both the stride and age anchored at the feet. */
typedef uint16_t Frame[WALK_H][WALK_W];
enum { INK=235, CREAM=230, SILVER=250 };

static void bar(Frame f, int x, int y, int w, int h, int color) {
    for (int j=y;j<y+h && j<WALK_H;j++)
        for (int i=x;i<x+w && i<WALK_W;i++)
            if (i>=0 && j>=0) f[j][i]=(uint16_t)color;
}

static void dot(Frame f, int x, int y, int color) {
    bar(f,x,y,1,1,color);
}

static void cap(Frame f, const WalkerStyle *a, bool side, bool back, int y) {
    int kind=a->hat_style;
    if (!kind) return;
    bool wide=kind==1 || kind==5 || kind==9 || kind==16;
    bool visor=kind==2 || kind==12 || kind==13 || kind==17;
    if (kind==8 || kind==14) {
        for (int i=0;i<(kind==14?1:3);i++) {
            bar(f,3+i*3,y+1,3,2,65);
            bar(f,4+i*3,y+1,2,1,i==0?210:i==1?CREAM:221);
            dot(f,4+i*3,y+2,179);
        }
        return;
    }
    if (kind!=12) {
        bar(f,4,y,7,3,INK);
        bar(f,5,y,5,2,a->hat);
        bar(f,5,y+1,2,1,a->trim);
        if (kind==3 || kind==15) bar(f,6,y-1,3,1,a->trim);
    }
    bar(f,wide?1:3,y+2,wide?12:9,1,INK);
    bar(f,wide?2:4,y+2,wide?10:7,1,a->trim);
    if (side && visor) bar(f,10,y+2,3,1,a->hat);
    if (back && visor) bar(f,6,y+2,3,1,a->sleeve);
    if (kind==17 && !back) dot(f,side?9:7,y+1,44);
}

/* Give each lens a glint and a dark upper rim. Pupil columns remain
   unobstructed through every walk frame, including the smaller child faces. */
static void eyes(Frame f, const WalkerStyle *a, bool side, int y) {
    bool fine=a->frames==10 || a->frames==11, round=fine || a->frames==1;
    bool narrow=a->eye_shape==3 || a->eye_shape==10;
    if (a->frames && a->frames!=7)
        bar(f,side?6:7,y+4,side?3:1,1,fine?a->frame_light:a->glasses);
    for (int i=0;i<(side?1:2);i++) {
        int x=side?9:i?9:5, outer=side||i?1:-1;
        if (a->frames && (a->frames!=7 || side || i)) {
            bar(f,x-1,y+3,3,1,fine?a->frame_light:a->glasses);
            dot(f,x+outer,y+4,a->glasses);
            if (a->frames==8) {
                // Catch the light at the hinge, leaving the cheeks visible.
                dot(f,x+outer,y+3,SILVER);
                dot(f,x+outer,y+4,a->frame_light);
                dot(f,x+outer,y+5,a->skin_light);
            } else if (a->frames!=4)
                dot(f,x,y+6,round?a->frame_light:a->glasses);
            if (a->frames==6) {
                bar(f,x-1,y+4,3,2,a->glasses);
                dot(f,x-1,y+4,a->frame_light);
                continue;
            }
        } else if (a->eye_shape==10) {
            bar(f,x-(outer<0),y+3,2,1,a->hair_shadow);
            dot(f,x,y+4,a->skin_light);
        }
        dot(f,x-outer,y+5,a->skin_light);
        bar(f,x,y+4+narrow,1,2-narrow,a->eyes);
    }
}

static void hair(Frame f, const WalkerStyle *a, bool side, bool back, int y) {
    int h=a->hairstyle, base=a->hair, light=a->hair_light, dark=a->hair_shadow;
    bool child=a->age_stage<2;
    if (!h || h==23) {
        if (h==23) {
            bar(f,5,y+2,2,1,a->skin_light);
            dot(f,5,y+3,a->skin_light);
        }
        return;
    }
    bool long_hair=h==8 || h==9 || h==13 || (h>=17 && h<=19);
    bool tucked=h==17 || h==18;
    int l=child?4:3, right=side || child?10:11;
    if (!child) bar(f,5,y,5,1,INK);
    bar(f,l+1,y+1,right-l-1,2,INK);
    bar(f,l,y+2,right-l+1,1,INK);
    bar(f,l+1,y+2,right-l-1,1,base);
    bar(f,5,y+1,5,1,base);
    bar(f,l,y+3,1,3,INK);
    if (side) {
        bar(f,4,y+3,3,2,base);
        bar(f,4,y+5,2,1,dark);
        dot(f,6,y+5,a->skin_shadow);
        dot(f,5,y+3,light);
    } else if (back) {
        bar(f,l,y+3,right-l+1,4,INK);
        bar(f,l+1,y+3,right-l-1,3,base);
        bar(f,5,y+6,5,1,dark);
        bar(f,5,y+3,1,2,light);
    } else {
        bar(f,right,y+3,1,3,INK);
        dot(f,l,y+3,dark);
        dot(f,right,y+3,dark);
    }
    if (h==26) {
        // A raised wave over an open forehead, curling back behind the ear.
        if (!child) bar(f,4,y,3,1,dark);
        bar(f,5,y+1,4,1,light);
        dot(f,6,y+1,a->hair_glint);
        dot(f,4,y+2,light);
        if (!back) bar(f,side?8:6,y+2,3,1,a->skin_shadow);
        bar(f,l,y+3,1,2,base);
        dot(f,l-1,y+4,dark);
        if (side || back) bar(f,l,y+6,2,1,dark);
    } else if (h==25) {
        bar(f,5,y+1,3,1,light);
        dot(f,6,y+1,a->hair_glint);
        dot(f,4,y+2,light);
        if (!back) bar(f,side?8:6,y+2,side?2:3,1,a->skin);
    } else if (h==20) {
        bar(f,5,y+1,3,1,light);
        bar(f,4,y+2,2,1,light);
        if (!back) {
            bar(f,side?8:7,y+2,side?2:3,1,a->skin_shadow);
            dot(f,side?9:7,y+2,a->skin);
        }
    } else if (h==19 || h==24) {
        bar(f,5,y+1,2,1,light);
        dot(f,4,y+2,light);
        dot(f,8,y+1,light);
        if (!back) dot(f,side?8:7,y+2,a->skin_shadow);
    } else {
        bar(f,5,y+1,child?2:3,1,light);
        dot(f,4,y+2,a->hair_glint);
        if (h!=2 && h!=15 && !back) dot(f,side?7:6,y+3,base);
    }
    if (h==16 || h==18) {
        dot(f,5,y+1,SILVER);
        bar(f,4,y+2,1,2,247);
        if (!side && h==16) dot(f,10,y+2,247);
        if (back && h==18) bar(f,4,y+3,1,4,247);
    }
    if (h>=4 && h<=6) {
        dot(f,4,y,base);
        bar(f,8,y+1,2,1,light);
        dot(f,10,y,base);
    }
    if (long_hair || h==7) {
        int length=h==7?4:6;
        if (back) {
            bar(f,3,y+5,9,length,INK);
            bar(f,4,y+5,7,length-1,base);
            bar(f,5,y+5,1,length-2,h==18?247:light);
            bar(f,9,y+6,1,length-2,dark);
        } else {
            bar(f,3,y+5,side?3:1,length,INK);
            if (side) bar(f,4,y+6,1,length-2,light);
            if (!side) {
                bar(f,11,y+5,1,length,INK);
                dot(f,3,y+6,light);
                if (tucked) dot(f,11,y+5,a->skin_shadow);
            }
        }
    } else if (h==25) {
        // Low tie at the nape. The tail tapers off behind one shoulder.
        int x=side?3:back?7:3, len=child?3:5;
        if (side || back) {
            bar(f,x-1,y+6,3,len,INK);
            bar(f,x,y+7,1,len-1,light);
            bar(f,x-1,y+6,2,1,a->shirt);
            dot(f,x-1,y+6,a->shirt_light);
            bar(f,x-1,y+6+len,2,1,dark);
            dot(f,x-1,y+7+len,dark);
        } else {
            bar(f,x,y+6,1,len,dark);
            bar(f,x-1,y+8,1,len-1,base);
            dot(f,x,y+8,light);
        }
    } else if (h==10 || h==20 || h==24) {
        int x=side?2:back?6:3, top=h==10?3:5;
        int len=h==24?3:6;
        if (side || back) {
            bar(f,x,y+top,3,len-1,INK);
            bar(f,x+1,y+top+1,1,len-2,light);
            dot(f,x+1,y+top+len-1,dark);
            bar(f,x,y+top,2,1,h==20?131:base);
        } else if (h==20) {
            bar(f,3,y+top,1,3,dark);
            bar(f,10,y+top,2,len-1,base);
            dot(f,11,y+top+1,light);
            dot(f,11,y+top+len-1,dark);
        } else if (h!=24) {
            bar(f,x,y+top,1,len,dark);
            dot(f,x,y+top+2,light);
        }
    } else if (h==11) {
        bar(f,side?2:6,y,3,2,base);
        dot(f,side?3:7,y,light);
    } else if (h==12 || h==14 || h==22) {
        for (int i=0;i<(side?1:2);i++) {
            int x=side?3:i?11:3;
            bar(f,x,y+4,1,5,dark);
            dot(f,x,y+3,i?211:221);
            dot(f,x,y+5,light);
            dot(f,x,y+7,204);
        }
    }
}

static void head(Frame f, const WalkerStyle *a, bool side, bool back, int y) {
    int s=a->skin, shade=a->skin_shadow;
    int dx=side?1:0;
    int inset=a->jaw==5 && !back;
    if (a->age_stage>=2) bar(f,5,y,5,1,INK);
    bar(f,4,y+1,7,5,INK);
    bar(f,4+inset,y+6,7-inset*(side?1:2),1,INK);
    bar(f,5,y+1,5,1,shade);
    bar(f,5,y+1,3,1,s);
    bar(f,5,y+2,5,4,s);
    bar(f,5+inset,y+6,5-inset*(side?1:2),1,s);
    bar(f,4,y+3,7,3,s);
    bar(f,5+dx+inset,y+7,5-2*inset,1,INK);
    bar(f,6+dx+inset,y+7,3-2*inset,1,a->contour);
    if (side) {
        bar(f,10,y+3,1,4,INK);
        dot(f,10,y+5,shade);
    } else {
        dot(f,4,y+5,shade);
        dot(f,10,y+5,shade);
    }
    hair(f,a,side,back,y);
    if (!back) {
        if (a->jaw==1) bar(f,6+dx,y+7,3,1,shade);
        if (a->detail==2 || a->detail==5) {
            dot(f,side?6:4,y+6,a->detail==5?SILVER:221);
            if (!side) dot(f,10,y+6,a->detail==5?SILVER:221);
        }
        if (a->detail==3 || a->age_stage<2) {
            dot(f,side?7:5,y+6,a->cheek);
            if (!side) dot(f,9,y+6,a->cheek);
        }
        if (a->beard==14) {
            bar(f,5+dx,y+6,side?4:5,1,a->hair_light);
            bar(f,6+dx,y+7,3,1,a->hair);
        } else if (a->beard) {
            if (a->beard!=2 && a->beard!=5) bar(f,5+dx,y+7,5,1,a->hair);
            if (a->beard==2 || a->beard==4) bar(f,side?8:6,y+6,3,1,a->hair);
            if (a->beard!=2) {
                dot(f,side?7:5,y+6,a->hair);
                if (!side) dot(f,9,y+6,a->hair);
            }
            if (a->beard==13) {
                dot(f,side?7:5,y+6,246);
                dot(f,side?8:6,y+7,247);
                if (!side) dot(f,9,y+6,246);
            }
        }
        if (a->nose==5) {
            dot(f,side?10:7,y+(side?5:4),a->skin_light);
            dot(f,side?11:7,y+5,a->contour);
        } else if (!side) dot(f,7,y+5,shade);
        bool smile=a->expression==0 && a->eye_shape==10;
        if (!a->beard && (smile || (a->expression==1 && a->eye_shape==9))) {
            bar(f,side?8:6,y+6,side||smile?2:3,1,CREAM);
            dot(f,side?7:5,y+6,a->cheek);
            if (!side) dot(f,9,y+6,a->cheek);
            dot(f,side?8:7,y+7,a->cheek);
        } else if (a->expression==1) bar(f,side?8:6,y+6,2,1,CREAM);
        else dot(f,side?9:7,y+6,a->expression==2?a->lip:shade);
        eyes(f,a,side,y);
    }
    cap(f,a,side,back,y);
}

/* The planted shoe keeps its sole on the ground. In profile the trailing
   calf bends back at the knee and its toe lifts for the next stride. */
static void leg(Frame f, const WalkerStyle *a, int x, int belt, int step, int lift, bool side, bool far, bool right) {
    int sole=WALK_H-1-lift, foot=x+step;
    bool bare=a->pants_style==2 || a->pants_style==3;
    int cloth=far?a->trouser_shadow:a->trousers;
    int knee=(belt+sole)/2, calf=bare?a->skin:cloth;
    for (int y=belt;y<sole-1;y++) {
        int px=x+step*(y-belt+1)/(sole-belt-1);
        bar(f,px-1-(right&&!side),y,side?3:4,1,INK);
        dot(f,px,y,y>=knee?calf:cloth);
        if (!side) dot(f,px+(right?-1:1),y,bare?a->skin_shadow:a->trouser_shadow);
        if (!far && y==knee) dot(f,px,y,bare?a->skin_light:a->trouser_light);
    }
    int toe=side || right?1:-1;
    int boot=a->shoes==5?a->skin:a->footwear;
    bar(f,foot-1-(right&&!side),sole-1,side?3:4,1,INK);
    bar(f,foot-1-(toe<0),sole,4,1,INK);
    dot(f,foot,sole-1,far?a->trouser_shadow:a->shoes==5?a->skin_light:a->shoe_light);
    dot(f,foot+(side?toe:-toe),sole-1,boot);
}

static void arm(Frame f, const WalkerStyle *a, int x, int shoulder, int belt, int swing, int lift) {
    int palm=belt-lift, distance=palm-shoulder;
    bool bare=a->shirt_style==12;
    bool long_sleeve=a->shirt_style==3 || a->shirt_style==5 || a->shirt_style==7 ||
                     a->shirt_style==10 || a->shirt_style==11 || a->shirt_style==14 || a->shirt_style==15;
    int cuff=bare?shoulder:long_sleeve?palm:shoulder+2;
    for (int y=shoulder;y<=palm;y++) {
        int px=x+(distance?swing*(y-shoulder)/distance:0);
        bar(f,px-1,y,3,1,INK);
        dot(f,px,y,y>=cuff?y==palm?a->skin_light:a->skin:y==shoulder?a->shirt_light:a->sleeve);
        if (y==shoulder) {
            int inward=x<7?1:-1;
            if (x==4 || x==10) dot(f,x-inward,y,CLEAR_PIXEL);
            dot(f,x+inward,y,bare?a->skin:a->shirt);
        } else if (y==shoulder+1 && x!=6 && x!=8) {
            dot(f,x+(x<7?1:-1),y,a->sleeve);
        }
    }
    dot(f,x+swing,palm+1,INK);
}

static void torso(Frame f, const WalkerStyle *a, int y, int belt, bool side, bool back) {
    int shirt=a->shirt_style;
    int l=side?(shirt==15?6:5):4, width=side?10-l:7;
    bar(f,l,y,width,belt-y+1,INK);
    bar(f,l+1,y,width-2,belt-y,a->shirt);
    bar(f,l+1,y,width-3,1,a->shirt_light);
    bar(f,l+width-2,y+1,1,belt-y-1,a->sleeve);
    if (!back) dot(f,side?8:7,y,a->skin_shadow);
    if (shirt==2 || shirt==8) {
        bar(f,l+1,y+2,width-2,1,a->sleeve);
        if (shirt==2) bar(f,7,y,1,belt-y,a->sleeve);
    } else if (shirt==14 && !back) {
        int zip=side?8:7;
        bar(f,side?8:6,y,side?1:3,1,CREAM);
        bar(f,side?8:6,y+1,side?1:3,1,SILVER);
        if (belt>y+2) {
            dot(f,zip,y+2,CREAM);
            dot(f,zip-1,y+2,a->shirt_light);
            if (!side) dot(f,zip+1,y+2,a->sleeve);
        }
        if (belt>y+3) {
            bar(f,zip,y+3,1,belt-y-3,a->sleeve);
            dot(f,zip,y+3,SILVER);
        }
    } else if (shirt==4 || shirt==9) {
        bar(f,l+1,y,1,belt-y,a->trousers);
        bar(f,l+width-2,y,1,belt-y,a->trousers);
    } else if (shirt==12 || shirt==13) {
        int berry=side?8:6;
        dot(f,berry,y+1,65);
        dot(f,berry,y+2,shirt==13?160:180);
        if (!side) dot(f,8,y+2,shirt==13?160:108);
    }
    if (a->pants_style==3 || a->pants_style==7) {
        int hem=a->pants_style==7?WALK_H-3:belt+2;
        for (int row=belt;row<=hem;row++) {
            int extra=row>belt+1;
            bar(f,l-extra,row,width+2*extra,1,INK);
            bar(f,l-extra+1,row,width+2*extra-2,1,a->trousers);
            dot(f,l+1,row,a->trouser_light);
            dot(f,l+width-2,row,a->trouser_shadow);
        }
    } else {
        bar(f,l+1,belt,width-2,1,a->trouser_shadow);
        if (!back && !side && shirt!=13) dot(f,7,belt,137);
    }
}

void walker_frame(const WalkerStyle *a, Facing facing, unsigned stride, Frame f) {
    for (int j=0;j<WALK_H;j++) for (int i=0;i<WALK_W;i++) f[j][i]=CLEAR_PIXEL;
    const bool side=facing==EAST || facing==WEST, back=facing==NORTH, child=a->age_stage<2;
    const int heights[]={14,16,18,WALK_H,19};
    int swing=stride==1?1:stride==3?-1:0, step=swing!=0;
    int y=WALK_H-heights[a->age_stage]+step-child;
    int top=y+8, belt=top+(WALK_H-top)*5/12;
    if (side) {
        int reach=child?2:3;
        leg(f,a,step?7:6,belt,-reach*swing,swing>=0,side,true,false);
        leg(f,a,7,belt,reach*swing,swing<0,side,false,false);
        arm(f,a,8,top,belt,2*swing,0);
    } else {
        int lead=back?-swing:swing;
        leg(f,a,5,belt,0,lead<0?2:0,side,lead<0,false);
        leg(f,a,9,belt,0,lead>0?2:0,side,lead>0,true);
    }
    torso(f,a,top,belt,side,back);
    int fitted=a->shirt_style==15;
    if (side) arm(f,a,6+fitted,top,belt,-2*swing,step);
    else {
        arm(f,a,4+fitted,top,belt,0,back?swing>0:swing<0);
        arm(f,a,10-fitted,top,belt,0,back?swing<0:swing>0);
    }
    head(f,a,side,back,y);
    if (facing==WEST) {
        for (int j=0;j<WALK_H;j++) for (int i=0;i<WALK_W/2;i++) {
            uint16_t tmp=f[j][i];f[j][i]=f[j][WALK_W-1-i];f[j][WALK_W-1-i]=tmp;
        }
    }
}
