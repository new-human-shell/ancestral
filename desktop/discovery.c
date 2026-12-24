/* Match Android's NFKC/lowercase word baseline, including its UTF-16 word IDs.
 * GLib here only supplies Unicode data; no graphical toolkit is used. */
#include "ancestral.h"
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/types.h>

/* These few stable GLib 2 Unicode ABI functions have no toolkit dependencies. */
extern char *g_utf8_normalize(const char *, ssize_t, int);
extern char *g_utf8_strdown(const char *, ssize_t);
extern uint32_t g_utf8_get_char(const char *);
extern int g_unichar_isalnum(uint32_t);
extern int g_unichar_ismark(uint32_t);
extern int g_utf8_validate(const char *, ssize_t, const char **);
extern void g_free(void *);

struct words {
    uint64_t *slots;
    size_t count, capacity;
};
static void insert(struct words *set, uint32_t word) {
    if ((set->count + 1) * 2 >= set->capacity) {
        size_t old = set->capacity;
        uint64_t *previous = set->slots, *slots = calloc(old ? old * 2 : 32, sizeof(*slots));
        if (!slots) {
            perror("Preparing discovery hearts");
            exit(1);
        }
        set->slots = slots;
        set->capacity = old ? old * 2 : 32;
        set->count = 0;
        for (size_t i = 0; i < old; i++)
            if (previous[i])
                insert(set, (uint32_t)(previous[i] - 1));
        free(previous);
    }
    size_t i = (size_t)word & (set->capacity - 1);
    uint64_t value = (uint64_t)word + 1;
    while (set->slots[i] && set->slots[i] != value)
        i = (i + 1) & (set->capacity - 1);
    if (!set->slots[i]) {
        set->slots[i] = value;
        set->count++;
    }
}
static void collect(struct words *set, const char *text) {
    if (!*text || !g_utf8_validate(text, -1, NULL))
        return;
    char *normalized = g_utf8_normalize(text, -1, 3); /* G_NORMALIZE_NFKC */
    char *lower = normalized ? g_utf8_strdown(normalized, -1) : NULL;
    g_free(normalized);
    if (!lower)
        return;
    uint32_t hash = 2166136261u;
    bool active = false;
    for (const unsigned char *s = (unsigned char *)lower; *s;) {
        uint32_t cp = g_utf8_get_char((const char *)s);
        s += *s < 0x80 ? 1 : *s < 0xe0 ? 2 : *s < 0xf0 ? 3 : 4;
        if (g_unichar_isalnum(cp) || (active && g_unichar_ismark(cp))) {
            active = true;
            if (cp > 0xffff) {
                cp -= 0x10000;
                hash = (hash ^ (0xd800 + (cp >> 10))) * 16777619u;
                cp = 0xdc00 + (cp & 1023);
            }
            hash = (hash ^ cp) * 16777619u;
        } else if (active) {
            insert(set, hash);
            hash = 2166136261u;
            active = false;
        }
    }
    if (active)
        insert(set, hash);
    g_free(lower);
}
static int count_words(struct words *all, const Json *data, const Json *p) {
    int entries = 0;
    const char *keys[] = {"likes", "knows", "skills", "notes"};
    for (size_t i = 0; i < 4; i++) {
        size_t before = all->count;
        collect(all, field(p, keys[i]));
        entries += all->count > before;
    }
    const Json *note, *idea, *id;
    cJSON_ArrayForEach(note, VALUE(p, "privateNotes")) {
        size_t before = all->count;
        collect(all, field(note, "body"));
        entries += all->count > before;
    }
    cJSON_ArrayForEach(idea, VALUE(data, "projects")) {
        bool linked = false;
        cJSON_ArrayForEach(id, VALUE(idea, "members")) if (!strcmp(strval(id), field(p, "id"))) {
            linked = true;
            break;
        }
        if (linked) {
            size_t before = all->count;
            collect(all, field(idea, "title"));
            collect(all, field(idea, "description"));
            collect(all, field(idea, "notes"));
            entries += all->count > before;
        }
    }
    return entries;
}
int discovery_points(const Json *person) {
    struct words set = {0};
    const Json *v, *start = VALUE(VALUE(family, "heartStart"), "people");
    cJSON_ArrayForEach(v, VALUE(start, field(person, "id"))) if (cJSON_IsNumber(v) &&
                                                                 v->valuedouble >= 0 &&
                                                                 v->valuedouble <= UINT32_MAX)
        insert(&set, (uint32_t)v->valuedouble);
    size_t original = set.count;
    int entries = count_words(&set, family, person);
    int score = entries + (int)((set.count - original) / 30);
    free(set.slots);
    return score > 8 ? 8 : score;
}
static void initialize(const Json *data, Json *baselines, const Json *person, bool legacy) {
    const char *id = field(person, "id");
    if (!*id)
        return;
    Json *previous = VALUE(baselines, id);
    if (!legacy) {
        if (!previous)
            return;
        bool valid = cJSON_IsArray(previous);
        const Json *v;
        cJSON_ArrayForEach(v, previous) if (!cJSON_IsNumber(v) || v->valuedouble < 0 ||
                                            v->valuedouble > UINT32_MAX ||
                                            (double)(uint32_t)v->valuedouble != v->valuedouble) {
            valid = false;
            break;
        }
        if (valid)
            return;
    }
    struct words set = {0};
    count_words(&set, data, person);
    cJSON_DeleteItemFromObjectCaseSensitive(baselines, id);
    if (set.count) {
        Json *a = cJSON_CreateArray();
        put(baselines, id, a);
        for (size_t i = 0; i < set.capacity; i++)
            if (set.slots[i])
                cJSON_AddItemToArray(a, cJSON_CreateNumber((double)(set.slots[i] - 1)));
    }
    free(set.slots);
}
void discovery_baseline(Json *data) {
    Json *start = VALUE(data, "heartStart"), *v = VALUE(start, "version"),
         *baselines = VALUE(start, "people");
    bool legacy = !cJSON_IsNumber(v) || v->valuedouble != 1 || !cJSON_IsObject(baselines);
    if (legacy) {
        start = cJSON_CreateObject();
        put(data, "heartStart", start);
        put(start, "version", cJSON_CreateNumber(1));
        baselines = cJSON_CreateObject();
        put(start, "people", baselines);
    }
    initialize(data, baselines, VALUE(data, "profile"), legacy);
    Json *p;
    cJSON_ArrayForEach(p, VALUE(data, "members")) initialize(data, baselines, p, legacy);
}
