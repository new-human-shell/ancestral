#define _POSIX_C_SOURCE 200809L
#include "ancestral.h"
#include "build/styles.h"
#include <ctype.h>
#include <math.h>
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
#include <time.h>

/* All mutations are confined to the detached family clone. Only the UI commits. */
typedef struct {
    Json *tree;
    char detail[256];
} Plan;

static bool reject(Plan *p, const char *fmt, ...) {
    va_list args;
    va_start(args, fmt);
    vsnprintf(p->detail, sizeof p->detail, fmt, args);
    va_end(args);
    return false;
}
static bool equal_name(const char *a, const char *b) {
    for (;;) {
        while (isspace((unsigned char)*a))
            a++;
        while (isspace((unsigned char)*b))
            b++;
        if (!*a || !*b)
            return *a == *b;
        while (*a && !isspace((unsigned char)*a) && *b && !isspace((unsigned char)*b)) {
            if (tolower((unsigned char)*a++) != tolower((unsigned char)*b++))
                return false;
        }
        if ((*a && !isspace((unsigned char)*a)) || (*b && !isspace((unsigned char)*b)))
            return false;
    }
}
static bool listed(const char *words, const char *key) {
    size_t n = strlen(key);
    for (const char *s = words; *s;) {
        size_t m = strcspn(s, " ");
        if (n == m && !strncmp(s, key, n))
            return true;
        s += m;
        if (*s)
            s++;
    }
    return false;
}
static bool whole(Json *v, int lo, int hi) {
    return cJSON_IsNumber(v) && v->valuedouble >= lo && v->valuedouble <= hi &&
           v->valuedouble == v->valueint;
}
static const char *text_value(Plan *p, Json *v, const char *name, size_t limit) {
    if (cJSON_IsString(v)) {
        char *s = v->valuestring;
        size_t chars = 0;
        bool valid = true;
        for (const unsigned char *c = (const unsigned char *)s; *c; c++) {
            if ((*c & 0xc0) != 0x80)
                chars++;
            if ((*c < 32 && (limit != 6000 || !strchr("\r\n\t", *c))) || *c == 127 ||
                (*c == 0xe2 && c[1] == 0x80 && c[2] >= 0xaa && c[2] <= 0xae) ||
                (*c == 0xe2 && c[1] == 0x81 && c[2] >= 0xa6 && c[2] <= 0xa9))
                valid = false;
        }
        if (valid && chars <= limit) {
            char *start = s;
            while (isspace((unsigned char)*start))
                start++;
            size_t n = strlen(start);
            while (n && isspace((unsigned char)start[n - 1]))
                n--;
            if (n) {
                memmove(s, start, n);
                s[n] = 0;
                return s;
            }
        }
    }
    reject(p, "Use nonempty text for %s (up to %zu characters).", name, limit);
    return NULL;
}
static bool copy_text(Plan *p, Json *from, Json *to, const char *k, size_t n) {
    Json *v = VALUE(from, k);
    if (!v)
        return true;
    const char *s = text_value(p, v, k, n);
    if (!s)
        return false;
    putstr(to, k, s);
    return true;
}
static bool is_self(const char *s) { return equal_name(s, "self") || equal_name(s, "me"); }
static Json *lookup(Plan *p, Json *items, Json *profile, Json *v, const char *kind, const char *key,
                    size_t max) {
    const char *name = text_value(p, v, kind, max);
    if (!name)
        return NULL;
    if (profile && is_self(name))
        return profile;
    Json *match = profile && equal_name(field(profile, key), name) ? profile : NULL;
    Json *item;
    cJSON_ArrayForEach(item, items) if (equal_name(field(item, key), name)) {
        if (match) {
            reject(p, "More than one %s matches %.120s.", kind, name);
            return NULL;
        }
        match = item;
    }
    if (!match)
        reject(p, "No %s named %.120s.", kind, name);
    return match;
}
static Json *person_ref(Plan *p, Json *v) {
    return lookup(p, VALUE(p->tree, "members"), VALUE(p->tree, "profile"), v, "person", "name", 150);
}
static Json *add_record(Plan *p, Json *items, bool first) {
    if (COUNT(items) >= 2000) {
        reject(p, "The list already contains 2,000 items.");
        return NULL;
    }
    Json *obj = cJSON_CreateObject();
    if (!obj || !(first ? cJSON_InsertItemInArray(items, 0, obj) : cJSON_AddItemToArray(items, obj))) {
        cJSON_Delete(obj);
        reject(p, "Could not allocate another record.");
        return NULL;
    }
    char id[37];
    id_string(id);
    putstr(obj, "id", id);
    return obj;
}
static bool rename_item(Plan *p, Json *items, Json *profile, Json *item, Json *v, const char *key,
                        size_t max) {
    const char *s = text_value(p, v, key, max);
    if (!s)
        return false;
    bool clash = profile && (is_self(s) || (profile != item && equal_name(field(profile, key), s)));
    Json *other;
    cJSON_ArrayForEach(other, items) if (other != item && equal_name(field(other, key), s)) clash = true;
    if (clash)
        return reject(p, "Choose a distinct %s for %.120s.", key, s);
    putstr(item, key, s);
    return true;
}
static bool date_value(Plan *p, const char *s, bool birth) {
    int y = 0, m = 0, d = 0;
    bool shape = strlen(s) == 10;
    for (int i = 0; shape && i < 10; i++)
        shape = (i == 4 || i == 7) ? s[i] == '-' : isdigit((unsigned char)s[i]) != 0;
    if (shape && sscanf(s, "%4d-%2d-%2d", &y, &m, &d) == 3 && y > 0 && m >= 1 && m <= 12) {
        const int days[] = {
            31, 28 + (y % 4 == 0 && (y % 100 != 0 || y % 400 == 0)), 31, 30, 31, 30, 31, 31, 30, 31, 30,
            31};
        if (d > 0 && d <= days[m - 1]) {
            if (!birth)
                return true;
            char today[16];
            time_t now = time(NULL);
            struct tm tm;
            if (localtime_r(&now, &tm) && strftime(today, sizeof today, "%Y-%m-%d", &tm) && y >= 1800 &&
                strcmp(s, today) <= 0)
                return true;
            return reject(p, "Birthday must be between 1800 and today.");
        }
    }
    return reject(p, "Enter a real date in YYYY-MM-DD format.");
}
static int recorded_age(Json *person) {
    int year, month, day;
    if (sscanf(field(person, "birthday"), "%4d-%2d-%2d", &year, &month, &day) == 3) {
        time_t now = time(NULL);
        struct tm tm;
        if (localtime_r(&now, &tm))
            return tm.tm_year + 1900 - year -
                   (tm.tm_mon + 1 < month || (tm.tm_mon + 1 == month && tm.tm_mday < day));
    }
    Json *age = VALUE(person, "age");
    return whole(age, 0, 130) ? age->valueint : -1;
}
static int age_stage(int n) { return n < 0 ? 3 : n < 3 ? 0 : n < 13 ? 1 : n < 18 ? 2 : n < 60 ? 3 : 4; }
#define STYLE(k) {#k, styles_##k}
static const struct {
    const char *key;
    const char *const *names;
} styles[] = {STYLE(ageLook), STYLE(faceShape), STYLE(eyeShape), STYLE(noseShape), STYLE(brows),
              STYLE(hair),    STYLE(glasses),   STYLE(facial),   STYLE(detail),    STYLE(hat),
              STYLE(shirt),   STYLE(pants),     STYLE(shoes),     STYLE(expression)};
