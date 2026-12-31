#ifndef ANCESTRAL_FARM_H
#define ANCESTRAL_FARM_H
#include "ui.h"
#include <stdint.h>

#define HOUSE_SPACING 96
#define ROOM_WIDTH 72
#define FARM_SPRITE_W 10
#define FARM_SPRITE_H 16
#define CLEAR_PIXEL 256

#define WALK_W 14
#define WALK_H 20
typedef enum { SOUTH, WEST, NORTH, EAST } Facing;
typedef struct { int x, y; } Point;
typedef struct {
    unsigned char skin, skin_shadow, skin_light, hair, hair_light, eyes, shirt, sleeve, trousers, footwear, hat, trim, glasses;
    unsigned char contour, hair_shadow, frame_light, lip, cheek, eye_shape, detail, jaw, nose;
    unsigned char shirt_light, trouser_light, trouser_shadow, shoe_light, hair_glint;
    int pet;
    unsigned char hairstyle, hat_style, frames, beard, shirt_style, pants_style, age_stage, shoes, expression;
} WalkerStyle;
typedef struct {
    Json *person;
    int owner, slot;
    bool child;
    WalkerStyle look;
    Point home, feet;
    Facing facing;
    unsigned stride, rest, waypoint, greetings;
    bool walking;
} Resident;
typedef struct {
    Resident *people;
    int *street, *occupants;
    int count, houses;
} Village;
typedef struct {
    int x, y, col, row, w, h;
    /* World coordinates of the top-left pixel. One terminal cell contains two pixels. */
    unsigned char *ink;
    signed char *depth;
    int baseline;
} FarmCanvas;

void village_open(Village *v);
void village_close(Village *v);
char *house_name(const Village *v, int owner);
void housing_settings(void);
void farm_speech(Json *person, const char *source, const char *body);
void farm_talk(Json *person);
const char *farm_voice_line(const Json *person);
bool teach_voice(Json *person);
int person_age(const Json *person);
void farm_walk(void);
void bookshelf(void);
void garden(int selected);
void backpack(void);
typedef enum { BARE, DRY, WATERED, SPROUT, RIPE } Growth;
typedef struct { Growth stage; int crop; } Bed;
Bed garden_bed(int index, time_t now);
void garden_art(FarmCanvas *c, time_t now);
void settings_view(void);
void portrait_sprite(const Json *person, uint16_t *pixels, int w, int h);
void landscape(FarmCanvas *c, const Village *v, unsigned beat);
void room_art(FarmCanvas *c, int rooms, bool phone, unsigned beat);
unsigned char terminal_color(uint32_t rgb);
int pet_breed(const Json *person);
const char *pet_breed_name(int breed);
int choose_pet(int selected, const char **preset_name);
void set_pet_breed(Json *person, int breed);
void pet_sprite(int breed, Facing facing, unsigned pose, uint16_t *pixels, int w, int h);
void walker_style(const Json *person, WalkerStyle *look);
void walker_frame(const WalkerStyle *look, Facing facing, unsigned stride, uint16_t frame[WALK_H][WALK_W]);
void paint_character(FarmCanvas *c, Point feet, const WalkerStyle *look, Facing facing, unsigned stride);
void place_resident(Resident *person);
bool farm_passable(const Village *v, int owner, Point feet, const Resident *ignore);
void move_residents(Village *v, int owner, Point player, int conversation);
bool farm_move_player(const Village *v, int owner, Point *feet, Facing *facing, unsigned *stride, Point next);
unsigned walk_frame(unsigned distance);
int farm_rooms(const Village *v, int owner);
#endif
