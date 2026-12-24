#define _POSIX_C_SOURCE 200809L
#include "farm.h"
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <time.h>

#define TW 48
#define TH 64
#define CLEAR UINT32_MAX
#define SIZE(a) (sizeof(a) / sizeof((a)[0]))
typedef struct {
    unsigned char styles[13];
    uint32_t colors[9];
} PortraitPreset;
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
/* Pixel geometry and all 160 starting presets come from app/src/main/assets/avatar.js. */
#include "assets/portrait-layers.h"

static int number(const Json *object, const char *key, int lo, int hi, int fallback) {
    const Json *n = VALUE(object, key);
    return cJSON_IsNumber(n) && n->valuedouble >= lo && n->valuedouble <= hi &&
                   n->valuedouble == n->valueint
               ? n->valueint
               : fallback;
}
static int person_age(const Json *person) {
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
    for (int j = 0; j < h && j + y < TH; j++)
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
static void render(const Json *person, uint32_t out[TW * TH], bool transparent) {
    const Json *a = VALUE(person, "appearance");
    int female = is_female(person), actual = person_age(person);
    PortraitPreset look = *starting_look(person);
    for (size_t i = 0; i < SIZE(style_keys); i++)
        look.styles[i] = (unsigned char)number(a, style_keys[i], 0, style_counts[i] - 1, look.styles[i]);
    for (size_t i = 0; i < SIZE(color_keys); i++) {
        const char *s = field(a, color_keys[i]);
        if (strlen(s) == 7 && s[0] == '#' && strspn(s + 1, "0123456789abcdefABCDEF") == 6)
            look.colors[i] = (uint32_t)strtoul(s + 1, NULL, 16);
    }
    const int stage_age[] = {1, 8, 15, 37, 70};
    int years = number(a, "visualAge", 0, 130, -1), age_style = look.styles[STYLE_ageLook];
    if (years < 0)
        years = age_style ? stage_age[age_style - 1] : actual < 0 ? 37 : actual;
    int visual_stage = stage(years), sample_age = age_bucket(years);
    uint32_t palette[SIZE(recipes)];
    for (size_t i = 0; i < SIZE(recipes); i++) {
        Recipe r = recipes[i];
        palette[i] = r.kind == 0   ? look.colors[r.a]
                     : r.kind == 1 ? r.a
                                   : mix(palette[r.a], palette[r.b], r.fraction);
    }
    uint32_t background = look.colors[8], light = mix(background, 0xffe5b3, .23),
             dark = mix(background, 0x49333a, .27);
    for (int y = 0; y < TH; y++) {
        uint32_t base = y == TH - 1   ? dark
                        : y >= TH - 8 ? background
                                      : mix(light, background, (double)y / TH);
        for (int x = 0; x < TW; x++) {
            bool left = y >= 4 && y < TH - 7 && y % 8 == 4 && (x == 3 || x == 4);
            bool right = y >= 7 && y - 3 < TH - 7 && y % 8 == 7 && (x == TW - 5 || x == TW - 4);
            out[y * TW + x] = transparent ? CLEAR : (left || right) ? mix(background, light, .6) : base;
        }
    }
    int proportions[][6] = {{10, 30, 28, 34, 6, 22},
                            {5, 20, 38, 44, 3, 13},
                            {2, 8, 44, 56, 1, 5},
                            {0, 0, 48, 64, 0, 0},
                            {1, 3, 46, 61, 0, 2}};
    int *pos = proportions[visual_stage];
    uint32_t layer[TW * TH];
    memset(layer, 0xff, sizeof layer);
    stamp(layer, back[look.styles[STYLE_hair]], palette);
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
    stamp(layer, face[sample_age * 4 + kind - 1], palette);
    stamp(layer, brows[female * 5 + look.styles[STYLE_brows]], palette);
    stamp(layer, eyes[look.styles[STYLE_eyeShape]], palette);
    stamp(layer, nose[sample_age * 5 + look.styles[STYLE_noseShape]], palette);
    stamp(layer, mouth[0], palette);
    stamp(layer, lines[sample_age], palette);
    stamp(layer, detail[look.styles[STYLE_detail]], palette);
    stamp(layer, facial[look.styles[STYLE_facial]], palette);
    stamp(layer, front[look.styles[STYLE_hair]], palette);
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
static unsigned char terminal_color(uint32_t rgb) {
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
    render(person, sprite, false);
    for (int j = 0; j < rows; j++)
        for (int i = 0; i < cols; i++)
            screen[j * cols + i] = terminal_color(
                sprite[((2 * j + 1) * TH / (2 * rows)) * TW + (2 * i + 1) * TW / (2 * cols)]);
    draw_image(x, y, cols, rows, screen, false);
}

void portrait_sprite(const Json *person, uint16_t *pixels, int w, int h) {
    uint32_t sprite[TW * TH];
    render(person, sprite, true);
    for (int y=0;y<h;y++) for (int x=0;x<w;x++) {
        uint32_t rgb=sprite[((2*y+1)*TH/(2*h))*TW+(2*x+1)*TW/(2*w)];
        pixels[y*w+x]=rgb==CLEAR ? CLEAR_PIXEL : terminal_color(rgb);
    }
}