typedef struct {
    const char *label, *hex;
} Color;
static const Color skin[] = {
    {"Porcelain", "#f7d4bf"},   {"Fair peach", "#f3c5a6"},  {"Ivory", "#eec69a"},
    {"Warm fair", "#efbd84"},   {"Rose beige", "#e4b092"},  {"Golden beige", "#dca874"},
    {"Sand", "#d7ad88"},        {"Olive", "#c49e72"},       {"Warm tan", "#cf9667"},
    {"Honey", "#bf8c5b"},       {"Copper", "#b97950"},      {"Bronze", "#a97049"},
    {"Caramel", "#b77c57"},     {"Amber brown", "#a46a4d"}, {"Umber", "#8c5138"},
    {"Deep bronze", "#80513d"}, {"Chestnut", "#714835"},    {"Mahogany", "#603e35"},
    {"Espresso", "#4e362e"},    {"Deep cool", "#46343a"},   {NULL, NULL}};
static const Color hairColors[] = {{"Ink", "#25252f"},
                                   {"Soft black", "#34313e"},
                                   {"Dark brown", "#49352d"},
                                   {"Chestnut", "#694033"},
                                   {"Chocolate", "#85543b"},
                                   {"Auburn", "#964b38"},
                                   {"Copper", "#bd6f3e"},
                                   {"Straw", "#d6a451"},
                                   {"Honey blonde", "#e6c77e"},
                                   {"Ash blonde", "#b9ab8c"},
                                   {"Silver", "#b6b9b8"},
                                   {"White", "#e7e2d5"},
                                   {"Rose", "#bc657b"},
                                   {"Plum", "#856a9f"},
                                   {"Sea green", "#477e75"},
                                   {"Blue", "#557ba2"},
                                   {NULL, NULL}};
