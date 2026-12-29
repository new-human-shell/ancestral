#include "../farm.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>

static void movement(void) {
    Resident residents[6]={0};
    int counts[]={5};
    Village v={.people=residents,.occupants=counts,.count=1,.houses=2};
    const Point solid_outside[]={{0,5},{-30,2},{31,7},{-34,9},{28,34},{-44,41},{53,12},{-96,3}};
    const Point solid_inside[]={{10,18},{59,18},{7,31},{57,33},{72,18}};
    for (int i=0;i<LEN(solid_outside);i++) assert(!farm_passable(&v,-1,solid_outside[i],NULL));
    for (int i=0;i<LEN(solid_inside);i++) assert(!farm_passable(&v,0,solid_inside[i],NULL));
    const Point floor_outside[]={{0,8},{-34,12},{28,37},{53,24},{-96,10}};
    const Point floor_inside[]={{12,21},{57,37},{68,26},{72,26},{75,26}};
    for (int i=0;i<LEN(floor_outside);i++) assert(farm_passable(&v,-1,floor_outside[i],NULL));
    for (int i=0;i<LEN(floor_inside);i++) assert(farm_passable(&v,0,floor_inside[i],NULL));
    Point player={0,8};
    Facing facing=SOUTH;
    unsigned stride=0;
    assert(!farm_move_player(&v,-1,&player,&facing,&stride,(Point){0,7}));
    assert(facing==NORTH && stride==0 && player.y==8);
    for (int y=9;y<=11;y++) assert(farm_move_player(&v,-1,&player,&facing,&stride,(Point){0,y}));
    assert(facing==SOUTH && walk_frame(stride)==1);
    for (int dx=-1;dx<=1;dx+=2) for (int dy=-1;dy<=1;dy+=2) {
        Point diagonal={0,16};
        unsigned steps=0;
        assert(farm_move_player(&v,-1,&diagonal,&facing,&steps,(Point){dx,16+dy}));
        assert(diagonal.x==dx && diagonal.y==16+dy && steps==1);
    }
    // Both endpoints are free, but crossing a building corner is still blocked.
    Point corner={17,8};
    assert(farm_passable(&v,-1,corner,NULL) && farm_passable(&v,-1,(Point){18,7},NULL));
    assert(!farm_move_player(&v,-1,&corner,&facing,&stride,(Point){18,7}));
    assert(corner.x==17 && corner.y==8);
    v.count=6;
    for (int i=1;i<v.count;i++) {
        residents[i].slot=i-1;
        residents[i].child=i==2;
        place_resident(&residents[i]);
        assert(farm_passable(&v,0,residents[i].feet,&residents[i]));
        assert(!farm_passable(&v,0,residents[i].feet,NULL));
    }
    player=residents[2].feet;
    player.y+=3;
    Point stopped=residents[2].feet;
    unsigned bearings=0;
    for (int t=0;t<200;t++) {
        move_residents(&v,0,player,3);
        for (int i=1;i<v.count;i++) {
            assert(farm_passable(&v,0,residents[i].feet,&residents[i]));
            if (residents[i].walking) bearings |= 1u<<residents[i].facing;
        }
    }
    assert(bearings==15 && residents[1].stride>30 && residents[5].stride>30);
    assert(residents[2].feet.x==stopped.x && residents[2].feet.y==stopped.y);
    assert(residents[3].stride==0);
}

