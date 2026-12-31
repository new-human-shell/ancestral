#define _POSIX_C_SOURCE 200809L
#include "farm.h"
#include "build/styles.h"
#include "assets/palettes.h"
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>

const char *name_of(const Json *p) {
    const char *s = field(p, "name");
    return *s ? s : "Unnamed";
}
Json *person_at(int index) {
    return index ? AT(VALUE(family, "members"), index - 1) : VALUE(family, "profile");
}

struct trait {
    const char *key, *label;
    const char *const *opts;
};
static const struct trait traits[] = {{"hair", "Hair", styles_hair},
                                      {"hat", "Hat", styles_hat},
                                      {"glasses", "Glasses", styles_glasses},
                                      {"facial", "Facial hair", styles_facial},
                                      {"detail", "Face details", styles_detail},
                                      {"expression", "Expression", styles_expression},
                                      {"ageLook", "Visual age", styles_ageLook},
                                      {"faceShape", "Face shape", styles_faceShape},
                                      {"eyeShape", "Eyes", styles_eyeShape},
                                      {"noseShape", "Nose", styles_noseShape},
                                      {"brows", "Brows", styles_brows},
                                      {"shirt", "Top", styles_shirt},
                                      {"pants", "Bottoms", styles_pants},
                                      {"shoes", "Shoes", styles_shoes}};
static const struct {
    const char *key, *label;
} colors[] = {{"skin", "Skin tone"},          {"hairColor", "Hair color"},
              {"eyes", "Eye color"},          {"background", "Portrait background"},
              {"hatColor", "Hat color"},      {"shirtColor", "Top color"},
              {"pantsColor", "Bottom color"}, {"glassesColor", "Frame color"},
              {"shoeColor", "Shoe color"}};
static const struct Swatch *palettes[] = {palette_skin,       palette_hairColor,    palette_eyes,
                                          palette_background, palette_hatColor,     palette_shirtColor,
                                          palette_pantsColor, palette_glassesColor, palette_shoeColor};
static int val(const Json *a, const char *k, int fallback) {
    const Json *v = VALUE(a, k);
    return cJSON_IsNumber(v) ? v->valueint : fallback;
}
static const char *color(const Json *p, const Json *a, int i, char buf[8]) {
    const char *s = field(a, colors[i].key);
    return *s ? s : portrait_color_default(p, colors[i].key, buf);
}
static bool hexcolor(const char *s) {
    return strlen(s) == 7 && s[0] == '#' && strspn(s + 1, "0123456789abcdefABCDEF") == 6;
}
static void appearance(Json *p) {
    Json *a = VALUE(p, "appearance");
    if (!cJSON_IsObject(a)) {
        put(p, "appearance", cJSON_CreateObject());
        a = VALUE(p, "appearance");
    }
    if (!*field(a, "sex"))
        putstr(a, "sex", *field(p, "sex") ? field(p, "sex") : "Female");
    int cur = 0;
    for (;;) {
        Menu menu = {0};
        entry(&menu, "Presets…");
        for (int k = 0; k < LEN(traits); k++) {
            int n = 0;
            while (traits[k].opts[n])
                n++;
            int i = val(a, traits[k].key, portrait_style_default(p, traits[k].key));
            if (i < 0 || i >= n)
                i = 0;
            entry(&menu, "%s   ·   %s", traits[k].label, traits[k].opts[i]);
        }
        char default_color[8];
        for (int i = 0; i < LEN(colors); i++)
            entry(&menu, "%s   ·   %s", colors[i].label, color(p, a, i, default_color));
        int age = val(a, "visualAge", -1);
        if (age >= 0)
            entry(&menu, "Exact visual age   ·   %d", age);
        else
            entry(&menu, "Exact visual age   ·   Automatic");
        int k = select_row(&menu, "Appearance", name_of(p), &cur, p);
        if (k < 0)
            return;
        if (k == 0) {
            if (choose_portrait_preset(p))
                persist();
            continue;
        }
        k--;
        if (k == LEN(traits) + LEN(colors)) {
            char years[16] = "";
            if (age >= 0)
                snprintf(years, sizeof(years), "%d", age);
            if (!ask("Exact visual age", "Age in years from 0 to 130. Leave empty for automatic.", years,
                     sizeof(years), false))
                continue;
            if (*years &&
                (strspn(years, "0123456789") != strlen(years) || strlen(years) > 3 || atoi(years) > 130)) {
                show_text("Exact visual age", "Enter an age from 0 to 130.");
                continue;
            }
            put(a, "ageLook", cJSON_CreateNumber(0));
            if (*years)
                put(a, "visualAge", cJSON_CreateNumber(atoi(years)));
            else
                cJSON_DeleteItemFromObjectCaseSensitive(a, "visualAge");
            persist();
            continue;
        }
        if (k < LEN(traits)) {
            int n = 0;
            while (traits[k].opts[n])
                n++;
            int i = val(a, traits[k].key, portrait_style_default(p, traits[k].key));
            if (i < 0 || i >= n)
                i = 0;
            int next = choose(traits[k].label, traits[k].opts, n, i);
            if (next >= 0) {
                put(a, traits[k].key, cJSON_CreateNumber(next));
                if (!strcmp(traits[k].key, "ageLook"))
                    cJSON_DeleteItemFromObjectCaseSensitive(a, "visualAge");
                persist();
            }
        } else {
            int i = k - LEN(traits);
            char hex[16];
            snprintf(hex, sizeof(hex), "%s", color(p, a, i, default_color));
            const struct Swatch *swatch = palettes[i];
            int selected = 0;
            Menu options = {0};
            entry(&options, "Custom color…");
            for (int j = 0; swatch[j].name; j++) {
                entry(&options, "%s   ·   %s", swatch[j].name, swatch[j].hex);
                if (!strcasecmp(swatch[j].hex, hex))
                    selected = j + 1;
            }
            int pick = select_row(&options, colors[i].label, name_of(p), &selected, p);
            if (pick < 0)
                continue;
            if (pick > 0) {
                putstr(a, colors[i].key, swatch[pick - 1].hex);
                persist();
                continue;
            }
            if (ask(colors[i].label, "Hex color, for example #a9c790.", hex, sizeof(hex), false)) {
                if (!hexcolor(hex)) {
                    show_text("Color", "Use # followed by six hex digits.");
                    continue;
                }
                putstr(a, colors[i].key, hex);
                persist();
            }
        }
    }
}