static const Color eyeColors[] = {{"Dark brown", "#543d32"}, {"Brown", "#89613e"}, {"Hazel", "#8c7b44"},
                                  {"Green", "#54866a"},      {"Blue", "#4c82ac"},  {"Gray", "#798e99"},
                                  {"Violet", "#817096"},     {"Black", "#333039"}, {NULL, NULL}};
static const Color fabric[] = {{"Cream", "#e9d5a7"},   {"White", "#ece7dc"}, {"Charcoal", "#434452"},
                               {"Denim", "#536e9b"},   {"Sky", "#75a9b2"},   {"Teal", "#477e75"},
                               {"Forest", "#496d4a"},  {"Moss", "#7a9456"},  {"Olive", "#92945d"},
                               {"Mustard", "#d3aa52"}, {"Ochre", "#af8054"}, {"Clay", "#b76a4f"},
                               {"Brick", "#af4d45"},   {"Rose", "#bc7187"},  {"Lavender", "#927ba9"},
                               {"Plum", "#695578"},    {"Navy", "#344d76"},  {"Chocolate", "#69483c"},
                               {"Stone", "#98938a"},   {"Black", "#2b2c35"}, {NULL, NULL}};
static const Color backgrounds[] = {
    {"Orchard", "#a9c790"},   {"Peach", "#ebbe88"}, {"Pond", "#abcecd"},
    {"Parchment", "#d8bea5"}, {"Wheat", "#ded399"}, {"Lavender", "#c0b3d2"},
    {"Meadow", "#bcce9a"},    {"Clay", "#d4b895"},  {NULL, NULL}};
