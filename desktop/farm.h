#ifndef ANCESTRAL_FARM_H
#define ANCESTRAL_FARM_H
#include "ui.h"
#include <stdint.h>

#define HOUSE_SPACING 96
#define ROOM_WIDTH 72
#define FARM_SPRITE_W 10
#define FARM_SPRITE_H 16
#define CLEAR_PIXEL 256

typedef struct {
    Json *person;
    int owner, slot;
    bool child;
    uint16_t sprite[FARM_SPRITE_W * FARM_SPRITE_H];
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
void settings_view(void);
void portrait_sprite(const Json *person, uint16_t *pixels, int w, int h);
void landscape(FarmCanvas *c, const Village *v, unsigned beat);
void room_art(FarmCanvas *c, int rooms, bool phone, unsigned beat);
void paint_character(FarmCanvas *c, int x, int y, const uint16_t *sprite, int facing, unsigned step);
#endif
