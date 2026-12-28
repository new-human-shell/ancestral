#include "../ancestral.h"
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static Json *preview(Json *state, const char *json, bool ok) {
    char report[256];
    Json *ops = cJSON_Parse(json);
    assert(ops);
    Json *result = preview_changes(state, ops, report, sizeof report);
    if ((result != NULL) != ok)
        fprintf(stderr, "Unexpected preview result: %s\n", report);
    assert((result != NULL) == ok);
    if (!ok)
        assert(*report);
    cJSON_Delete(ops);
    return result;
}
int main(void) {
    char phone[18];
    assert(normalize_phone("(202) 555–0119",phone) && !strcmp(phone,"+12025550119"));
    assert(normalize_phone("00 44 (0)20 7946 0000",phone) && !strcmp(phone,"+442079460000"));
    assert(normalize_phone("011 91 ९८७६५ ४३२१०",phone) && !strcmp(phone,"+919876543210"));
    assert(!normalize_phone("555-0110",phone) && !normalize_phone("202-555-0110 x92",phone));
    Json *family = cJSON_Parse(
        "{\"version\":1,\"profile\":{\"id\":\"self\",\"name\":\"Sam\"},\"members\":[],\"projects\":[]}");
    assert(family);
    Json *result = preview(
        family,
        "[{\"op\":\"addPerson\",\"name\":\"River\",\"age\":18,\"likes\":\"Snow\"},"
        "{\"op\":\"updatePerson\",\"person\":\"River\",\"name\":\"Rivers\",\"likes\":\"  Water  "
        "\",\"append\":true},"
        "{\"op\":\"updateAppearance\",\"person\":\"rivers\",\"ageDelta\":-5,\"hat\":\"Straw "
        "hat\",\"background\":\"Lavender\"},"
        "{\"op\":\"addNote\",\"person\":\"Rivers\",\"body\":\"Teaches swimming\",\"kind\":\"Skill\"},"
        "{\"op\":\"addProject\",\"title\":\"Pond\",\"target\":12},"
        "{\"op\":\"linkPerson\",\"project\":\"Pond\",\"person\":\"Rivers\"},"
        "{\"op\":\"updateProject\",\"project\":\"Pond\",\"title\":\"New pond\",\"stage\":\"Building\"},"
        "{\"op\":\"addTask\",\"project\":\"New "
        "pond\",\"title\":\"Draw\",\"due\":\"2028-02-29\",\"assignee\":\"Rivers\"},"
        "{\"op\":\"updateTask\",\"project\":\"New pond\",\"task\":\"Draw\",\"title\":\"Draw it\"},"
        "{\"op\":\"completeTask\",\"project\":\"New pond\",\"task\":\"Draw it\"}]",
        true);
    assert(COUNT(VALUE(family, "members")) == 0 && COUNT(VALUE(family, "projects")) == 0);
    Json *person = AT(VALUE(result, "members"), 0), *look = VALUE(person, "appearance");
    assert(!strcmp(field(person, "likes"), "Snow, Water"));
    assert(VALUE(look, "visualAge")->valueint == 13 && VALUE(look, "hat")->valueint == 1 &&
           VALUE(person, "age")->valueint == 18);
    assert(!strcmp(field(look, "background"), "#c0b3d2") && COUNT(VALUE(person, "privateNotes")) == 1);
    Json *proj = AT(VALUE(result, "projects"), 0), *task = AT(VALUE(proj, "tasks"), 0);
    assert(!strcmp(field(proj, "stage"), "Building") && !strcmp(field(proj, "target"), "12"));
    assert(!strcmp(field(task, "assignee"), field(person, "id")) && cJSON_IsTrue(VALUE(task, "done")));
    assert(!strcmp(strval(AT(VALUE(proj, "members"), 0)), "self") && COUNT(VALUE(proj, "members")) == 2);
    char *before = cJSON_PrintUnformatted(result);
    preview(result,
            "[{\"op\":\"addPerson\",\"name\":\"A\",\"birthday\":\"2000-01-01\"},{\"op\":"
            "\"updatePerson\",\"person\":\"A\",\"age\":7}]",
            false);
    preview(result, "[{\"op\":\"addProject\",\"title\":\"NEW POND\"}]", false);
    preview(result, "[{\"op\":\"addPerson\",\"name\":\"A\",\"birthday\":\"2025-02-29\"}]", false);
    preview(result, "[{\"op\":\"applyShell\",\"body\":\"unused\"}]", false);
    preview(result, "[{\"op\":\"addPerson\",\"name\":\"Sam\"}]", false);
    preview(result, "[{\"op\":\"addPerson\",\"name\":\"A\",\"contactId\":\"x\"}]", false);
    char *after = cJSON_PrintUnformatted(result);
    assert(!strcmp(before, after));
    free(before);
    free(after);
    cJSON_Delete(family);
    cJSON_Delete(result);
    puts("Desktop family change previews passed.");
}