static const Color *palette(const char *key) {
    if (!strcmp(key, "skin"))
        return skin;
    if (!strcmp(key, "hairColor"))
        return hairColors;
    if (!strcmp(key, "eyes"))
        return eyeColors;
    if (!strcmp(key, "background"))
        return backgrounds;
    if (listed("shirtColor pantsColor hatColor glassesColor shoeColor", key))
        return fabric;
    return NULL;
}
static bool edit_appearance(Plan *p, Json *person, Json *patch, bool standalone) {
    if (!cJSON_IsObject(patch))
        return reject(p, "Appearance must be an object.");
    Json *a = VALUE(person, "appearance");
    if (!cJSON_IsObject(a)) {
        put(person, "appearance", cJSON_CreateObject());
        a = VALUE(person, "appearance");
    }
    int age = recorded_age(person);
    putstr(a, "sex", !strcmp(field(person, "sex"), "Male") ? "Male" : "Female");
    put(a, "stage", cJSON_CreateNumber(age_stage(age)));
    if (!!VALUE(patch, "visualAge") + !!VALUE(patch, "ageLook") + !!VALUE(patch, "ageDelta") > 1)
        return reject(p, "Choose a single way to change visual age.");
    Json *v;
    int count = 0;
    cJSON_ArrayForEach(v, patch) {
        const char *k = v->string;
        if (standalone && (!strcmp(k, "op") || !strcmp(k, "person")))
            continue;
        if (VALUE(patch, k) != v)
            return reject(p, "Duplicate appearance field %.80s.", k);
        count++;
        if (!strcmp(k, "visualAge") || !strcmp(k, "ageDelta")) {
            if (!strcmp(k, "ageDelta")) {
                if (!whole(v, -130, 130) || !v->valueint)
                    return reject(p, "Use a nonzero visual age change in whole years.");
                const int years[] = {1, 8, 15, 37, 70};
                Json *look = VALUE(a, "ageLook"), *custom = VALUE(a, "visualAge");
                int prev = whole(custom, 0, 130) ? custom->valueint
                           : whole(look, 1, 5)   ? years[look->valueint - 1]
                           : age >= 0            ? age
                                                 : 37;
                int next = prev + v->valueint;
                next = next < 0 ? 0 : next > 130 ? 130 : next;
                if (next == prev)
                    return reject(p, "Visual age is already at its limit.");
                put(a, "visualAge", cJSON_CreateNumber(next));
            } else if (!strcmp(strval(v), "auto"))
                cJSON_DeleteItemFromObjectCaseSensitive(a, "visualAge");
            else if (whole(v, 0, 130))
                put(a, "visualAge", cJSON_CreateNumber(v->valueint));
            else
                return reject(p, "Use a visual age from 0 to 130 or auto.");
            put(a, "ageLook", cJSON_CreateNumber(0));
            continue;
        }
        bool matched = false;
        for (size_t i = 0; i < sizeof(styles) / sizeof(styles[0]); i++)
            if (!strcmp(k, styles[i].key)) {
                int index = -1, j = 0;
                const char *const *names = styles[i].names;
                for (; names[j]; j++)
                    if (equal_name(strval(v), names[j]))
                        index = j;
                if (whole(v, 0, j - 1))
                    index = v->valueint;
                if (index < 0)
                    return reject(p, "Choose a listed %s style.", k);
                if (!strcmp(k, "ageLook"))
                    cJSON_DeleteItemFromObjectCaseSensitive(a, "visualAge");
                put(a, k, cJSON_CreateNumber(index));
                matched = true;
                break;
            }
        if (matched)
            continue;
        const Color *pal = palette(k);
        if (!pal)
            return reject(p, "Unsupported appearance field %.80s.", k);
        const char *s = strval(v), *hex = NULL;
        if (strlen(s) == 7 && s[0] == '#' && strspn(s + 1, "0123456789abcdefABCDEF") == 6)
            hex = s;
        else
            for (; pal->label; pal++)
                if (equal_name(pal->label, s)) {
                    hex = pal->hex;
                    break;
                }
        if (!hex)
            return reject(p, "Choose a palette color or #RRGGBB for %s.", k);
        char lower[8];
        for (int i = 0; i < 8; i++)
            lower[i] = (char)tolower((unsigned char)hex[i]);
        putstr(a, k, lower);
    }
    return count > 0 || reject(p, "Provide the appearance fields to change.");
}
static bool add_note(Plan *p, Json *person, Json *op) {
    const char *body = text_value(p, VALUE(op, "body"), "body", 6000);
    if (!body)
        return false;
    const char *kind = VALUE(op, "kind") ? field(op, "kind") : "Other";
    const char *kinds[] = {"Interest", "Knowledge", "Skill", "Idea to explore", "Memory", "Other", NULL};
    int k = 0;
    while (kinds[k] && strcmp(kind, kinds[k]))
        k++;
    if (!kinds[k])
        return reject(p, "Choose a supported note category.");
    Json *notes = list(person, "privateNotes"), *n;
    cJSON_ArrayForEach(
        n, notes) if (!strcmp(field(n, "kind"), kind) &&
                      equal_name(field(n, "body"), body)) return reject(p, "This note already exists.");
    n = add_record(p, notes, true);
    if (!n)
        return false;
    putstr(n, "kind", kind);
    putstr(n, "body", body);
    struct timespec ts;
    clock_gettime(CLOCK_REALTIME, &ts);
    put(n, "created", cJSON_CreateNumber((double)ts.tv_sec * 1000 + ts.tv_nsec / 1000000));
    return true;
}
static bool info_field(Plan *p, Json *person, Json *op, const char *key, bool append) {
    Json *v = VALUE(op, key);
    if (!v)
        return true;
    const char *s = text_value(p, v, key, 6000);
    if (!s)
        return false;
    const char *prior = field(person, key);
    if (!append || !*prior) {
        putstr(person, key, s);
        return true;
    }
    bool duplicate = equal_name(prior, s);
    char *entries = strdup(prior);
    if (!entries)
        return reject(p, "Out of memory.");
    char *save = NULL;
    for (char *token = strtok_r(entries, ",\n", &save); token; token = strtok_r(NULL, ",\n", &save))
        if (equal_name(token, s)) {
            duplicate = true;
            break;
        }
    free(entries);
    if (duplicate)
        return reject(p, "That entry already exists in %s.", key);
    const char *sep = strcmp(key, "notes") ? ", " : "\n";
    size_t cap = strlen(prior) + strlen(s) + strlen(sep) + 1;
    char *joined = malloc(cap);
    if (!joined)
        return reject(p, "Out of memory.");
    snprintf(joined, cap, "%s%s%s", prior, sep, s);
    Json *combined = cJSON_CreateString(joined);
    free(joined);
    if (!text_value(p, combined, key, 6000)) {
        cJSON_Delete(combined);
        return false;
    }
    put(person, key, combined);
    return true;
}
static bool change_person(Plan *p, Json *op, const char *verb) {
    bool create = !strcmp(verb, "addPerson");
    Json *members = VALUE(p->tree, "members"), *profile = VALUE(p->tree, "profile");
    Json *person = create ? add_record(p, members, false) : person_ref(p, VALUE(op, "person"));
    if (!person)
        return false;
    if (!strcmp(verb, "addNote"))
        return add_note(p, person, op);
    if (!strcmp(verb, "updateAppearance"))
        return edit_appearance(p, person, op, true);
    if (create) {
        putstr(person, "sex", "Female");
        put(person, "age", cJSON_CreateNull());
        put(person, "avatar", cJSON_CreateNumber(0));
        list(person, "privateNotes");
        const char *blank[] = {"relation", "birthday", "phone", "likes",
                               "knows",    "skills",   "notes", NULL};
        for (int i = 0; blank[i]; i++)
            putstr(person, blank[i], "");
    }
    if ((create || VALUE(op, "name")) &&
        !rename_item(p, members, profile, person, VALUE(op, "name"), "name", 150))
        return false;
    if (VALUE(op, "relation") && person == profile)
        return reject(p, "Your own profile always has the relationship Me.");
    if (!copy_text(p, op, person, "relation", 150))
        return false;
    if (VALUE(op, "sex")) {
        const char *sex = field(op, "sex");
        if (!listed("Female Male", sex))
            return reject(p, "Choose Female or Male.");
        putstr(person, "sex", sex);
    }
    Json *age = VALUE(op, "age");
    if (age) {
        if (VALUE(op, "birthday") || *field(person, "birthday"))
            return reject(p, "Update the birthday to change the recorded age.");
        if (!whole(age, 0, 130))
            return reject(p, "Use a whole age from 0 to 130.");
        put(person, "age", cJSON_CreateNumber(age->valueint));
    }
    if (VALUE(op, "birthday")) {
        if (!date_value(p, field(op, "birthday"), true))
            return false;
        putstr(person, "birthday", field(op, "birthday"));
        put(person, "age", cJSON_CreateNull());
    }
    if (VALUE(op, "phone")) {
        const char *s = text_value(p, VALUE(op, "phone"), "phone", 80);
        if (!s)
            return false;
        char address[18];
        if (normalize_phone(s,address)) s = address;
        const char *n = s + (*s == '+');
        if (!strpbrk(n, "0123456789") || strspn(n, "0123456789(). -") != strlen(n))
            return reject(p, "Enter a phone number with digits and ordinary separators.");
        putstr(person, "phone", s);
    }
    Json *append = VALUE(op, "append");
    if (append && (!cJSON_IsBool(append) || !(VALUE(op, "likes") || VALUE(op, "knows") ||
                                              VALUE(op, "skills") || VALUE(op, "notes"))))
        return reject(p, "Use append with likes, knows, skills or notes.");
    const char *fields[] = {"likes", "knows", "skills", "notes", NULL};
    for (int i = 0; fields[i]; i++)
        if (!info_field(p, person, op, fields[i], cJSON_IsTrue(append)))
            return false;
    if (VALUE(op, "appearance"))
        return edit_appearance(p, person, VALUE(op, "appearance"), false);
    Json *a = VALUE(person, "appearance");
    if (cJSON_IsObject(a) && (age || VALUE(op, "birthday") || VALUE(op, "sex"))) {
        putstr(a, "sex", !strcmp(field(person, "sex"), "Male") ? "Male" : "Female");
        put(a, "stage", cJSON_CreateNumber(age_stage(recorded_age(person))));
    }
    return true;
}
static bool link_person(Plan *p, Json *project, Json *ref) {
    Json *person = person_ref(p, ref);
    if (!person)
        return false;
    const char *id = field(person, "id");
    Json *members = list(project, "members"), *v;
    cJSON_ArrayForEach(v, members) if (!strcmp(strval(v), id)) return reject(
        p, "%.100s is already linked to this idea.", field(person, "name"));
    return cJSON_AddItemToArray(members, cJSON_CreateString(id)) ||
           reject(p, "Could not add a project member.");
}
static bool change_task(Plan *p, Json *project, Json *op, const char *verb) {
    Json *tasks = list(project, "tasks");
    bool adding = !strcmp(verb, "addTask"), complete = !strcmp(verb, "completeTask");
    Json *task = adding ? add_record(p, tasks, false)
                        : lookup(p, tasks, NULL, VALUE(op, "task"), "task", "title", 300);
    if (!task)
        return false;
    if (adding) {
        putstr(task, "due", "");
        putstr(task, "assignee", "");
        put(task, "done", cJSON_CreateFalse());
    }
    if ((adding || VALUE(op, "title")) &&
        !rename_item(p, tasks, NULL, task, VALUE(op, "title"), "title", 300))
        return false;
    if (VALUE(op, "due")) {
        const char *s = field(op, "due");
        if (!date_value(p, s, false))
            return false;
        putstr(task, "due", s);
    }
    if (VALUE(op, "assignee")) {
        Json *person = person_ref(p, VALUE(op, "assignee"));
        if (!person)
            return false;
        putstr(task, "assignee", field(person, "id"));
    }
    Json *done = VALUE(op, "done");
    if (done && !cJSON_IsBool(done))
        return reject(p, "Task completion must be true or false.");
    if (complete || done)
        put(task, "done", cJSON_CreateBool(complete || cJSON_IsTrue(done)));
    return true;
}
static bool change_project(Plan *p, Json *op, const char *verb) {
    Json *projects = VALUE(p->tree, "projects");
    bool adding = !strcmp(verb, "addProject");
    Json *project = adding ? add_record(p, projects, true)
                           : lookup(p, projects, NULL, VALUE(op, "project"), "project", "title", 180);
    if (!project)
        return false;
    if (!strcmp(verb, "linkPerson"))
        return link_person(p, project, VALUE(op, "person"));
    if (strstr(verb, "Task"))
        return change_task(p, project, op, verb);
    if (adding) {
        list(project, "members");
        list(project, "tasks");
        list(project, "resources");
        putstr(project, "stage", "Idea");
        const char *blank[] = {"description", "notes", "pledged", "target", NULL};
        for (int i = 0; blank[i]; i++)
            putstr(project, blank[i], "");
    }
    if ((adding || VALUE(op, "title")) &&
        !rename_item(p, projects, NULL, project, VALUE(op, "title"), "title", 180))
        return false;
    if (VALUE(op, "stage")) {
        const char *stage = field(op, "stage");
        if (!listed("Idea Building Launched Paused", stage))
            return reject(p, "Choose Idea, Building, Launched or Paused.");
        putstr(project, "stage", stage);
    }
    if (!copy_text(p, op, project, "description", 6000) || !copy_text(p, op, project, "notes", 6000))
        return false;
    const char *amounts[] = {"target", "pledged"};
    for (int i = 0; i < 2; i++) {
        const char *k = amounts[i];
        Json *v = VALUE(op, k);
        if (cJSON_IsNumber(v) && isfinite(v->valuedouble) && v->valuedouble >= 0) {
            char *s = cJSON_PrintUnformatted(v);
            if (!s)
                return reject(p, "Could not format the amount.");
            putstr(project, k, s);
            free(s);
        } else if (!copy_text(p, op, project, k, 50))
            return false;
    }
    Json *refs = VALUE(op, "members");
    if (refs) {
        if (!cJSON_IsArray(refs) || COUNT(refs) < 1 || COUNT(refs) > 100)
            return reject(p, "Members must be a list of 1 to 100 names.");
        Json *ref;
        cJSON_ArrayForEach(ref, refs) if (!link_person(p, project, ref)) return false;
    } else if (adding)
        cJSON_AddItemToArray(list(project, "members"),
                             cJSON_CreateString(field(VALUE(p->tree, "profile"), "id")));
    return true;
}
#define PERSON_FIELDS "name relation sex age birthday phone likes knows skills notes appearance"
#define PROJECT_FIELDS "title description stage members target pledged notes"
#define TASK_FIELDS "title due assignee done"

