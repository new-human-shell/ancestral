/* Local homestead activities. Shared content lives in the mobile bundle.
   This garden travels with the terminal backup, not the online yard. */
#include "farm.h"
#include <stdio.h>
#include <string.h>

typedef struct { const char *key, *name; } Crop;
typedef struct { const char *title, *text; } Chapter;
#include "build/world.h"

void bookshelf(void) {
    static int book, chapter[2];
    const Chapter *volumes[] = {worth, on_time};
    const int lengths[] = {LEN(worth), LEN(on_time)};
    for (;;) {
        int n = choose("Bookshelf", titles, LEN(titles), book);
        if (n < 0) return;
        book = n;
        const Chapter *pages = volumes[n];
        int count = lengths[n], *cursor = &chapter[n];
        for (;;) {
            Menu m = {0};
            for (int i = 0; i < count; i++)
                entry(&m, "%s", pages[i].title);
            if (select_row(&m, titles[n], "Choose a chapter. Left and Right turn to the next section.",
                           cursor, NULL) < 0)
                break;
            for (;;) {
                int step = read_chapter(pages[*cursor].title, pages[*cursor].text);
                if (!step || *cursor + step < 0 || *cursor + step >= count)
                    break;
                *cursor += step;
            }
        }
    }
}

static const char *const beds[] = {"1","2","3","4","5","6","7","8","9"};
static Json *yard(void) { return VALUE(family, "ttyGarden"); }
static Json *plot(int i) { return VALUE(VALUE(yard(), "plots"), beds[i]); }
static int water(void) {
    Json *n = VALUE(yard(), "water");
    return cJSON_IsNumber(n) && n->valueint >= 0 && n->valueint <= CAN ? n->valueint : CAN;
}
static int picked(int i) {
    Json *n = VALUE(VALUE(yard(), "harvest"), crops[i].key);
    return cJSON_IsNumber(n) && n->valueint > 0 ? n->valueint : 0;
}
static Json *ensure(Json *parent, const char *key) {
    if (!cJSON_IsObject(VALUE(parent, key)))
        put(parent, key, cJSON_CreateObject());
    return VALUE(parent, key);
}

Bed garden_bed(int index, time_t now) {
    Json *p = plot(index), *wet = VALUE(p, "wet");
    const char *key = field(p, "crop");
    for (int i = 0; i < LEN(crops); i++)
        if (!strcmp(crops[i].key, key)) {
            if (!cJSON_IsNumber(wet) || !(wet->valuedouble >= 0 && wet->valuedouble <= (double)now))
                return (Bed){DRY, i};
            double age = (double)now - wet->valuedouble;
            return (Bed){age >= RIPE_SEC ? RIPE : age >= SPROUT_SEC ? SPROUT : WATERED, i};
        }
    return (Bed){BARE, -1};
}

void backpack(void) {
    char summary[96];
    snprintf(summary, sizeof summary, "Water  %d / %d     Refill at the garden barrel.", water(), CAN);
    Menu m = {0};
    for (int i = 0; i < LEN(crops); i++)
        entry(&m, "%5d   %s", picked(i), crops[i].name);
    int cursor = 0;
    select_row(&m, "Backpack  /  Harvest", summary, &cursor, NULL);
}

void garden(int selected) {
    static int last_crop;
    int cursor = selected;
    const int refill = LEN(beds);
    for (;;) {
        time_t now = time(NULL);
        Menu m = {0};
        char summary[160];
        snprintf(summary, sizeof summary,
                 "Water  %d / %d    Sprout in %ds    Ripe in %ds    Esc  Leave",
                 water(), CAN, SPROUT_SEC, RIPE_SEC);
        for (int i = 0; i < LEN(beds); i++) {
            Bed b = garden_bed(i, now);
            if (b.stage == WATERED || b.stage == SPROUT) {
                time_t due = (time_t)VALUE(plot(i), "wet")->valuedouble +
                             (b.stage == WATERED ? SPROUT_SEC : RIPE_SEC);
                if (!m.refresh_at || m.refresh_at > due) m.refresh_at = due;
            }
            const char *action[] = {"Plant", "Water", "Watered", "Sprout", "Harvest"};
            entry(&m, "%d   %-12s  %s", i + 1,
                  b.stage == BARE ? "Open bed" : crops[b.crop].name, action[b.stage]);
        }
        entry(&m, "Refill can at the rain barrel");
        entry(&m, "Backpack");
        int n = select_row(&m, "Kitchen garden", summary, &cursor, NULL);
        if (n == -2) continue;
        if (n < 0) return;
        if (n > refill) {
            backpack();
            continue;
        }
        if (n == refill) {
            put(ensure(family, "ttyGarden"), "water", cJSON_CreateNumber(CAN));
            persist();
            cursor = 0;
            continue;
        }
        Bed b = garden_bed(n, time(NULL));
        if (b.stage == BARE) {
            const char *options[LEN(crops)];
            for (int i = 0; i < LEN(crops); i++) options[i] = crops[i].name;
            int choice = choose("Seeds  /  Choose a crop", options, LEN(crops), last_crop);
            if (choice < 0) continue;
            last_crop = choice;
            Json *plots = ensure(ensure(family, "ttyGarden"), "plots");
            Json *p = cJSON_CreateObject();
            putstr(p, "crop", crops[choice].key);
            put(plots, beds[n], p);
        } else if (b.stage == DRY) {
            if (!water()) {
                cursor = refill;
                continue;
            }
            put(yard(), "water", cJSON_CreateNumber(water() - 1));
            put(plot(n), "wet", cJSON_CreateNumber((double)time(NULL)));
            cursor = (n + 1) % LEN(beds);
        } else if (b.stage == RIPE) {
            Json *harvest = ensure(yard(), "harvest");
            put(harvest, crops[b.crop].key, cJSON_CreateNumber((double)picked(b.crop) + 1));
            cJSON_DeleteItemFromObjectCaseSensitive(VALUE(yard(), "plots"), beds[n]);
        } else {
            continue;
        }
        persist();
    }
}