typedef uint16_t Frame[WALK_H][WALK_W];
static void faces(void) {
    // The unscaled face must stay intact at every height and throughout a
    // stride, including behind wire frames, two-tone glasses and hat brims.
    WalkerStyle look={.pet=-1,.skin=222,.skin_shadow=179,.skin_light=230,.eyes=234,.glasses=236,
                      .frame_light=244,.hair=58,.hair_light=101,.lip=131,.shirt=37};
    const int heights[]={14,16,18,20,19};
    Frame idle,step;
    for (int age=0;age<LEN(heights);age++) for (int style=0;style<=11;style++) {
        look.age_stage=age;
        look.frames=style;
        look.hairstyle=style==11?24:style==8?25:22;
        look.hat_style=style;
        look.eye_shape=style==11?10:9;
        for (Facing f=SOUTH;f<=EAST;f++) {
            walker_frame(&look,f,0,idle);
            walker_frame(&look,f,1,step);
            int top=WALK_H-heights[age]-(age<2);
            for (int j=0;j<8;j++) assert(!memcmp(step[top+j+1],idle[top+j],sizeof(step[0])));
            int count=0;
            for (int i=0;i<WALK_W;i++) count+=step[top+1+5][i]==look.eyes;
            assert(count==(f==NORTH||style==6?0:f==SOUTH?2:1));
        }
    }
}
static void characters(void) {
    Frame a,b,front,side;
    WalkerStyle look={.pet=-1,.skin=222,.skin_shadow=179,.shirt=37,.sleeve=30,.eyes=234,.hairstyle=9,
                      .hair=58,.hair_light=101,.trousers=25,.footwear=95,.age_stage=3};
    for (Facing f=SOUTH;f<=EAST;f++) {
        walker_frame(&look,f,0,a);
        walker_frame(&look,f,1,b);
        assert(memcmp(a,b,sizeof(a)));
        walker_frame(&look,f,3,a);
        assert(memcmp(a,b,sizeof(a)));
    }
    walker_frame(&look,SOUTH,1,front);
    walker_frame(&look,NORTH,1,a);
    assert(memcmp(front,a,sizeof(front)));
    walker_frame(&look,EAST,1,side);
    assert(memcmp(side,a,sizeof(side)) && memcmp(side,front,sizeof(side)));
    walker_frame(&look,WEST,1,b);
    for (int y=0;y<WALK_H;y++) for (int x=0;x<WALK_W;x++)
        assert(side[y][x]==b[y][WALK_W-1-x]);
    // The same hair color should still show the silver strands from every angle.
    for (Facing f=SOUTH;f<=EAST;f++) {
        look.hairstyle=17;
        walker_frame(&look,f,0,a);
        look.hairstyle=18;
        walker_frame(&look,f,0,b);
        assert(memcmp(a,b,sizeof(a)));
    }
    // Shaved skin follows the complexion, independent of beard color.
    look.hairstyle=23;
    look.skin_light=230;
    for (Facing f=SOUTH;f<=EAST;f++) {
        look.hair=58;
        walker_frame(&look,f,0,a);
        look.hair=235;
        walker_frame(&look,f,0,b);
        assert(!memcmp(a,b,sizeof(a)));
        assert(a[2][f==WEST?8:5]==look.skin_light);
        look.beard=13;
        walker_frame(&look,f,0,b);
        assert((memcmp(a,b,sizeof(a))!=0)==(f!=NORTH));
        look.beard=0;
    }
    unsigned char ground[30*30], before[sizeof(ground)];
    signed char depth[sizeof(ground)];
    memset(ground,22,sizeof(ground));
    memset(before,22,sizeof(before));
    memset(depth,20,sizeof(depth));
    FarmCanvas c={.w=30,.h=30,.ink=ground,.depth=depth};
    paint_character(&c,(Point){15,19},&look,SOUTH,0);
    assert(!memcmp(ground,before,sizeof(ground)));
    paint_character(&c,(Point){15,20},&look,SOUTH,0);
    assert(memcmp(ground,before,sizeof(ground)));
}

static void preset_features(void) {
    Frame basic,styled;
    WalkerStyle look={.pet=-1,.skin=222,.eyes=234,.hair=58,.hair_light=101,.hair_shadow=52,
                      .hair_glint=180,.hat=236,.trim=244,.age_stage=3};
    for (Facing f=SOUTH;f<=EAST;f++) {
        look.hat_style=0;
        look.hairstyle=1;
        walker_frame(&look,f,0,basic);
        look.hairstyle=26;
        walker_frame(&look,f,0,styled);
        assert(memcmp(basic,styled,sizeof(basic)));
        look.beard=14;
        walker_frame(&look,f,0,basic);
        assert((memcmp(basic,styled,sizeof(basic))!=0)==(f!=NORTH));
        if (f==SOUTH) {
            assert(basic[7][5]!=look.hair && basic[7][7]==look.hair && basic[7][9]!=look.hair);
        }
        look.beard=0;
        look.hairstyle=2;
        look.hat_style=2;
        walker_frame(&look,f,0,basic);
        look.hat_style=17;
        walker_frame(&look,f,0,styled);
        // The stitching is visible from the front and sides, with a projecting bill in profile.
        assert((memcmp(basic,styled,sizeof(basic))!=0)==(f!=NORTH));
        if (f==EAST || f==WEST) assert(styled[2][f==EAST?12:1]==look.hat);
    }
}