static bool apply(Plan *p, Json *op) {
    const char *verb = field(op, "op"), *keys = NULL;
    const struct {
        const char *name, *keys;
    } spec[] = {
        {"addPerson", PERSON_FIELDS},
        {"updatePerson", "person append " PERSON_FIELDS},
        {"addNote", "person body kind"},
        {"updateAppearance", "person visualAge ageDelta ageLook faceShape eyeShape noseShape brows hair "
                             "glasses facial detail expression hat shirt pants shoes skin hairColor eyes "
                             "shirtColor pantsColor hatColor glassesColor shoeColor background"},
        {"addProject", PROJECT_FIELDS},
        {"updateProject", "project " PROJECT_FIELDS},
        {"linkPerson", "project person"},
        {"addTask", "project " TASK_FIELDS},
        {"updateTask", "project task " TASK_FIELDS},
        {"completeTask", "project task"}};
    for (size_t i = 0; i < sizeof(spec) / sizeof(spec[0]); i++)
        if (!strcmp(verb, spec[i].name)) {
            keys = spec[i].keys;
            break;
        }
    if (!keys || !cJSON_IsObject(op))
        return reject(p, "Choose a supported family, idea or task operation.");
    Json *v;
    cJSON_ArrayForEach(v, op) {
        if (VALUE(op, v->string) != v)
            return reject(p, "Duplicate field %.80s.", v->string);
        if (strcmp(v->string, "op") && !listed(keys, v->string))
            return reject(p, "Unsupported field %.80s for %s.", v->string, verb);
    }
    if (!strcmp(verb, "addPerson") || !strcmp(verb, "updatePerson") || !strcmp(verb, "addNote") ||
        !strcmp(verb, "updateAppearance"))
        return change_person(p, op, verb);
    return change_project(p, op, verb);
}
Json *preview_changes(const Json *source, const Json *changes, char *error, size_t len) {
    if (error && len)
        *error = 0;
    Plan p = {0};
    Json *copy = NULL;
    int index = 0;
    if (!cJSON_IsObject(source) || !whole(VALUE(source, "version"), 1, 1) ||
        !cJSON_IsObject(VALUE(source, "profile")) || !cJSON_IsArray(VALUE(source, "projects")) ||
        !cJSON_IsArray(VALUE(source, "members")))
        reject(&p, "Open an Ancestral family first.");
    else if (!cJSON_IsArray(changes) || COUNT(changes) < 1 || COUNT(changes) > 32)
        reject(&p, "Provide between 1 and 32 changes.");
    else {
        p.tree = cJSON_Duplicate(source, 1);
        copy = cJSON_Duplicate(changes, 1);
        if (!p.tree || !copy)
            reject(&p, "Could not allocate the preview.");
        Json *op;
        cJSON_ArrayForEach(op, copy) {
            if (*p.detail)
                break;
            index++;
            char *before = cJSON_PrintUnformatted(p.tree);
            if (!before) {
                reject(&p, "Could not allocate the preview.");
                break;
            }
            if (apply(&p, op)) {
                char *after = cJSON_PrintUnformatted(p.tree);
                if (!after)
                    reject(&p, "Could not allocate the preview.");
                else if (strlen(after) > 2000000U)
                    reject(&p, "The family backup would exceed 2 MB.");
                else if (!strcmp(before, after))
                    reject(&p, "This operation makes no changes.");
                free(after);
            }
            free(before);
        }
    }
    cJSON_Delete(copy);
    if (*p.detail) {
        if (error && len) {
            if (index)
                snprintf(error, len, "Change %d: %s", index, p.detail);
            else
                snprintf(error, len, "%s", p.detail);
        }
        cJSON_Delete(p.tree);
        return NULL;
    }
    return p.tree;
}
