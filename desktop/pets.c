#include "farm.h"
#include "assets/farm-pets.h"
#include <string.h>

static const char *const species_names[]={"Dog","Cat","Rabbit"};
static const char *const breed_names[]={"Jack Russell Terrier","Golden Retriever","Pomeranian",
                                        "Orange Tabby","White Cat","Black Cat",
                                        "Holland Lop","Dutch Rabbit","Angora Rabbit"};
int pet_breed(const Json *p) {
    const Json *pet=VALUE(p,"pet");
    const char *species=field(pet,"species"), *breed=field(pet,"breed");
    int first=-1;
    for (int i=0;i<LEN(breed_names);i++) {
        if (strcmp(species,farm_pet_species[i])) continue;
        if (first<0) first=i;
        if (!strcmp(breed,farm_pet_breeds[i])) return i;
    }
    return first;
}
const char *pet_breed_name(int breed) { return breed_names[breed]; }
int choose_pet(int selected, const char **preset_name) {
    const char *choices[LEN(species_names)+1];
    int count=LEN(species_names);
    for (int i=0;i<count;i++) choices[i]=species_names[i];
    if (preset_name) {
        *preset_name="";
        choices[count++]="Solomon   ·   Orange tabby preset";
    }
    int species=choose("Kind of pet",choices,count,selected<0?0:selected/3);
    if (species<0) return -1;
    if (preset_name && species==LEN(species_names)) {
        *preset_name="Solomon";
        for (int i=0;i<LEN(farm_pet_breeds);i++)
            if (!strcmp(farm_pet_breeds[i],"orange-tabby")) return i;
        return -1;
    }
    int breed=choose("Breed or coat",breed_names+3*species,3,
                     selected>=0 && species==selected/3 ? selected%3 : 0);
    return breed<0?-1:species*3+breed;
}
void set_pet_breed(Json *p, int breed) {
    Json *pet=VALUE(p,"pet");
    if (!cJSON_IsObject(pet)) {
        pet=cJSON_CreateObject();
        put(p,"pet",pet);
    }
    putstr(pet,"species",farm_pet_species[breed]);
    putstr(pet,"breed",farm_pet_breeds[breed]);
    putstr(p,"relation",species_names[breed/3]);
}
void pet_sprite(int breed,Facing facing,unsigned pose,uint16_t *pixels,int w,int h) {
    static unsigned char palette[LEN(farm_pet_palette)];
    static bool ready;
    if (!ready) {
        for (int i=1;i<LEN(farm_pet_palette);i++) palette[i]=terminal_color(farm_pet_palette[i]);
        ready=true;
    }
    int angle=facing==SOUTH?0:facing==NORTH?1:2;
    for (int y=0;y<h;y++) for (int x=0;x<w;x++) {
        int i=(2*x+1)*24/(2*w), j=(2*y+1)*32/(2*h);
        int index=farm_pet_pixels[breed][angle][pose][j][facing==WEST?23-i:i];
        pixels[y*w+x]=index?palette[index]:CLEAR_PIXEL;
    }
}