static void fitted_look(void) {
    Json *person=cJSON_Parse("{\"appearance\":{\"faceShape\":5,\"noseShape\":5,\"shirt\":15,"
                             "\"hat\":17,\"hair\":2,\"facial\":0,\"glasses\":0,\"skin\":\"#efb39e\"}}");
    WalkerStyle look;
    walker_style(person,&look);
    cJSON_Delete(person);
    assert(look.jaw==5 && look.nose==5 && look.shirt_style==15);
    WalkerStyle original=look;
    original.jaw=3;
    original.nose=4;
    original.shirt_style=3;
    Frame old,now;
    for (Facing f=SOUTH;f<=EAST;f++) {
        walker_frame(&original,f,0,old);
        walker_frame(&look,f,0,now);
        // The fitted sleeves narrow the silhouette without shifting the feet.
        int edge=f==EAST?5:f==WEST?WALK_W-1-5:3;
        assert(old[10][edge]!=CLEAR_PIXEL && now[10][edge]==CLEAR_PIXEL);
        assert(!memcmp(old[WALK_H-1],now[WALK_H-1],sizeof(now[0])));
        if (f==NORTH) assert(!memcmp(old,now,8*sizeof(now[0])));
        else if (f==SOUTH) {
            assert(now[6][4]==CLEAR_PIXEL && now[6][10]==CLEAR_PIXEL);
            assert(now[4][7]==look.skin_light && now[5][7]==look.contour);
        } else {
            assert(now[5][f==EAST?11:WALK_W-1-11]==look.contour);
        }
    }
}

static void portrait_height(void) {
    Json *person=cJSON_Parse("{\"appearance\":{\"visualAge\":30,\"hair\":27,\"pants\":8,\"shoes\":6}}");
    Json *look=VALUE(person,"appearance");
    uint16_t normal[48*64],tall[48*64],shorter[48*64];
    portrait_sprite(person,normal,48,64);
    putstr(look,"stature","tall");
    portrait_sprite(person,tall,48,64);
    putstr(look,"stature","short");
    portrait_sprite(person,shorter,48,64);
    // The crown shifts with adult height while the shoes stay on one baseline.
    assert(!memcmp(normal+2*48,tall,24*48*sizeof(*normal)));
    assert(!memcmp(normal,shorter+4*48,24*48*sizeof(*normal)));
    assert(memcmp(tall,shorter,sizeof(tall)));
    assert(!memcmp(tall+61*48,shorter+61*48,3*48*sizeof(*tall)));
    cJSON_Delete(person);
}

static void pets(void) {
    uint16_t front[9][24*32],right[24*32],left[24*32],back[24*32];
    Json *member=cJSON_Parse("{\"id\":\"one\",\"name\":\"Clover\",\"pet\":{\"tag\":\"garden\"}}");
    assert(pet_breed(member)==-1);
    for (int breed=0;breed<9;breed++) {
        set_pet_breed(member,breed);
        assert(pet_breed(member)==breed && !strcmp(field(VALUE(member,"pet"),"tag"),"garden"));
        assert(!strcmp(field(member,"id"),"one") && !strcmp(field(member,"name"),"Clover"));
        pet_sprite(breed,SOUTH,0,front[breed],24,32);
        pet_sprite(breed,NORTH,0,back,24,32);
        assert(memcmp(front[breed],back,sizeof(back)));
        for (int angle=0;angle<4;angle++) {
            pet_sprite(breed,EAST,1+angle,right,24,32);
            pet_sprite(breed,WEST,1+angle,left,24,32);
            for (int y=0;y<32;y++) for (int x=0;x<24;x++) assert(left[y*24+x]==right[y*24+23-x]);
        }
        pet_sprite(breed,EAST,1,right,24,32);
        pet_sprite(breed,EAST,3,left,24,32);
        assert(memcmp(right,left,sizeof(right)));
        for (int i=0;i<breed;i++) assert(memcmp(front[i],front[breed],sizeof(front[i])));
    }
    cJSON_Delete(member);
}

int main(void) {
    movement();
    faces();
    characters();
    preset_features();
    fitted_look();
    portrait_height();
    pets();
    puts("Footprints, occupied tiles, indoor routes, depth ordering, directional walk cycles and 9 pets passed.");
    return 0;
}
