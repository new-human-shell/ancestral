#include "farm.h"
#include <stdlib.h>

int farm_rooms(const Village *v, int owner) {
    int count=(v->occupants[owner]+3)/4;
    return count>0?count:1;
}

/* Inclusive rectangles in art pixels. The feet are five pixels wide and two deep;
   shoulders, roofs, leaves and other elevated details do not determine contact. */
static bool touches(Point p, int left, int top, int right, int bottom) {
    return p.x+2>=left && p.x-2<=right && p.y>=top && p.y-1<=bottom;
}
static bool near_feet(Point a, Point b) {
    return abs(a.x-b.x)<=4 && abs(a.y-b.y)<=1;
}
static bool room_floor(const Village *v, int owner, Point p) {
    int end=farm_rooms(v,owner)*ROOM_WIDTH;
    if (p.x<3 || p.x>end-4 || p.y<15 || p.y>39) return false;
    int room=p.x/ROOM_WIDTH;
    /* Include the divider of the adjacent room when its edge meets either foot. */
    for (int r=room;r<=room+1;r++) {
        int seam=r*ROOM_WIDTH;
        if (seam>0 && seam<end && touches(p,seam-2,0,seam+1,40)
            && (p.y-1<23 || p.y>28)) return false;
    }
    p.x-=room*ROOM_WIDTH;
    return !touches(p,6,15,18,19) && !touches(p,49,16,67,19) &&
           !touches(p,4,29,12,32) && !touches(p,53,32,62,35);
}
static bool outside_floor(const Village *v, Point p) {
    if (p.x<-(v->houses-1)*HOUSE_SPACING-46 || p.x>55 || p.y< -9 || p.y>42) return false;
    for (int y=p.y-1;y<=p.y;y++) {
        int offset=(y/8)%3;
        /* The path continues across the stream as a bridge. */
        if ((y<21 || y>28) && touches(p,49+offset,y,55+offset,y)) return false;
    }
    int nearest=(-p.x+HOUSE_SPACING/2)/HOUSE_SPACING;
    for (int i=nearest-1;i<=nearest+1;i++) {
        if (i<0 || i>=v->houses) continue;
        Point q={p.x+i*HOUSE_SPACING,p.y};
        if (touches(q,-16,-24,15,6) || touches(q,14,3,18,5) ||
            touches(q,-43,0,-23,2) || touches(q,23,-3,45,-1) ||
            touches(q,-36,8,-31,10) || touches(q,25,33,30,35) ||
            touches(q,-45,39,-43,42) || touches(q,25,4,39,13)) return false;
    }
    return true;
}
bool farm_passable(const Village *v, int owner, Point feet, const Resident *ignore) {
    if (owner<0) return outside_floor(v,feet);
    if (!room_floor(v,owner,feet)) return false;
    for (int i=1;i<v->count;i++) {
        const Resident *r=&v->people[i];
        if (r!=ignore && r->owner==owner && near_feet(feet,r->feet)) return false;
    }
    return true;
}
unsigned walk_frame(unsigned distance) { return distance/3%4; }
static Facing heading(Point a, Point b) {
    if (b.x!=a.x) return b.x>a.x?EAST:WEST;
    return b.y>a.y?SOUTH:NORTH;
}
bool farm_move_player(const Village *v,int owner,Point *feet,Facing *face,unsigned *stride,Point next) {
    int dx=abs(next.x-feet->x), dy=abs(next.y-feet->y);
    if (dx>1 || dy>1 || (!dx && !dy)) return false;
    *face=heading(*feet,next);
    /* A diagonal must clear both edges of the player's footprint. */
    if (dx && dy && (!farm_passable(v,owner,(Point){feet->x,next.y},NULL) ||
                     !farm_passable(v,owner,(Point){next.x,feet->y},NULL))) return false;
    if (!farm_passable(v,owner,next,NULL)) return false;
    *feet=next;
    (*stride)++;
    return true;
}
void place_resident(Resident *r) {
    const Point adults[]={{22,20},{40,19},{47,29},{19,33}};
    const Point children[]={{47,23},{58,23},{44,17},{64,27}};
    r->home=(r->child?children:adults)[r->slot%4];
    r->home.x+=(r->slot/4)*ROOM_WIDTH;
    r->feet=r->home;
    r->facing=SOUTH;
    r->rest=4+(unsigned)r->slot%7;
    r->waypoint=1;
}

void move_residents(Village *v,int owner,Point player,int conversation) {
    static const Point circuit[]={{0,0},{3,0},{3,3},{0,3}};
    if (owner<0) return;
    for (int i=1;i<v->count;i++) {
        Resident *r=&v->people[i];
        if (r->owner!=owner) continue;
        r->walking=false;
        if (i==conversation || (abs(player.x-r->feet.x)<=6 && abs(player.y-r->feet.y)<=5)) continue;
        if (r->rest) {r->rest--;continue;}
        Point goal={r->home.x+circuit[r->waypoint].x,r->home.y+circuit[r->waypoint].y};
        Point trial=r->feet;
        if (trial.x!=goal.x) trial.x+=(goal.x>trial.x)?1:-1;
        else if (trial.y!=goal.y) trial.y+=(goal.y>trial.y)?1:-1;
        if ((trial.x!=r->feet.x || trial.y!=r->feet.y) &&
            farm_passable(v,owner,trial,r) && !near_feet(trial,player)) {
            r->facing=heading(r->feet,trial);
            r->feet=trial;
            r->walking=true;
            ++r->stride;
            continue;
        }
        r->waypoint=(r->waypoint+1)%4;
        r->rest=3+(unsigned)(r->slot%5);
    }
}
