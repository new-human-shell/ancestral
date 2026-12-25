#define _GNU_SOURCE
#include "farm.h"
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static Json *property(Json *object, const char *key) {
    if (!cJSON_IsObject(VALUE(object, key)))
        put(object, key, cJSON_CreateObject());
    return VALUE(object, key);
}
static Json *farm_table(const char *name) {
    Json *farm = property(family, "farm");
    put(farm, "version", cJSON_CreateNumber(1));
    return property(farm, name);
}
static const Json *table(const char *name) { return VALUE(VALUE(family, "farm"), name); }
static char *house_id(int owner) {
    char *id = NULL;
    if (owner == 0)
        return strdup("home");
    if (asprintf(&id, "kin:%s", field(person_at(owner), "id")) < 0)
        return NULL;
    return id;
}
static int explicit_owner(const char *key) {
    if (!strcmp(key, "home"))
        return 0;
    if (!strncmp(key, "kin:", 4) && key[4]) {
        int index = 1;
        Json *p;
        cJSON_ArrayForEach(p, VALUE(family, "members")) {
            if (!strcmp(field(p, "id"), key + 4))
                return index;
            index++;
        }
    }
    return -1;
}
static int relation_kind(const char *s) {
    while (*s && isspace((unsigned char)*s))
        s++;
    if (!strncasecmp(s, "my ", 3))
        s += 3;
    char word[40];
    size_t used = 0;
    for (; *s; s++) {
        if (isspace((unsigned char)*s) || *s == '-')
            continue;
        if (used + 1 >= sizeof word)
            return 0;
        word[used++] = (char)tolower((unsigned char)*s);
    }
    word[used] = 0;
    const char *spouse[] = {"wife", "husband", "spouse"};
    for (int i = 0; i < LEN(spouse); i++)
        if (!strcmp(word, spouse[i]))
            return 1;
    const char *child[] = {"child", "kid", "son", "daughter", "stepchild", "stepson", "stepdaughter"};
    for (int i = 0; i < LEN(child); i++)
        if (!strcmp(word, child[i]))
            return 2;
    return 0;
}
void village_open(Village *v) {
    memset(v, 0, sizeof(*v));
    v->count = COUNT(VALUE(family, "members")) + 1;
    v->people = calloc(v->count, sizeof *v->people);
    v->street = calloc(v->count, sizeof *v->street);
    v->occupants = calloc(v->count, sizeof *v->occupants);
    if (!v->people || !v->street || !v->occupants) {
        term_close();
        perror("Open homestead");
        exit(1);
    }
    Json *person = person_at(0);
    for (int i = 0; i < v->count; i++) {
        if (i == 1)
            person = VALUE(family, "members")->child;
        Resident *r = &v->people[i];
        r->person = person;
        const int rel = relation_kind(field(person, "relation"));
        r->child = rel == 2;
        int owner = explicit_owner(field(table("residence"), field(person, "id")));
        r->owner = i == 0 ? 0 : owner >= 0 ? owner : (rel || pet_breed(person)>=0) ? 0 : i;
        if (i)
            r->slot = v->occupants[r->owner]++;
        walker_style(person, &r->look);
        place_resident(r);
        if (i)
            person = person->next;
    }
    v->houses = 1;
    for (int i = 1; i < v->count; i++) {
        char *key = house_id(i);
        if (v->occupants[i] || (key && *field(table("names"), key)))
            v->street[v->houses++] = i;
        free(key);
    }
}
void village_close(Village *v) {
    free(v->people);
    free(v->street);
    free(v->occupants);
}
char *house_name(const Village *v, int owner) {
    char *key = house_id(owner);
    const char *name = key ? field(table("names"), key) : "";
    char *out = NULL;
    if (*name)
        out = strdup(name);
    else if (!owner)
        out = strdup("Our house");
    else if (asprintf(&out, "%s’s house", name_of(v->people[owner].person)) < 0)
        out = NULL;
    free(key);
    return out;
}
static void assign_home(const Village *v, int who) {
    Menu m = {0};
    entry(&m, "Automatic · follows relationship");
    for (int i = 0; i < v->count; i++) {
        char *name = house_name(v, i);
        entry(&m, "%s", name ? name : "House");
        free(name);
    }
    const char *person = field(v->people[who].person, "id");
    int cur = explicit_owner(field(table("residence"), person)) + 1;
    int selection = select_row(&m, "Where they live", name_of(v->people[who].person), &cur, NULL);
    if (selection < 0)
        return;
    Json *residence = farm_table("residence");
    if (!selection)
        cJSON_DeleteItemFromObjectCaseSensitive(residence, person);
    else {
        char *key = house_id(selection - 1);
        if (!key)
            return;
        putstr(residence, person, key);
        free(key);
    }
    persist();
}
void housing_settings(void) {
    int cur = 0;
    for (;;) {
        Village v;
        village_open(&v);
        Menu m = {0};
        for (int h = 0; h < v.houses; h++) {
            char *name = house_name(&v, v.street[h]);
            entry(&m, "Rename   ·   %s", name ? name : "House");
            free(name);
        }
        for (int i = 1; i < v.count; i++) {
            char *name = house_name(&v, v.people[i].owner);
            entry(&m, "%s   ·   %s", name_of(v.people[i].person), name ? name : "House");
            free(name);
        }
        int n = select_row(&m, "Homes & residents", "Choose a house to rename or a person to move.",
                           &cur, NULL);
        if (n >= 0 && n < v.houses) {
            int owner = v.street[n];
            char *key = house_id(owner), *old = house_name(&v, owner), name[241] = "";
            if (key)
                snprintf(name, sizeof name, "%s", field(table("names"), key));
            if (key && ask("Name this house", old ? old : "House name", name, sizeof name, false)) {
                char *start = name;
                while (isspace((unsigned char)*start))
                    start++;
                size_t len = strlen(start);
                while (len && isspace((unsigned char)start[len - 1]))
                    start[--len] = 0;
                Json *names = farm_table("names");
                if (len)
                    putstr(names, key, start);
                else
                    cJSON_DeleteItemFromObjectCaseSensitive(names, key);
                persist();
            }
            free(key);
            free(old);
        } else if (n >= v.houses)
            assign_home(&v, n - v.houses + 1);
        village_close(&v);
        if (n < 0)
            return;
    }
}
