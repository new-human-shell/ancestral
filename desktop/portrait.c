#define _POSIX_C_SOURCE 200809L
#include "farm.h"
#include <stdint.h>
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <time.h>

#define TW 48
#define TH 64
#define CLEAR UINT32_MAX
#define SIZE(a) (sizeof(a) / sizeof((a)[0]))
typedef struct {
    unsigned char kind;
    unsigned int a, b;
    double fraction;
} Recipe;
typedef struct {
    unsigned char x, y, len;
    uint16_t color;
} Run;
typedef struct {
    unsigned int offset, count;
} Slice;
/* Pixel geometry and both default and named looks come from app/src/main/assets/avatar.js. */
#include "build/portrait-layers.h"

static int number(const Json *object, const char *key, int lo, int hi, int fallback) {
    const Json *n = VALUE(object, key);
    return cJSON_IsNumber(n) && n->valuedouble >= lo && n->valuedouble <= hi &&
                   n->valuedouble == n->valueint
               ? n->valueint
               : fallback;
}
int person_age(const Json *person) {
    int year, month, day;
    if (sscanf(field(person, "birthday"), "%4d-%2d-%2d", &year, &month, &day) == 3 && year >= 1800 &&
        month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        time_t now = time(NULL);
        struct tm today;
        if (localtime_r(&now, &today))
            return today.tm_year + 1900 - year -
                   (today.tm_mon + 1 < month || (today.tm_mon + 1 == month && today.tm_mday < day));
    }
    return number(person, "age", 0, 130, -1);
}
static int stage(int years) {
    return years < 0 ? 3 : years < 3 ? 0 : years < 13 ? 1 : years < 18 ? 2 : years < 60 ? 3 : 4;
}
static int age_bucket(int n) {
    const int ceilings[] = {2, 12, 17, 25, 34, 44, 54, 64, 74, 104};
    for (size_t i = 0; i < SIZE(ceilings); i++)
        if (n <= ceilings[i])
            return (int)i;
    return 10;
}
static uint32_t mix(uint32_t a, uint32_t b, double t) {
    uint32_t out = 0;
    for (int bit = 0; bit <= 16; bit += 8)
        out |= (uint32_t)(((a >> bit) & 255) * (1 - t) + ((b >> bit) & 255) * t + .5) << bit;
    return out;
}
static void stamp(uint32_t *layer, Slice s, const uint32_t *palette) {
    for (unsigned i = s.offset; i < s.offset + s.count; i++) {
        Run r = portrait_runs[i];
        uint32_t *start = layer + r.y * TW + r.x;
        for (int j = 0; j < r.len; j++)
            start[j] = palette[r.color];
    }
}
static void composite(uint32_t *out, const uint32_t *layer, int x, int y, int w, int h) {
    for (int j = y < 0 ? -y : 0; j < h && j + y < TH; j++)
        for (int i = 0; i < w && i + x < TW; i++) {
            uint32_t v = layer[((2 * j + 1) * TH / (2 * h)) * TW + (2 * i + 1) * TW / (2 * w)];
            if (v != CLEAR)
                out[(y + j) * TW + x + i] = v;
        }
}
static int is_female(const Json *person) {
    const char *sex = field(person, "sex");
    if (!*sex)
        sex = field(VALUE(person, "appearance"), "sex");
    return strcmp(sex, "Male") != 0;
}
static const PortraitPreset *starting_look(const Json *person) {
    return &presets[is_female(person)][stage(person_age(person))][number(person, "avatar", 0, 15, 0)];
}
int portrait_style_default(const Json *person, const char *key) {
    const PortraitPreset *preset = starting_look(person);
    for (size_t i = 0; i < SIZE(style_keys); i++)
        if (!strcmp(key, style_keys[i]))
            return preset->styles[i];
    return 0;
}
const char *portrait_color_default(const Json *person, const char *key, char buf[8]) {
    const PortraitPreset *preset = starting_look(person);
    for (size_t i = 0; i < SIZE(color_keys); i++)
        if (!strcmp(key, color_keys[i])) {
            snprintf(buf, 8, "#%06x", (unsigned)preset->colors[i]);
            return buf;
        }
    return "#000000";
}
static PortraitPreset resolved_look(const Json *person) {
    const Json *a = VALUE(person, "appearance");
    PortraitPreset look = *starting_look(person);
    for (size_t i = 0; i < SIZE(style_keys); i++)
        look.styles[i] = (unsigned char)number(a, style_keys[i], 0, style_counts[i] - 1, look.styles[i]);
    for (size_t i = 0; i < SIZE(color_keys); i++) {
        const char *s = field(a, color_keys[i]);
        if (strlen(s) == 7 && s[0] == '#' && strspn(s + 1, "0123456789abcdefABCDEF") == 6)
            look.colors[i] = (uint32_t)strtoul(s + 1, NULL, 16);
    }
    return look;
}
static int visual_years(const Json *person, const PortraitPreset *look) {
    const Json *a = VALUE(person, "appearance");
    const int actual = person_age(person);
    const int stage_age[] = {1, 8, 15, 37, 70};
    int years = number(a, "visualAge", 0, 130, -1), age_style = look->styles[STYLE_ageLook];
    if (years < 0)
        years = age_style ? stage_age[age_style - 1] : actual < 0 ? 37 : actual;
    return years;
}
/* Write just the editable visual fields. Identity and any extension data stay in place. */
static void set_preset(Json *a, const Json *person, int i) {
    const PortraitPreset *look = &named_presets[i].look;
    putstr(a, "sex", is_female(person) ? "Female" : "Male");
    put(a, "stage", cJSON_CreateNumber(stage(person_age(person))));
    for (int j = 0; j < STYLE_COUNT; j++)
        put(a, style_keys[j], cJSON_CreateNumber(look->styles[j]));
    for (int j = 0; j < LEN(color_keys); j++) {
        char hex[8];
        snprintf(hex, sizeof(hex), "#%06x", (unsigned)look->colors[j]);
        putstr(a, color_keys[j], hex);
    }
    for (int j = 0; j < LEN(preset_traits); j++) {
        const char *value = named_presets[i].traits[j];
        if (value)
            put(a, preset_traits[j], cJSON_Parse(value));
        else
            cJSON_DeleteItemFromObjectCaseSensitive(a, preset_traits[j]);
    }
}
static bool matching_traits(const Json *a, const Json *b) {
    for (int j = 0; j < LEN(preset_traits); j++) {
        const Json *current = VALUE(a, preset_traits[j]);
        const Json *proposed = VALUE(b, preset_traits[j]);
        if ((current || proposed) && !cJSON_Compare(current, proposed, 1))
            return false;
    }
    return true;
}
bool choose_portrait_preset(Json *person) {
    Json *previews[LEN(named_presets)];
    Menu choices = {.previews = previews};
    const PortraitPreset current = resolved_look(person);
    const Json *appearance = VALUE(person, "appearance");
    int cursor = 0;
    for (int i = 0; i < LEN(named_presets); i++) {
        const PortraitPreset *look = &named_presets[i].look;
        entry(&choices, "%s", named_presets[i].label);
        previews[i] = cJSON_CreateObject();
        Json *a = cJSON_CreateObject();
        set_preset(a, person, i);
        if (!memcmp(current.styles, look->styles, sizeof(current.styles)) &&
            !memcmp(current.colors, look->colors, sizeof(current.colors)) &&
            matching_traits(appearance, a))
            cursor = i;
        put(previews[i], "appearance", a);
    }
    int pick = select_row(&choices, "Appearance presets", "Preview with arrows. Enter applies the look. Esc cancels.",
                          &cursor, NULL);
    for (int i = 0; i < LEN(previews); i++)
        cJSON_Delete(previews[i]);
    if (pick < 0)
        return false;
    set_preset(VALUE(person, "appearance"), person, pick);
    return true;
}
static void render(const Json *person, uint32_t out[TW * TH], bool transparent) {
    int female = is_female(person);
    PortraitPreset look = resolved_look(person);
    int years = visual_years(person, &look), visual_stage = stage(years), sample_age = age_bucket(years);
    uint32_t palette[SIZE(recipes)];
    for (size_t i = 0; i < SIZE(recipes); i++) {
        Recipe r = recipes[i];
        palette[i] = r.kind == 0   ? look.colors[r.a]
                     : r.kind == 1 ? r.a
                                   : mix(palette[r.a], palette[r.b], r.fraction);
    }
    uint32_t bg=look.colors[8],light=mix(bg,0xffe5b3,.23),dark=mix(bg,0x49333a,.27);
    uint32_t sky=mix(light,mix(bg,0xfff1ca,.43),.4), cloud=mix(light,mix(bg,0xfff1ca,.43),.75);
    uint32_t near=mix(bg,dark,.3), fence=mix(bg,dark,.65);
    for (int x=0;x<TW;x++) {
        int col=x&~1;
        int crest=45-(int)round(4*cos(col*.13)), field_y=49-(int)round(3*sin(col*.11));
        for (int y=0;y<TH;y++) {
            uint32_t tone=y<18?sky:light;
            if ((y==6 && x>=3 && x<11) || (y==5 && x>=5 && x<9)) tone=cloud;
            if (y>=crest) tone=bg;
            if (y>=field_y) tone=near;
            if (y==TH-6 || (x>=3 && (x-3)%9==0 && y>=TH-8 && y<TH-2)) tone=fence;
            out[y*TW+x]=transparent?CLEAR:tone;
        }
    }
    int proportions[][6] = {{10, 30, 28, 34, 6, 22},
                            {5, 20, 38, 44, 3, 13},
                            {2, 8, 44, 56, 1, 5},
                            {0, 0, 48, 64, 0, 0},
                            {1, 3, 46, 61, 0, 2}};
    int *pos = proportions[visual_stage];
    // Match the mobile portrait's head offset while keeping the shoes grounded.
    if (visual_stage >= 3) {
        const char *stature = field(VALUE(person, "appearance"), "stature");
        int hem = !strcmp(stature, "short") ? 4 : !strcmp(stature, "tall") ? -2 : 0;
        pos[1] += hem;
        pos[3] -= hem;
        pos[5] += hem;
    }
    uint32_t layer[TW * TH];
    memset(layer, 0xff, sizeof layer);
    const Json *appearance = VALUE(person, "appearance");
    bool groomed = cJSON_IsTrue(VALUE(appearance, "groomed"));
    bool tucked = groomed && look.styles[STYLE_hair] == 26;
    if (!tucked) stamp(layer, back[look.styles[STYLE_hair]], palette);
    composite(out, layer, pos[4], pos[5], TW - 2 * pos[4], TH - 2 * pos[4]);
    memset(layer, 0xff, sizeof layer);
    stamp(layer, legs[look.styles[STYLE_pants]], palette);
    stamp(layer, shoes[look.styles[STYLE_shoes]], palette);
    stamp(layer, shirt[look.styles[STYLE_shirt]], palette);
    composite(out, layer, pos[0], pos[1], pos[2], pos[3]);
    memset(layer, 0xff, sizeof layer);
    int kind = look.styles[STYLE_faceShape];
    if (!kind)
        kind = (female || years < 13) ? 1 : 2;
    stamp(layer, face[sample_age * (style_counts[STYLE_faceShape] - 1) + kind - 1], palette);
    if (look.styles[STYLE_hair] == 25 || look.styles[STYLE_hair] == 20)
        stamp(layer, swept_light[sample_age], palette);
    bool beaming = look.styles[STYLE_eyeShape] == 9 && look.styles[STYLE_expression] == 1;
    bool smiling = look.styles[STYLE_eyeShape] == 10 && look.styles[STYLE_expression] == 0;
    const Slice *smile = beaming ? wide_grin : smiling ? soft_smile : NULL;
    if (smile)
        stamp(layer, smile[0], palette);
    stamp(layer, smiling && look.styles[STYLE_brows] == 6 ? smile_brows[female]
        : brows[female * style_counts[STYLE_brows] + look.styles[STYLE_brows]], palette);
    stamp(layer, smile ? smile[1] : eyes[look.styles[STYLE_eyeShape]], palette);
    stamp(layer, smiling && look.styles[STYLE_noseShape] == 1 ? smile_nose[sample_age]
        : nose[sample_age * style_counts[STYLE_noseShape] + look.styles[STYLE_noseShape]], palette);
    stamp(layer, smile ? smile[2] : mouth[look.styles[STYLE_expression]], palette);
    if (!cJSON_IsTrue(VALUE(appearance, "smoothSkin")))
        stamp(layer, lines[sample_age], palette);
    stamp(layer, detail[look.styles[STYLE_detail]], palette);
    const Slice *beard = groomed && look.styles[STYLE_expression] == 1 ? neat_beard : facial;
    stamp(layer, beard[look.styles[STYLE_facial]], palette);
    stamp(layer, tucked ? neat_front[0] : front[look.styles[STYLE_hair]], palette);
    stamp(layer, frames[look.styles[STYLE_glasses]], palette);
    stamp(layer, hat[look.styles[STYLE_hat]], palette);
    composite(out, layer, pos[4], pos[5], TW - 2 * pos[4], TH - 2 * pos[4]);
}
static int channel(int n) {
    const int edges[] = {48, 116, 156, 196, 236};
    for (size_t i = 0; i < SIZE(edges); i++)
        if (n < edges[i])
            return (int)i;
    return 5;
}
static int distance(int a, int b) {
    int d = a - b;
    return d * d;
}
unsigned char terminal_color(uint32_t rgb) {
    const int levels[] = {0, 95, 135, 175, 215, 255};
    int r = (rgb >> 16) & 255, g = (rgb >> 8) & 255, b = rgb & 255;
    int i = channel(r), j = channel(g), k = channel(b);
    int t = ((r + g + b) / 3 - 8 + 5) / 10;
    t = t < 0 ? 0 : t > 23 ? 23 : t;
    int gray = 8 + 10 * t;
    if (distance(r, gray) + distance(g, gray) + distance(b, gray) <
        distance(r, levels[i]) + distance(g, levels[j]) + distance(b, levels[k]))
        return (unsigned char)(232 + t);
    return (unsigned char)(16 + 36 * i + 6 * j + k);
}
void walker_style(const Json *person, WalkerStyle *out) {
    PortraitPreset look = resolved_look(person);
    const uint32_t *c = look.colors;
    *out = (WalkerStyle){
        .pet=pet_breed(person), .skin=terminal_color(c[0]), .skin_shadow=terminal_color(mix(c[0],0x59403b,.35)),
        .skin_light=terminal_color(mix(c[0],0xfff1ca,.54)),
        .contour=terminal_color(mix(c[0],0x421e2d,.75)), .cheek=terminal_color(mix(c[0],0xf4776e,.48)),
        .lip=terminal_color(mix(c[0],0x7e233c,.74)), .hair_shadow=terminal_color(mix(c[1],0x241b29,.68)),
        .frame_light=terminal_color(mix(c[6],c[0],.58)), .eye_shape=look.styles[STYLE_eyeShape],
        .detail=look.styles[STYLE_detail], .jaw=look.styles[STYLE_faceShape], .nose=look.styles[STYLE_noseShape],
        .shirt_light=terminal_color(mix(c[3],0xffe1ba,.39)), .trouser_light=terminal_color(mix(c[4],0xffe3c5,.28)),
        .trouser_shadow=terminal_color(mix(c[4],0x231a2c,.53)), .shoe_light=terminal_color(mix(c[7],0xffe09e,.42)),
        .hair_glint=terminal_color(mix(c[1],0xffe1b5,.49)),
        .hair=terminal_color(c[1]), .hair_light=terminal_color(mix(c[1],0xd8a981,.30)),
        .eyes=terminal_color(mix(c[2],0x261c26,.32)), .shirt=terminal_color(c[3]), .sleeve=terminal_color(mix(c[3],0x342e39,.45)),
        .trousers=terminal_color(c[4]), .footwear=terminal_color(c[7]), .hat=terminal_color(c[5]),
        .trim=terminal_color(mix(c[5],0xffdb9c,.42)), .glasses=terminal_color(c[6]),
        .hairstyle=look.styles[STYLE_hair], .hat_style=look.styles[STYLE_hat],
        .frames=look.styles[STYLE_glasses], .beard=look.styles[STYLE_facial],
        .expression=look.styles[STYLE_expression],
        .shirt_style=look.styles[STYLE_shirt], .pants_style=look.styles[STYLE_pants],
        .age_stage=(unsigned char)stage(visual_years(person,&look)), .shoes=look.styles[STYLE_shoes],
    };
}
void portrait_at(const Json *person, int x, int y) {
    int cols = width - x, rows = (height - y - 1) * 2;
    if (cols < 6 || rows < 8)
        return;
    if (cols > TW)
        cols = TW;
    if (cols * TH / TW > rows)
        cols = rows * TW / TH;
    rows = (cols * TH / TW) & ~1;
    uint32_t sprite[TW * TH];
    unsigned char screen[TW * TH];
    int breed=pet_breed(person);
    if (breed>=0) {
        uint16_t pet[TW*TH];
        pet_sprite(breed,SOUTH,0,pet,cols,rows);
        for (int i=0;i<cols*rows;i++) screen[i]=pet[i]==CLEAR_PIXEL?151:(unsigned char)pet[i];
        draw_image(x,y,cols,rows,screen,false);
        return;
    }
    render(person, sprite, false);
    for (int j = 0; j < rows; j++)
        for (int i = 0; i < cols; i++)
            screen[j * cols + i] = terminal_color(
                sprite[((2 * j + 1) * TH / (2 * rows)) * TW + (2 * i + 1) * TW / (2 * cols)]);
    draw_image(x, y, cols, rows, screen, false);
}

void portrait_sprite(const Json *person, uint16_t *pixels, int w, int h) {
    uint32_t sprite[TW * TH];
    int breed=pet_breed(person);
    if (breed>=0) { pet_sprite(breed,SOUTH,0,pixels,w,h);return; }
    render(person, sprite, true);
    for (int y=0;y<h;y++) for (int x=0;x<w;x++) {
        uint32_t rgb=sprite[((2*y+1)*TH/(2*h))*TW+(2*x+1)*TW/(2*w)];
        pixels[y*w+x]=rgb==CLEAR ? CLEAR_PIXEL : terminal_color(rgb);
    }
}
