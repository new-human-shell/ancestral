#include "ui.h"
#include <stdio.h>
#include <string.h>

static void project_family(Json *project) {
    int cur = 0;
    for (;;) {
        Menu m = {0};
        Json *ids = list(project, "members");
        int total = COUNT(VALUE(family, "members")) + 1;
        for (int i = 0; i < total; i++) {
            Json *p = person_at(i), *id;
            bool assigned = false;
            cJSON_ArrayForEach(id, ids) if (!strcmp(strval(id), field(p, "id"))) assigned = true;
            entry(&m, "%s   %s", assigned ? "[x]" : "[ ]", name_of(p));
        }
        int i = select_row(&m, "People on this idea", "Select a person to add or remove them.", &cur, NULL);
        if (i < 0)
            return;
        const char *wanted = field(person_at(i), "id");
        int found = -1;
        for (int j = 0; j < COUNT(ids); j++)
            if (!strcmp(strval(AT(ids, j)), wanted)) {
                found = j;
                break;
            }
        if (found < 0)
            cJSON_AddItemToArray(ids, cJSON_CreateString(wanted));
        else
            cJSON_DeleteItemFromArray(ids, found);
        persist();
    }
}
static const char *assignee(const Json *task) {
    const char *id = field(task, "assignee");
    for (int i = 0; i <= COUNT(VALUE(family, "members")); i++) {
        Json *p = person_at(i);
        if (*id && !strcmp(field(p, "id"), id))
            return name_of(p);
    }
    return "Unassigned";
}
static void task_editor(Json *tasks, int index) {
    int cur = 0;
    Json *t = AT(tasks, index);
    for (;;) {
        Menu m = {0};
        bool done = cJSON_IsTrue(VALUE(t, "done"));
        entry(&m, "%s", done ? "Mark open" : "Mark complete");
        entry(&m, "Title   ·   %s", field(t, "title"));
        entry(&m, "Assigned to   ·   %s", assignee(t));
        entry(&m, "Due date   ·   %s", field(t, "due"));
        entry(&m, "Delete task");
        int choice = select_row(&m, field(t, "title"), done ? "Completed task" : "Open task", &cur, NULL);
        if (choice < 0)
            return;
        if (choice == 0) {
            put(t, "done", cJSON_CreateBool(!done));
            persist();
        }
        if (choice == 1)
            text_edit(t, "title", "Task title", 301, true);
        if (choice == 2) {
            Menu people = {0};
            entry(&people, "Unassigned");
            int selected = 0;
            for (int i = 0; i <= COUNT(VALUE(family, "members")); i++) {
                Json *p = person_at(i);
                entry(&people, "%s", name_of(p));
                if (!strcmp(field(t, "assignee"), field(p, "id")))
                    selected = i + 1;
            }
            int pick = select_row(&people, "Assign task", field(t, "title"), &selected, NULL);
            if (pick >= 0) {
                putstr(t, "assignee", pick ? field(person_at(pick - 1), "id") : "");
                persist();
            }
        }
        if (choice == 3) {
            char date[16];
            snprintf(date, sizeof(date), "%s", field(t, "due"));
            if (ask("Due date", "YYYY-MM-DD, or leave empty.", date, sizeof(date), false)) {
                if (!date_ok(date, false)) {
                    show_text("Due date", "Enter a valid calendar date.");
                    continue;
                }
                putstr(t, "due", date);
                persist();
            }
        }
        if (choice == 4 && confirm("Delete task", "Remove this task from the idea?")) {
            cJSON_DeleteItemFromArray(tasks, index);
            persist();
            return;
        }
    }
}
static void tasks_view(Json *project) {
    Json *tasks = list(project, "tasks");
    int cur = 0;
    for (;;) {
        Menu m = {0};
        entry(&m, "+  Add task");
        Json *t;
        cJSON_ArrayForEach(t, tasks)
            entry(&m, "%s  %s", cJSON_IsTrue(VALUE(t, "done")) ? "[x]" : "[ ]", field(t, "title"));
        int i = select_row(&m, "Tasks", field(project, "title"), &cur, NULL);
        if (i < 0)
            return;
        if (!i) {
            char title[301] = "";
            if (!ask("Add task", "What is the next step?", title, sizeof(title), false) || !*title)
                continue;
            t = new_record(tasks);
            putstr(t, "title", title);
            put(t, "done", cJSON_CreateFalse());
            putstr(t, "assignee", "");
            putstr(t, "due", "");
            persist();
            cur = COUNT(tasks);
            continue;
        }
        task_editor(tasks, i - 1);
    }
}
static void resources(Json *project) {
    Json *a = list(project, "resources");
    int cur = 0;
    for (;;) {
        Menu m = {0};
        Json *r;
        entry(&m, "+  Link a GitHub repository");
        cJSON_ArrayForEach(r, a) entry(&m, "%s   %s", field(r, "label"), field(r, "url"));
        int i = select_row(&m, "Repositories", field(project, "title"), &cur, NULL);
        if (i < 0)
            return;
        if (!i) {
            char url[256] = "https://github.com/", label[181] = "";
            if (!ask("Link repository", "Enter the repository URL.", url, sizeof(url), false))
                continue;
            char *owner = url + 19, *slash = strlen(url) > 19 ? strchr(owner, '/') : NULL;
            const char *allowed = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.";
            if (strncmp(url, "https://github.com/", 19) || !slash || slash == owner || !slash[1] ||
                strspn(owner, allowed) != (size_t)(slash - owner) ||
                strspn(slash + 1, allowed) != strlen(slash + 1)) {
                show_text("Repository", "Use https://github.com/owner/repository.");
                continue;
            }
            if (!ask("Repository label", "Optional display name.", label, sizeof(label), false))
                continue;
            r = new_record(a);
            putstr(r, "type", "GitHub");
            putstr(r, "label", label);
            putstr(r, "url", url);
            persist();
            continue;
        }
        r = AT(a, i - 1);
        show_text(*field(r, "label") ? field(r, "label") : "GitHub repository", field(r, "url"));
        if (confirm("Repository", "Remove this repository from the idea?")) {
            cJSON_DeleteItemFromArray(a, i - 1);
            persist();
        }
    }
}
void project_view(int index) {
    int cur = 0;
    Json *projects = VALUE(family, "projects"), *p = AT(projects, index);
    const char *stages[] = {"Idea", "Building", "Launched", "Paused"};
    for (;;) {
        Menu m = {0};
        entry(&m, "Tasks   ·   %d", COUNT(VALUE(p, "tasks")));
        entry(&m, "People   ·   %d", COUNT(VALUE(p, "members")));
        entry(&m, "Stage   ·   %s", field(p, "stage"));
        entry(&m, "Title   ·   %s", field(p, "title"));
        entry(&m, "Description   ·   %s", field(p, "description"));
        entry(&m, "Revenue target   ·   %s", field(p, "target"));
        entry(&m, "Pledged   ·   %s", field(p, "pledged"));
        entry(&m, "Notes   ·   %s", field(p, "notes"));
        entry(&m, "Repositories   ·   %d", COUNT(VALUE(p, "resources")));
        entry(&m, "Delete idea");
        int i = select_row(&m, field(p, "title"), "Idea board", &cur, NULL);
        switch (i) {
        case -1:
            return;
        case 0:
            tasks_view(p);
            break;
        case 1:
            project_family(p);
            break;
        case 2:
            option_edit(p, "stage", "Stage", stages, LEN(stages));
            break;
        case 3:
            text_edit(p, "title", "Idea title", 181, true);
            break;
        case 4:
            text_edit(p, "description", "Description", BODY_MAX, false);
            break;
        case 5:
            text_edit(p, "target", "Revenue target", 51, false);
            break;
        case 6:
            text_edit(p, "pledged", "Pledged revenue", 51, false);
            break;
        case 7:
            text_edit(p, "notes", "Idea notes", BODY_MAX, false);
            break;
        case 8:
            resources(p);
            break;
        case 9:
            if (confirm("Delete idea", "Delete this idea, its notes and its tasks?")) {
                cJSON_DeleteItemFromArray(projects, index);
                persist();
                return;
            }
            break;
        }
    }
}
static void task_list(void) {
    int cur = 0;
    for (;;) {
        Menu menu = {0};
        Json *p, *t;
        cJSON_ArrayForEach(p, VALUE(family, "projects")) cJSON_ArrayForEach(t, VALUE(p, "tasks"))
            entry(&menu, "%s %s   ·   %s", cJSON_IsTrue(VALUE(t, "done")) ? "[x]" : "[ ]", field(t, "title"),
                  field(p, "title"));
        if (!menu.size) {
            show_text("All tasks", "Add a task from an idea to see it here.");
            return;
        }
        int i = select_row(&menu, "All tasks", "Select a task to change its status, assignee or due date.",
                           &cur, NULL);
        if (i < 0)
            return;
        cJSON_ArrayForEach(p, VALUE(family, "projects")) {
            Json *a = VALUE(p, "tasks");
            int n = COUNT(a);
            if (i < n) {
                task_editor(a, i);
                break;
            }
            i -= n;
        }
    }
}
void ideas_view(void) {
    int cur = 0;
    for (;;) {
        Json *projects = VALUE(family, "projects"), *p;
        Menu m = {0};
        entry(&m, "+  Add idea");
        entry(&m, "All tasks");
        cJSON_ArrayForEach(p, projects) entry(&m, "%s   ·   %s", field(p, "title"), field(p, "stage"));
        int i = select_row(&m, "Ideas", "Projects for the family to build together.", &cur, NULL);
        if (i < 0)
            return;
        if (i == 1) {
            task_list();
            continue;
        }
        if (!i) {
            char title[181] = "";
            if (!ask("Add idea", "What would you like to build?", title, sizeof(title), false) || !*title)
                continue;
            p = new_record(projects);
            putstr(p, "title", title);
            putstr(p, "stage", "Idea");
            list(p, "tasks");
            list(p, "members");
            list(p, "resources");
            persist();
            i = cur = 1 + COUNT(projects);
        }
        project_view(i - 2);
    }
}