static const struct {
    const char *key, *label;
    size_t size;
} fields[] = {{"name", "Name", 151},
              {"relation", "Relationship", 151},
              {"sex", "Sex", 16},
              {"birthday", "Birthday", 16},
              {"age", "Age", 8},
              {"phone", "Phone number", 81},
              {"likes", "Things they like", BODY_MAX},
              {"knows", "Things they know", BODY_MAX},
              {"skills", "Things they can do", BODY_MAX},
              {"notes", "Notes", BODY_MAX}};
static const char *display_field(Json *p, int i, char buffer[40]) {
    if (i == 4) {
        Json *v = VALUE(p, "age");
        if (cJSON_IsNumber(v)) {
            snprintf(buffer, 40, "%d", v->valueint);
            return buffer;
        }
    }
    return field(p, fields[i].key);
}
static void remove_member(Json *p) {
    const char *id = field(p, "id");
    cJSON_DeleteItemFromObjectCaseSensitive(VALUE(family, "drafts"), id);
    cJSON_DeleteItemFromObjectCaseSensitive(VALUE(VALUE(family, "settings"), "chatChannels"), id);
    cJSON_DeleteItemFromObjectCaseSensitive(VALUE(VALUE(family, "heartStart"), "people"), id);
    Json *project, *task;
    cJSON_ArrayForEach(project, VALUE(family, "projects")) {
        Json *names = VALUE(project, "members");
        for (int i = COUNT(names) - 1; i >= 0; i--)
            if (!strcmp(strval(AT(names, i)), id))
                cJSON_DeleteItemFromArray(names, i);
        cJSON_ArrayForEach(task, VALUE(project, "tasks")) if (!strcmp(field(task, "assignee"), id))
            putstr(task, "assignee", "");
    }
    cJSON_Delete(cJSON_DetachItemViaPointer(VALUE(family, "members"), p));
    persist();
}
static bool edit_pet(Json *p) {
    int cur=0;
    for (;;) {
        Menu m={0};
        entry(&m,"Name   ·   %s",name_of(p));
        entry(&m,"Breed or coat   ·   %s",pet_breed_name(pet_breed(p)));
        entry(&m,"Things they like   ·   %s",field(p,"likes"));
        entry(&m,"Notes   ·   %s",field(p,"notes"));
        entry(&m,"Remove from family");
        int i=select_row(&m,"Edit pet",name_of(p),&cur,p);
        if (i<0) return false;
        if (i==0) text_edit(p,"name","Name",151,true);
        if (i==1) {
            int n=choose_pet(pet_breed(p),NULL);
            if (n>=0) {set_pet_breed(p,n);persist();}
        }
        if (i==2) text_edit(p,"likes","Things they like",BODY_MAX,false);
        if (i==3) text_edit(p,"notes","Notes",BODY_MAX,false);
        if (i==4 && confirm("Remove pet","Remove this pet from your family?")) {remove_member(p);return true;}
    }
}
static bool edit_profile(Json *p) {
    if (pet_breed(p)>=0) return edit_pet(p);
    int cur = 0;
    for (;;) {
        Menu m = {0};
        char buf[40];
        for (int i = 0; i < LEN(fields); i++)
            entry(&m, "%s   ·   %s", fields[i].label, display_field(p, i, buf));
        entry(&m, "Appearance…");
        if (p != person_at(0))
            entry(&m, "Remove from family");
        int i = select_row(&m, "Edit profile", name_of(p), &cur, p);
        if (i < 0)
            return false;
        if (i > LEN(fields)) {
            if (confirm("Remove family member", "Remove this profile and its project assignments?")) {
                remove_member(p);
                return true;
            }
            continue;
        }
        if (i == LEN(fields)) {
            appearance(p);
            continue;
        }
        if (i == 2) {
            const char *choices[] = {"Female", "Male"};
            option_edit(p, "sex", "Sex", choices, 2);
            continue;
        }
        if (i == 3 || i == 4) {
            char value[24];
            snprintf(value, sizeof(value), "%s", display_field(p, i, buf));
            if (!ask(fields[i].label,
                     i == 3 ? "YYYY-MM-DD, or leave empty." : "Age in years, or leave empty.", value,
                     sizeof(value), false))
                continue;
            if (i == 3) {
                if (!date_ok(value, true)) {
                    show_text("Birthday", "Enter a past or current date from 1800 onward.");
                    continue;
                }
                putstr(p, "birthday", value);
                if (*value)
                    put(p, "age", cJSON_CreateNull());
            } else {
                if (*value && (strspn(value, "0123456789") != strlen(value) || strlen(value) > 3 ||
                               atoi(value) > 130)) {
                    show_text("Age", "Enter an age from 0 to 130.");
                    continue;
                }
                if (*value && *field(p, "birthday") && !confirm("Age", "Replace the birthday with this age?"))
                    continue;
                put(p, "age", *value ? cJSON_CreateNumber(atoi(value)) : cJSON_CreateNull());
                if (*value)
                    putstr(p, "birthday", "");
            }
            persist();
            continue;
        }
        text_edit(p, fields[i].key, fields[i].label, fields[i].size, i == 0);
    }
}
static const char *kinds[] = {"Interest", "Knowledge", "Skill", "Idea to explore", "Memory", "Other"};
static void private_notes(Json *p) {
    int cur = 0;
    for (;;) {
        Menu m = {0};
        Json *a = list(p, "privateNotes"), *n;
        entry(&m, "+  Add a private note");
        cJSON_ArrayForEach(n, a) entry(&m, "%s   ·   %s", field(n, "kind"), field(n, "body"));
        int i = select_row(&m, "Private notes", name_of(p), &cur, NULL);
        if (i < 0)
            return;
        if (i == 0) {
            int kind = choose("Note category", kinds, LEN(kinds), 4);
            if (kind < 0)
                continue;
            char body[BODY_MAX] = "";
            if (!ask("Add a private note", kinds[kind], body, sizeof(body), false) || !*body)
                continue;
            n = new_record(a);
            putstr(n, "body", body);
            putstr(n, "kind", kinds[kind]);
            put(n, "created", cJSON_CreateNumber((double)time(NULL) * 1000));
            persist();
            continue;
        }
        n = AT(a, i - 1);
        show_text(field(n, "kind"), field(n, "body"));
        const char *actions[] = {"Back to notes", "Edit note", "Change category", "Delete note"};
        int action = choose("Private note", actions, LEN(actions), 0);
        if (action == 1)
            text_edit(n, "body", "Edit note", BODY_MAX, true);
        if (action == 2)
            option_edit(n, "kind", "Note category", kinds, LEN(kinds));
        if (action == 3 && confirm("Delete private note", "Delete this note?")) {
            cJSON_DeleteItemFromArray(a, i - 1);
            persist();
        }
    }
}
void person_view(Json *p) {
    if (!p)
        return;
    int cur = 0;
    for (;;) {
        Menu m = {0};
        int indices[LEN(fields)], n = 0;
        char buf[40];
        entry(&m, "Edit profile");
        entry(&m, "Private notes   ·   %d", COUNT(VALUE(p, "privateNotes")));
        if (p != person_at(0) && pet_breed(p)<0)
            entry(&m, "Open conversation");
        int offset = m.size;
        for (int i = 1; i < LEN(fields); i++) {
            const char *v = display_field(p, i, buf);
            if (*v) {
                indices[n++] = i;
                entry(&m, "%s   ·   %s", fields[i].label, v);
            }
        }
        char summary[256];
        snprintf(summary, sizeof(summary), "%s   ·   %d / 8 discovery hearts",
                 p == person_at(0) ? "Your profile" : pet_breed(p)>=0 ? pet_breed_name(pet_breed(p)) : field(p,"relation"), discovery_points(p));
        int i = select_row(&m, name_of(p), summary, &cur, p);
        if (i < 0)
            return;
        if (i == 0) {
            if (edit_profile(p))
                return;
            continue;
        }
        if (i == 1) {
            private_notes(p);
            continue;
        }
        if (i < offset) {
            thread_for(p);
            continue;
        }
        int f = indices[i - offset];
        show_text(fields[f].label, display_field(p, f, buf));
    }
}
Json *add_person(const char *number) {
    char name[151] = "";
    if (!ask("Add family", "What name do you use for this person?", name, sizeof(name), false) || !*name)
        return NULL;
    Json *p = new_record(list(family, "members"));
    putstr(p, "name", name);
    putstr(p, "relation", "Family");
    putstr(p, "sex", "Female");
    putstr(p, "phone", number ? number : "");
    persist();
    return p;
}
static Json *add_pet(void) {
    const char *preset_name;
    int breed=choose_pet(-1,&preset_name);
    if (breed<0) return NULL;
    char name[151];
    snprintf(name,sizeof(name),"%s",preset_name);
    if (!ask("Add pet","What is their name?",name,sizeof(name),false) || !*name) return NULL;
    Json *p=new_record(list(family,"members"));
    putstr(p,"name",name);
    set_pet_breed(p,breed);
    persist();
    return p;
}
void family_view(void) {
    int cur = 0;
    for (;;) {
        Menu m = {0};
        entry(&m, "+  Add family");
        entry(&m, "+  Add pet");
        entry(&m, "%s   ·   Your profile", name_of(person_at(0)));
        Json *p, *members = VALUE(family, "members");
        int fixed = m.size, from = -1;
        cJSON_ArrayForEach(p, members)
            entry(&m, "%s   ·   %s", name_of(p), field(p, "relation"));
        const char *hint = "Open a profile to see their interests, skills and notes.";
        if (m.size > fixed + 1) {
            m.fixed_rows = fixed;
            m.moved_from = &from;
            hint = "Open a profile. Hold and drag or press Space to reorder.";
        }
        int i = select_row(&m, "Family", hint, &cur, NULL);
        if (i < 0)
            return;
        if (from >= fixed) {
            Json *moved = cJSON_DetachItemFromArray(members, from - fixed);
            if (cJSON_InsertItemInArray(members, i - fixed, moved))
                persist();
            else {
                cJSON_InsertItemInArray(members, from - fixed, moved);
                show_text("Family", "Could not reorder this profile.");
            }
            continue;
        }
        p = i==0 ? add_person(NULL) : i==1 ? add_pet() : person_at(i-2);
        if (p) {
            if (i)
                person_view(p);
            else
                edit_profile(p);
        }
    }
}
