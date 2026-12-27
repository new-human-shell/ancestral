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
        if ((limit && ++length > limit) ||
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
static bool valid_voice(const Json *voice) {
    return version_one(voice) && line_ok(field(voice, "guidance"), 0, true) && lines_ok(VALUE(voice, "lines"));
}
static bool append_note(Json *notes, const char *id, const char *text, const char *created, const char *deleted) {
    Json *note = cJSON_CreateObject();
    if (!note || !cJSON_AddStringToObject(note, "id", id) || !cJSON_AddStringToObject(note, "text", text) ||
        !(created ? cJSON_AddStringToObject(note, "createdAt", created) : cJSON_AddNullToObject(note, "createdAt")) ||
        !(deleted ? cJSON_AddStringToObject(note, "deletedAt", deleted) : cJSON_AddNullToObject(note, "deletedAt")) ||
        !cJSON_AddItemToArray(notes, note)) {
        cJSON_Delete(note);
        return false;
    }
    return true;
}
static bool in_log(const Json *notes, const char *id) {
    const Json *note;
    cJSON_ArrayForEach(note, notes) {
        if (!strcmp(field(note, "id"), id))
            return true;
    }
    return false;
}
static bool trashed(const Json *note) {
    return *field(note, "deletedAt") != 0;
}
static Json *note_ids(const Json *notes) {
    Json *ids = cJSON_CreateArray();
    const Json *note;
    if (!ids)
        return NULL;
    cJSON_ArrayForEach(note, notes) {
        if (!trashed(note)) {
            Json *id = cJSON_CreateString(field(note, "id"));
            if (!id) {
                cJSON_Delete(ids);
                return NULL;
            }
            cJSON_AddItemToArray(ids, id);
        }
    }
    return ids;
}
/* Histories from another client may contain obsolete or malformed snapshots. */
static bool ordered_subset(const Json *subset, const Json *all) {
    if (!cJSON_IsArray(subset) || !subset->child)
        return false;
    const Json *next = subset->child, *id;
    cJSON_ArrayForEach(id, all) {
        if (!strcmp(strval(id), strval(next))) {
            next = next->next;
            if (!next)
                return true;
        }
    }
    return false;
}
static bool remember_voice(Json *state, const Json *voice, Json *ids) {
    Json *history = VALUE(state, "voiceHistory");
    Json *snapshot = cJSON_CreateObject(), *lines = cJSON_Duplicate(VALUE(voice, "lines"), true);
    if (!ids || !snapshot || !lines) {
        cJSON_Delete(ids);
        cJSON_Delete(snapshot);
        cJSON_Delete(lines);
        return false;
    }
    cJSON_AddItemToObjectCS(snapshot, "noteIds", ids);
    cJSON_AddItemToObjectCS(snapshot, "lines", lines);
    Json *item = history->child;
    while (item) {
        Json *next = item->next;
        if (cJSON_Compare(item, snapshot, true))
            cJSON_Delete(cJSON_DetachItemViaPointer(history, item));
        item = next;
    }
    cJSON_AddItemToArray(history, snapshot);
    return true;
}
static char *joined_notes(const Json *notes, const Json *selected_ids);
/* A pre-history backup or a partial import may only contain the playing voice. */
static bool recover_voice(Json *state, const Json *voice) {
    if (!valid_voice(voice))
        return true;
    const Json *item, *notes = VALUE(state, "voiceNotes");
    cJSON_ArrayForEach(item, VALUE(state, "voiceHistory"))
        if (cJSON_Compare(VALUE(item, "lines"), VALUE(voice, "lines"), true))
            return true;
    cJSON_ArrayForEach(item, notes) {
        if (!trashed(item) && !strcmp(field(item, "text"), field(voice, "guidance"))) {
            const char *id = field(item, "id");
            return remember_voice(state, voice, cJSON_CreateStringArray(&id, 1));
        }
    }
    char *guidance = joined_notes(notes, NULL);
    if (!guidance)
        return false;
    bool matching = !strcmp(guidance, field(voice, "guidance"));
    free(guidance);
    return !matching || remember_voice(state, voice, note_ids(notes));
}
static Json *new_voice_state(const Json *person) {
    Json *state = cJSON_CreateObject(), *notes = cJSON_CreateArray();
    const Json *saved = VALUE(person, "voiceNotes"), *past = VALUE(person, "voiceHistory");
    const Json *voice = VALUE(person, "voice"), *note;
    Json *history = cJSON_IsArray(past) ? cJSON_Duplicate(past, true) : cJSON_CreateArray();
    if (!state || !notes || !history) {
        cJSON_Delete(notes);
        cJSON_Delete(history);
        goto fail;
    }
    cJSON_AddItemToObjectCS(state, "voiceNotes", notes);
    cJSON_AddItemToObjectCS(state, "voiceHistory", history);
    if (!cJSON_AddStringToObject(state, "voiceMode", "single"))
        goto fail;
    if (cJSON_IsArray(saved) && saved->child) {
        cJSON_ArrayForEach(note, saved) {
            const char *id = field(note, "id"), *text = field(note, "text");
            const char *created = field(note, "createdAt"), *deleted = field(note, "deletedAt");
            if (*id && line_ok(text, 0, true) && !in_log(notes, id) &&
                !append_note(notes, id, text, *created ? created : NULL, *deleted ? deleted : NULL))
                goto fail;
        }
    } else if (line_ok(field(voice, "guidance"), 0, true)) {
        if (!append_note(notes, "legacy", field(voice, "guidance"), NULL, NULL))
            goto fail;
    }
    if (!recover_voice(state, voice))
        goto fail;
    return state;
fail:
    cJSON_Delete(state);
    return NULL;
}
/* Publish linked fields together, restoring the original objects on a failed/conflicting write. */
static bool save_voice_state(Json *person, const Json *state, bool change_greetings) {
    static const char *keys[] = {"voiceNotes", "voiceHistory", "voiceMode", "voice"};
    int count = change_greetings ? LEN(keys) : LEN(keys) - 1;
    Json *old[LEN(keys)] = {0}, *next[LEN(keys)] = {0};
    for (int i = 0; i < count; i++) {
        const Json *field = VALUE(state, keys[i]);
        if (field && !(next[i] = cJSON_Duplicate(field, true))) {
            while (i)
                cJSON_Delete(next[--i]);
            snprintf(notice, sizeof notice, "Out of memory while saving voice notes.");
            return false;
        }
    }
    for (int i = 0; i < count; i++) {
        old[i] = cJSON_DetachItemFromObjectCaseSensitive(person, keys[i]);
        if (next[i])
            cJSON_AddItemToObjectCS(person, keys[i], next[i]);
    }
    bool saved = store_save();
    for (int i = 0; i < count; i++) {
        if (saved)
            cJSON_Delete(old[i]);
        else {
            cJSON_DeleteItemFromObjectCaseSensitive(person, keys[i]);
            if (old[i])
                cJSON_AddItemToObjectCS(person, keys[i], old[i]);
        }
    }
    if (saved && change_greetings && used_lines)
        cJSON_DeleteItemFromObjectCaseSensitive(used_lines, field(person, "id"));
    return saved;
}
static bool timestamp_now(char stamp[32]) {
    time_t now = time(NULL);
    struct tm utc;
    return gmtime_r(&now, &utc) && strftime(stamp, 32, "%Y-%m-%dT%H:%M:%SZ", &utc);
}
static void add_voice_note(Json *person, Json *state) {
    char *draft = strdup("");
    if (!draft)
        return;
    Json *notes = VALUE(state, "voiceNotes");
    while (ask_labeled("Add a voice note", "How do they speak to you? Include nicknames, topics or an example.",
                       &draft, 0, false, "Save note")) {
        if (!line_ok(draft, 0, true)) {
            show_text("Add a voice note", "Enter a description of how they speak.");
            continue;
        }
        char id[37], stamp[32];
        id_string(id);
        if (!timestamp_now(stamp) || !append_note(notes, id, draft, stamp, NULL)) {
            show_text("Add a voice note", "Could not prepare this note for saving.");
            continue;
        }
        if (save_voice_state(person, state, false))
            break;
        cJSON_DeleteItemFromArray(notes, COUNT(notes) - 1);
        show_text("Could not save note", notice);
    }
    free(draft);
}
static char *joined_notes(const Json *notes, const Json *selected_ids) {
    const Json *wanted = selected_ids ? selected_ids->child : NULL;
    char *text = NULL;
    size_t len;
    FILE *out = open_memstream(&text, &len);
    if (!out)
        return NULL;
    bool first = true;
    const Json *note;
    cJSON_ArrayForEach(note, notes) {
        if (selected_ids) {
            if (!wanted || strcmp(field(note, "id"), strval(wanted)))
                continue;
            wanted = wanted->next;
        } else if (trashed(note))
            continue;
        if (!first)
            fputs("\n\n", out);
        fputs(field(note, "text"), out);
        first = false;
    }
    bool ok = !ferror(out);
    if (fclose(out) || !ok) {
        free(text);
        return NULL;
    }
    return text;
}
static bool generate_voice(Json *person, Json *state) {
    const Json *note, *latest = NULL;
    cJSON_ArrayForEach(note, VALUE(state, "voiceNotes"))
        if (!trashed(note))
            latest = note;
    if (!latest)
        return false;
    const char *guidance = field(latest, "text"), *id = field(latest, "id");
    Json *context = voice_context(person, guidance);
    char *payload = cJSON_PrintUnformatted(context);
    cJSON_Delete(context);
    Json *reply = payload ? ask_codex_json(farm_voice_instruction, payload) : NULL;
    free(payload);
    bool saved = false;
    if (reply && matching_reply(reply, person)) {
        Json *voice = cJSON_CreateObject();
        put(voice, "version", cJSON_CreateNumber(1));
        putstr(voice, "guidance", guidance);
        put(voice, "lines", cJSON_DetachItemFromObjectCaseSensitive(reply, "lines"));
        put(state, "voice", voice);
        if (!valid_voice(voice) || !remember_voice(state, voice, cJSON_CreateStringArray(&id, 1)))
            show_text("Could not save greetings", "Could not prepare this set of greetings.");
        else {
            saved = save_voice_state(person, state, true);
            if (!saved)
                show_text("Could not save greetings", notice);
        }
    } else if (reply) {
        show_text("Generate greetings", "The reply needs this person's ID, name and 8–24 distinct lines. "
                                        "Your current voice is still in use.");
    }
    cJSON_Delete(reply);
    return saved;
}
static bool available(const Json *entry, const Json *ids) {
    return ordered_subset(VALUE(entry, "noteIds"), ids) && lines_ok(VALUE(entry, "lines"));
}
/* Only historical sets may have multiple source notes. Recover their exact lines offline. */
static bool activate(Json *state, Json *snapshot, bool promote) {
    if (!snapshot) {
        cJSON_DeleteItemFromObjectCaseSensitive(state, "voice");
        return true;
    }
    char *guidance = joined_notes(VALUE(state, "voiceNotes"), VALUE(snapshot, "noteIds"));
    if (!guidance)
        return false;
    Json *voice = cJSON_CreateObject();
    put(voice, "version", cJSON_CreateNumber(1));
    putstr(voice, "guidance", guidance);
    put(voice, "lines", cJSON_Duplicate(VALUE(snapshot, "lines"), true));
    free(guidance);
    if (!valid_voice(voice)) {
        cJSON_Delete(voice);
        return false;
    }
    put(state, "voice", voice);
    if (promote) {
        Json *history = VALUE(state, "voiceHistory");
        cJSON_AddItemToArray(history, cJSON_DetachItemViaPointer(history, snapshot));
    }
    return true;
}
/* 0.18.1 labeled pre-update voices "legacy" and preferred the longest combination.
   Promote the original once, leaving the combined set available for explicit selection. */
void migrate_voice(Json *person) {
    Json *history = VALUE(person, "voiceHistory"), *notes = VALUE(person, "voiceNotes");
    if (!cJSON_IsArray(history) || !cJSON_IsArray(notes) || !notes->child ||
        !recover_voice(person, VALUE(person, "voice")))
        return;
    Json *ids = note_ids(notes), *item, *original = NULL, *last = NULL;
    if (!ids)
        return;
    bool combined = false;
    cJSON_ArrayForEach(item, history) {
        const Json *inputs = VALUE(item, "noteIds");
        if (!available(item, ids))
            continue;
        last = item;
        if (COUNT(inputs) > 1)
            combined = true;
        else if (!original && !strcmp(strval(AT(inputs, 0)), "legacy"))
            original = item;
    }
    cJSON_Delete(ids);
    bool reset = original && combined && strcmp(field(person, "voiceMode"), "single");
    if (activate(person, reset ? original : last, reset))
        putstr(person, "voiceMode", "single");
}
static bool use_saved(Json *person, Json *state, Json *item, bool promote) {
    if (!activate(state, item, promote)) {
        show_text("Could not save voice history", "Could not prepare this set of greetings.");
        return false;
    }
    bool saved = save_voice_state(person, state, true);
    if (!saved)
        show_text("Could not save voice history", notice);
    return saved;
}
static bool choose_greetings(Json *person, Json *state) {
    Json *ids = note_ids(VALUE(state, "voiceNotes")), *item;
    if (!ids)
        return false;
    Menu menu = {0};
    cJSON_ArrayForEach(item, VALUE(state, "voiceHistory")) {
        if (available(item, ids)) {
            const Json *lines = VALUE(item, "lines");
            bool current = cJSON_Compare(lines, VALUE(VALUE(person, "voice"), "lines"), true);
            entry(&menu, "%s%s", current ? "Current · " : "", strval(AT(lines, 0)));
        }
    }
    if (!menu.size) {
        cJSON_Delete(ids);
        show_text("Saved greetings", "Restore a voice note from Trash to use its greetings.");
        return false;
    }
    int cursor = 0;
    int position = select_row(&menu, "Saved greetings", "Choose a set to use offline.", &cursor, NULL);
    Json *selected = NULL;
    cJSON_ArrayForEach(item, VALUE(state, "voiceHistory")) {
        if (available(item, ids) && position-- == 0) {
            selected = item;
            break;
        }
    }
    cJSON_Delete(ids);
    return selected && use_saved(person, state, selected, true);
}
static bool toggle_note(Json *person, Json *state, Json *note) {
    char stamp[32];
    if (trashed(note))
        put(note, "deletedAt", cJSON_CreateNull());
    else if (timestamp_now(stamp))
        putstr(note, "deletedAt", stamp);
    else
        return false;
    Json *ids = note_ids(VALUE(state, "voiceNotes"));
    if (!ids)
        return false;
    Json *item, *last = NULL;
    cJSON_ArrayForEach(item, VALUE(state, "voiceHistory"))
        if (available(item, ids))
            last = item;
    cJSON_Delete(ids);
    return use_saved(person, state, last, false);
}
bool teach_voice(Json *person) {
    int cursor = 0;
    bool in_trash = false, greetings_changed = false;
    char title[256];
    snprintf(title, sizeof title, "Teach their voice · %s", name_of(person));
    for (;;) {
        Json *state = new_voice_state(person);
        if (!state)
            return greetings_changed;
        Json *notes = VALUE(state, "voiceNotes"), *note;
        Menu menu = {0};
        int active = 0;
        cJSON_ArrayForEach(note, notes) if (!trashed(note)) active++;
        if (!in_trash) {
            entry(&menu, "Add a note");
            if (active)
                entry(&menu, "Generate greetings from latest note");
            entry(&menu, "Trash (%d)", COUNT(notes) - active);
        } else {
            entry(&menu, "Back to voice history");
        }
        int first_note = menu.size;
        cJSON_ArrayForEach(note, notes) {
            if (trashed(note) == in_trash) {
                const char *stamp = field(note, "createdAt");
                entry(&menu, "%s   ·   %.256s", *stamp ? stamp : "Earlier note", field(note, "text"));
            }
        }
        int saved_row = menu.size;
        if (!in_trash && active && COUNT(VALUE(state, "voiceHistory")) > 1)
            entry(&menu, "Saved greetings");
        int selected = select_row(&menu, title, in_trash ? "Trashed voice notes" :
                                  active ? "Voice history" : "No voice notes yet", &cursor, NULL);
        bool generated = false;
        if (in_trash && selected <= 0) {
            cursor = 0;
            in_trash = false;
        } else if (selected < 0) {
            cJSON_Delete(state);
            return greetings_changed;
        } else if (selected == saved_row) {
            generated = choose_greetings(person, state);
        } else if (selected >= first_note) {
            int index = selected - first_note;
            cJSON_ArrayForEach(note, notes) {
                if (trashed(note) != in_trash || index-- > 0)
                    continue;
                const char *stamp = field(note, "createdAt");
                const char *actions[] = {"Read note", in_trash ? "Restore note" : "🗑  Move to trash"};
                int action = choose(*stamp ? stamp : "Earlier note", actions, LEN(actions), 0);
                if (action == 0)
                    show_text(*stamp ? stamp : "Earlier note", field(note, "text"));
                if (action == 1 && toggle_note(person, state, note))
                    greetings_changed = true;
                break;
            }
        } else if (selected == 0) {
            add_voice_note(person, state);
        } else if (selected == 1 && active) {
            generated = generate_voice(person, state);
        } else {
            in_trash = true;
            cursor = 0;
        }
        cJSON_Delete(state);
        if (generated)
            return true;
    }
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
    bool taught = valid_voice(voice);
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
