/* The same dialogue catalog, instruction and limits are compiled into both Linux interfaces. */
#define _GNU_SOURCE
#include "assets/farm-dialogue.h"
#include "farm.h"
#include <ctype.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/types.h>

/* Stable GLib Unicode functions, also used by the existing discovery code. */
extern int g_utf8_validate(const char *, ssize_t, const char **);
extern uint32_t g_utf8_get_char(const char *);
extern int g_unichar_isalnum(uint32_t);
extern int g_unichar_isspace(uint32_t);
extern int g_unichar_iscntrl(uint32_t);
extern char *g_utf8_normalize(const char *, ssize_t, int);
extern char *g_utf8_strdown(const char *, ssize_t);
extern void g_free(void *);
extern uint32_t g_random_int(void);

static Json *catalog, *used_lines;

static const char *next_char(const char *p) {
    p++;
    while (((unsigned char)*p & 0xc0) == 0x80)
        p++;
    return p;
}
static bool line_ok(const char *s, int limit, bool multi) {
    if (!s || !*s || !g_utf8_validate(s, -1, NULL))
        return false;
    int length = 0;
    bool content = false;
    for (; *s; s = next_char(s)) {
        uint32_t ch = g_utf8_get_char(s);
        if (++length > limit ||
            (g_unichar_iscntrl(ch) && !(multi && (ch == '\n' || ch == '\r' || ch == '\t'))))
            return false;
        if (!g_unichar_isspace(ch))
            content = true;
    }
    return content;
}
static char *line_key(const char *s) {
    char *normalized = g_utf8_normalize(s, -1, 1); /* canonical composition (NFC) */
    char *lower = g_utf8_strdown(normalized, -1);
    g_free(normalized);
    char *out = lower;
    bool space = false;
    for (const char *p = lower; *p;) {
        const char *next = next_char(p);
        if (g_unichar_isspace(g_utf8_get_char(p))) {
            space = out > lower;
        } else {
            if (space)
                *out++ = ' ';
            memmove(out, p, (size_t)(next - p));
            out += next - p;
            space = false;
        }
        p = next;
    }
    *out = 0;
    return lower;
}
static bool lines_ok(const Json *lines) {
    int count = COUNT(lines), used = 0;
    if (!cJSON_IsArray(lines) || count < VOICE_MIN_LINES || count > VOICE_MAX_LINES)
        return false;
    char *keys[VOICE_MAX_LINES];
    bool valid = true;
    const Json *line;
    cJSON_ArrayForEach(line, lines) {
        if (!line_ok(strval(line), VOICE_MAX_LINE, false)) {
            valid = false;
            break;
        }
        char *key = line_key(strval(line));
        for (int i = 0; i < used; i++)
            if (!strcmp(key, keys[i]))
                valid = false;
        keys[used++] = key;
        if (!valid)
            break;
    }
    for (int i = 0; i < used; i++)
        g_free(keys[i]);
    return valid;
}
static bool version_one(const Json *o) {
    const Json *version = VALUE(o, "version");
    return cJSON_IsObject(o) && cJSON_IsNumber(version) && version->valuedouble == 1;
}
static void context_string(Json *source, const char *key, const char *s, int limit) {
    if (!g_utf8_validate(s, -1, NULL))
        return;
    const char *end = s;
    while (*end && limit-- > 0)
        end = next_char(end);
    char *text = strndup(s, (size_t)(end - s));
    if (text) {
        putstr(source, key, text);
        free(text);
    }
}
static Json *voice_context(const Json *person, const char *guidance) {
    Json *context = cJSON_CreateObject();
    putstr(context, "personId", field(person, "id"));
    putstr(context, "personName", field(person, "name"));
    putstr(context, "listenerName", field(VALUE(family, "profile"), "name"));
    context_string(context, "relationship", field(person, "relation"), 160);
    const int age = person_age(person);
    put(context, "age", age >= 0 ? cJSON_CreateNumber(age) : cJSON_CreateNull());
    const char *traits[] = {"likes", "knows", "skills"};
    for (int i = 0; i < LEN(traits); i++)
        context_string(context, traits[i], field(person, traits[i]), 360);
    putstr(context, "guidance", guidance);
    return context;
}
static bool matching_reply(const Json *reply, const Json *person) {
    return version_one(reply) && COUNT(reply) == 4 &&
           !strcmp(field(reply, "personId"), field(person, "id")) &&
           !strcmp(field(reply, "personName"), field(person, "name")) && lines_ok(VALUE(reply, "lines"));
}
bool teach_voice(Json *person) {
    char guidance[4 * VOICE_MAX_GUIDANCE + 1] = "";
    const char *saved = field(VALUE(person, "voice"), "guidance");
    if (line_ok(saved, VOICE_MAX_GUIDANCE, true))
        snprintf(guidance, sizeof guidance, "%s", saved);
    char title[256];
    snprintf(title, sizeof title, "Teach their voice · %s", name_of(person));
    while (ask_labeled(title, "Tell Codex how they speak to you. Include nicknames, topics or an example.", guidance,
               sizeof guidance, false, "Generate")) {
        if (!line_ok(guidance, VOICE_MAX_GUIDANCE, true)) {
            show_text(title, "Describe their voice in 1–1600 characters.");
            continue;
        }
        Json *context = voice_context(person, guidance);
        char *payload = cJSON_PrintUnformatted(context);
        cJSON_Delete(context);
        if (!payload)
            return false;
        Json *reply = ask_codex_json(farm_voice_instruction, payload);
        free(payload);
        if (!reply)
            continue;
        if (!matching_reply(reply, person)) {
            cJSON_Delete(reply);
            show_text(title, "The reply needs this person's ID, name and 8–24 distinct lines. Your current "
                             "voice is still in use.");
            continue;
        }
        Json *voice = cJSON_CreateObject();
        put(voice, "version", cJSON_CreateNumber(1));
        putstr(voice, "guidance", guidance);
        put(voice, "lines", cJSON_DetachItemFromObjectCaseSensitive(reply, "lines"));
        cJSON_Delete(reply);
        Json *old = cJSON_DetachItemFromObjectCaseSensitive(person, "voice");
        put(person, "voice", voice);
        if (store_save()) {
            cJSON_Delete(old);
            if (used_lines)
                cJSON_DeleteItemFromObjectCaseSensitive(used_lines, field(person, "id"));
            return true;
        }
        cJSON_DeleteItemFromObjectCaseSensitive(person, "voice");
        put(person, "voice", old);
        show_text(title, notice);
        return false;
    }
    return false;
}
static bool contains_line(const Json *array, const char *text) {
    const Json *item;
    cJSON_ArrayForEach(item, array) {
        if (!strcmp(strval(item), text))
            return true;
    }
    return false;
}
/* Fold punctuation, spaces and accents like the portable catalog's JS selector. */
static char *fold(const char *s) {
    char *normalized = g_utf8_normalize(s, -1, 2); /* compatibility decomposition (NFKD) */
    char *lower = g_utf8_strdown(normalized ? normalized : "", -1);
    g_free(normalized);
    char *out = lower;
    bool space = false;
    for (const char *p = lower; *p;) {
        const char *next = next_char(p);
        uint32_t ch = g_utf8_get_char(p);
        if (g_unichar_isalnum(ch)) {
            if (space)
                *out++ = ' ';
            memmove(out, p, (size_t)(next - p));
            out += next - p;
            space = false;
        } else if (ch < 0x0300 || ch > 0x036f) {
            space = out > lower;
        }
        p = next;
    }
    *out = 0;
    return lower;
}
static const char *group_for(const Json *person) {
    int age = person_age(person);
    if (age >= 0 && age < 18)
        return age < 2 ? "baby" : age < 6 ? "young" : age < 13 ? "child" : "teen";
    char *text = fold(field(person, "relation"));
    char *rel = !strncmp(text, "my ", 3) ? text + 3 : text;
    if (!strncmp(rel, "step ", 5))
        memmove(rel + 4, rel + 5, strlen(rel + 5) + 1);
    const char *category = "general";
    const Json *group;
    cJSON_ArrayForEach(group, VALUE(catalog, "roles")) {
        if (contains_line(group, rel)) {
            category = group->string;
            break;
        }
    }
    g_free(text);
    return age < 0 && !strcmp(category, "adultChild") ? "child" : category;
}
typedef struct {
    const Json *history;
    const char *line, *avoid;
    unsigned unseen;
} Choice;
/* Reservoir sampling gives each eligible, unseen line an equal chance. */
static void consider(Choice *choice, const Json *lines) {
    const Json *line;
    cJSON_ArrayForEach(line, lines) {
        const char *s = strval(line);
        if (*s && (!choice->avoid || strcmp(choice->avoid, s)) && !contains_line(choice->history, s) &&
            g_random_int() % (++choice->unseen) == 0)
            choice->line = s;
    }
}
static bool matches_topic(const char *profile, const Json *words) {
    const Json *word;
    cJSON_ArrayForEach(word, words) {
        const char *key = strval(word);
        size_t length = strlen(key);
        if (!length)
            continue;
        const char *match = profile;
        while ((match = strstr(match, key))) {
            if ((match == profile || match[-1] == ' ') && (!match[length] || match[length] == ' '))
                return true;
            match += length;
        }
    }
    return false;
}
const char *farm_voice_line(const Json *person) {
    if (!catalog)
        catalog = cJSON_Parse(farm_dialogue_json);
    if (!used_lines)
        used_lines = cJSON_CreateObject();
    Json *history = list(used_lines, field(person, "id"));
    const Json *voice = VALUE(person, "voice"), *custom = VALUE(voice, "lines");
    bool taught =
        version_one(voice) && line_ok(field(voice, "guidance"), VOICE_MAX_GUIDANCE, true) && lines_ok(custom);
    const Json *groups = VALUE(catalog, "byGroup");
    const char *category = group_for(person);
    Choice choice = {.history = history};
    bool child = !strcmp(category, "baby") || !strcmp(category, "young") || !strcmp(category, "child") ||
                 !strcmp(category, "teen");
    char *traits = NULL, *profile = NULL, *avoid = NULL;
    if (!child && !taught &&
        asprintf(&traits, "%s %s %s", field(person, "likes"), field(person, "knows"),
                 field(person, "skills")) >= 0) {
        profile = fold(traits);
        free(traits);
    }
    for (int pass = 0; pass < 2; pass++) {
        if (taught) {
            consider(&choice, custom);
        } else {
            if (profile) {
                const Json *topic;
                cJSON_ArrayForEach(topic, VALUE(catalog, "topics")) if (matches_topic(profile, topic))
                    consider(&choice, VALUE(groups, topic->string));
            }
            if (!choice.line || COUNT(history) || (strcmp(category, "general") && g_random_int() % 2))
                consider(&choice, VALUE(groups, category));
            if (!child && COUNT(history)) {
                if (strcmp(category, "general"))
                    consider(&choice, VALUE(groups, "general"));
                time_t now = time(NULL);
                struct tm local;
                if (localtime_r(&now, &local)) {
                    if (local.tm_hour < 11)
                        consider(&choice, VALUE(groups, "morning"));
                    if (local.tm_hour >= 18)
                        consider(&choice, VALUE(groups, "evening"));
                }
            }
        }
        if (choice.line || pass)
            break;
        avoid = strdup(strval(AT(history, COUNT(history) - 1)));
        choice.avoid = avoid;
        while (history->child)
            cJSON_DeleteItemFromArray(history, 0);
    }
    g_free(profile);
    free(avoid);
    if (!choice.line)
        return "Come sit with me a minute.";
    cJSON_AddItemToArray(history, cJSON_CreateString(choice.line));
    return choice.line;
}
