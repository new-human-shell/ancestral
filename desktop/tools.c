/* The workshop uses the same declarative bundles and reviewed family changes as Android. */
#define _GNU_SOURCE
#include "ancestral.h"
#include <ctype.h>
#include <errno.h>
#include <fcntl.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/file.h>
#include <sys/stat.h>
#include <sys/wait.h>
#include <unistd.h>

#define BUNDLE_LIMIT 1450000
static const char empty[] =
    "{\"format\":\"agent-snippets\",\"app\":\"Ancestral\",\"version\":1,\"items\":[]}";
static char snippet_path[PATH_MAX], undo_path[PATH_MAX];

static char *read_text(const char *path, size_t limit) {
    FILE *file = fopen(path, "rb");
    if (!file)
        return NULL;
    struct stat st;
    if (fstat(fileno(file), &st) || !S_ISREG(st.st_mode) || st.st_size < 0 ||
        (size_t)st.st_size > limit) {
        fclose(file);
        errno = EFBIG;
        return NULL;
    }
    size_t len = (size_t)st.st_size;
    char *s = malloc(len + 1);
    if (s && (fread(s, 1, len, file) != len || memchr(s, 0, len))) {
        free(s);
        s = NULL;
        errno = EINVAL;
    }
    fclose(file);
    if (s)
        s[len] = 0;
    return s;
}
static bool write_json(const char *path, const Json *value) {
    char temp[PATH_MAX];
    if (snprintf(temp, sizeof temp, "%s.XXXXXX", path) >= (int)sizeof temp)
        return false;
    char *s = cJSON_PrintUnformatted(value);
    if (!s)
        return false;
    int fd = mkstemp(temp);
    if (fd < 0) {
        free(s);
        return false;
    }
    FILE *f = fdopen(fd, "w");
    bool ok = f && fputs(s, f) >= 0 && fflush(f) == 0 && fsync(fd) == 0;
    if (f) {
        if (fclose(f))
            ok = false;
    } else
        close(fd);
    if (ok)
        ok = rename(temp, path) == 0;
    if (!ok)
        unlink(temp);
    free(s);
    return ok;
}
static bool bundle_ok(const Json *o) {
    const Json *items = VALUE(o, "items"), *v = VALUE(o, "version");
    if (strcmp(field(o, "format"), "agent-snippets") || strcmp(field(o, "app"), "Ancestral") ||
        !cJSON_IsNumber(v) || v->valuedouble != 1 || !cJSON_IsArray(items) || COUNT(items) > 150)
        return false;
    const Json *item;
    cJSON_ArrayForEach(item, items) {
        const char *id = field(item, "id");
        const Json *tool = VALUE(item, "tool");
        if (strlen(id) != 32 || strspn(id, "abcdef0123456789") != 32 ||
            !cJSON_IsBool(VALUE(item, "enabled")) || !cJSON_IsObject(VALUE(item, "states")) ||
            !*field(tool, "title") || !cJSON_IsArray(VALUE(tool, "blocks")) ||
            COUNT(VALUE(tool, "blocks")) > 32)
            return false;
        for (const Json *p = items->child; p != item; p = p->next)
            if (!strcmp(field(p, "id"), id))
                return false;
    }
    return true;
}
static bool current_replace(const char *path, const char *original, const Json *value) {
    char lock[PATH_MAX];
    if (snprintf(lock, sizeof lock, "%s.lock", path) >= (int)sizeof lock)
        return false;
    int fd = open(lock, O_CREAT | O_RDWR | O_CLOEXEC, 0600);
    if (fd < 0 || flock(fd, LOCK_EX) < 0) {
        if (fd >= 0)
            close(fd);
        return false;
    }
    char *s = read_text(path, BUNDLE_LIMIT);
    bool same;
    if (!s)
        same = errno == ENOENT && !original;
    else
        same = original && !strcmp(original, s);
    free(s);
    bool ok = same && write_json(path, value);
    close(fd);
    if (!same)
        show_text("Workshop", "This collection changed in another window. Reopen it and try again.");
    else if (!ok)
        show_text("Workshop", "Could not save the snippets file.");
    return ok;
}
static bool pick_file(char path[PATH_MAX], bool writing) {
    if (!ask("Workshop", writing ? "Save to file path" : "Open file path", path, PATH_MAX, false) ||
        !*path)
        return false;
    return !writing || access(path, F_OK) != 0 || confirm("Replace file?", path);
}
static void review(const Json *ops) {
    char err[400] = "Could not prepare the changes.";
    if (!store_reload()) {
        show_text("Family", notice);
        return;
    }
    Json *next = preview_changes(family, ops, err, sizeof err);
    if (!next) {
        show_text("Review changes", err);
        return;
    }
    char *description = cJSON_Print(ops);
    if (description)
        show_text("Proposed family changes", description);
    bool apply =
        description && confirm("Save these changes?", "Apply these operations to your family and ideas?");
    free(description);
    if (!apply) {
        cJSON_Delete(next);
        return;
    }
    Json *prior = family;
    family = next;
    if (!store_save()) {
        family = prior;
        cJSON_Delete(next);
        show_text("Family", notice);
        return;
    }
    Json *undo = cJSON_CreateObject();
    cJSON_AddItemToObject(undo, "before", prior);
    cJSON_AddItemReferenceToObject(undo, "after", family);
    bool saved = write_json(undo_path, undo);
    cJSON_Delete(undo);
    show_text("Family", saved ? "Changes saved. Undo is available in the Workshop."
                              : "Changes saved. The undo copy could not be saved.");
}
static void undo_changes(void) {
    char *s = read_text(undo_path, 5 * 1000 * 1000);
    Json *undo = s ? cJSON_Parse(s) : NULL;
    free(s);
    if (!undo || !store_reload() || !cJSON_Compare(VALUE(undo, "after"), family, true)) {
        show_text("Undo",
                  "Undo is available immediately after an agent change, while the family still matches.");
        cJSON_Delete(undo);
        return;
    }
    if (confirm("Undo last change?", "Restore the family as it was before the last agent change?")) {
        Json *before = cJSON_DetachItemFromObjectCaseSensitive(undo, "before"), *prior = family;
        family = before;
        if (before && store_save()) {
            cJSON_Delete(prior);
            unlink(undo_path);
        } else {
            family = prior;
            cJSON_Delete(before);
            show_text("Undo", notice);
        }
    }
    cJSON_Delete(undo);
}
static char tool_place[32], tool_id[252];
double workshop_metric(const char *key, const char *place, const char *id);
void workshop_records(const Json *block);
void workshop_pixel(const Json *block);
static double eval(const Json *e, const Json *state, int depth) {
    if (depth > 16)
        return 0;
    if (cJSON_IsNumber(e))
        return e->valuedouble;
    if (cJSON_IsString(e)) {
        Json *v = VALUE(state, e->valuestring);
        return v ? v->valuedouble : workshop_metric(e->valuestring, tool_place, tool_id);
    }
    if (!cJSON_IsArray(e))
        return 0;
    const char *op = strval(AT(e, 0));
    double a = eval(AT(e, 1), state, depth + 1), b = eval(AT(e, 2), state, depth + 1), n = 0;
    if (!strcmp(op, "+"))
        n = a + b;
    else if (!strcmp(op, "-"))
        n = a - b;
    else if (!strcmp(op, "*"))
        n = a * b;
    else if (!strcmp(op, "/"))
        n = b ? a / b : 0;
    else if (!strcmp(op, "%"))
        n = b ? fmod(a, b) : 0;
    else if (!strcmp(op, "min"))
        n = fmin(a, b);
    else if (!strcmp(op, "max"))
        n = fmax(a, b);
    else if (!strcmp(op, "abs"))
        n = fabs(a);
    else if (!strcmp(op, "ceil"))
        n = ceil(a);
    else if (!strcmp(op, "floor"))
        n = floor(a);
    else if (!strcmp(op, "round"))
        n = floor(a + .5);
    else if (!strcmp(op, ">"))
        n = a > b;
    else if (!strcmp(op, "<"))
        n = a < b;
    else if (!strcmp(op, "="))
        n = a == b;
    else if (!strcmp(op, "!="))
        n = a != b;
    else if (!strcmp(op, ">="))
        n = a >= b;
    else if (!strcmp(op, "<="))
        n = a <= b;
    else if (!strcmp(op, "and"))
        n = a && b;
    else if (!strcmp(op, "or"))
        n = a || b;
    else if (!strcmp(op, "not"))
        n = !a;
    else if (!strcmp(op, "if"))
        n = a ? b : eval(AT(e, 3), state, depth + 1);
    return isfinite(n) && fabs(n) <= 1e12 ? n : 0;
}
static bool is_num(const char *type) {
    return !strcmp(type, "number") || !strcmp(type, "stepper") || !strcmp(type, "slider") ||
           !strcmp(type, "check");
}
static bool list_edit(Json *values, const char *title) {
    const char *labels[101] = {"Add an item"};
    char entries[100][180];
    int n = COUNT(values);
    if (n < 0 || n > 100)
        return false;
    for (int i = 0; i < n; i++) {
        Json *v = AT(values, i);
        snprintf(entries[i], 180, "[%c] %s", cJSON_IsTrue(VALUE(v, "done")) ? 'x' : ' ',
                 field(v, "text"));
        labels[i + 1] = entries[i];
    }
    int ch = choose(title, labels, n + 1, 0);
    if (ch < 0)
        return false;
    if (ch > 0) {
        Json *item = AT(values, ch - 1);
        put(item, "done", cJSON_CreateBool(!cJSON_IsTrue(VALUE(item, "done"))));
        return true;
    }
    char buf[141] = "";
    if (n >= 100 || !ask(title, "New item", buf, sizeof buf, false) || !*buf)
        return false;
    Json *item = cJSON_CreateObject();
    putstr(item, "text", buf);
    put(item, "done", cJSON_CreateFalse());
    cJSON_AddItemToArray(values, item);
    return true;
}
static Json *resolve_inputs(const Json *value, const Json *state, int depth) {
    if (depth > 20)
        return NULL;
    if (cJSON_IsObject(value) && cJSON_IsString(VALUE(value, "input")))
        return cJSON_Duplicate(VALUE(state, field(value, "input")), 1);
    if (!cJSON_IsArray(value) && !cJSON_IsObject(value))
        return cJSON_Duplicate(value, 1);
    Json *result = cJSON_IsArray(value) ? cJSON_CreateArray() : cJSON_CreateObject();
    const Json *child;
    cJSON_ArrayForEach(child, value) {
        Json *v = resolve_inputs(child, state, depth + 1);
        if (!v) {
            cJSON_Delete(result);
            return NULL;
        }
        if (cJSON_IsArray(result))
            cJSON_AddItemToArray(result, v);
        else
            put(result, child->string, v);
    }
    return result;
}
static bool use_block(Json *block, Json *state) {
    const char *type = field(block, "type"), *key = field(block, "key"), *title = field(block, "label");
    Json *v = VALUE(state, key);
    if (!strcmp(type, "check")) {
        put(state, key, cJSON_CreateNumber(!eval(v, state, 0)));
        return true;
    }
    if (!strcmp(type, "note")) {
        char s[2001];
        snprintf(s, sizeof s, "%s", strval(v));
        if (ask(title, "Edit note", s, sizeof s, false)) {
            putstr(state, key, s);
            return true;
        }
    } else if (is_num(type)) {
        char s[96];
        snprintf(s, sizeof s, "%.12g", eval(v, state, 0));
        if (ask(title, "Value", s, sizeof s, false)) {
            char *end;
            double num = strtod(s, &end);
            if (!*s || *end || !isfinite(num) || fabs(num) > 1e12) {
                show_text(title, "Enter a finite number.");
                return false;
            }
            if (!strcmp(type, "slider"))
                num = fmax(eval(VALUE(block, "min"), state, 0),
                           fmin(num, eval(VALUE(block, "max"), state, 0)));
            put(state, key, cJSON_CreateNumber(num));
            return true;
        }
    } else if (!strcmp(type, "list"))
        return list_edit(list(state, key), title);
    else if (!strcmp(type, "mutation")) {
        Json *ops = resolve_inputs(VALUE(block, "changes"), state, 0);
        if (ops)
            review(ops);
        cJSON_Delete(ops);
    } else if (!strcmp(type, "button") && cJSON_IsObject(VALUE(block, "set"))) {
        Json *updates = cJSON_CreateObject(), *e;
        cJSON_ArrayForEach(e, VALUE(block, "set"))
            put(updates, e->string, cJSON_CreateNumber(eval(e, state, 0)));
        while (updates->child) {
            e = cJSON_DetachItemViaPointer(updates, updates->child);
            char k[64];
            snprintf(k, sizeof k, "%s", e->string);
            put(state, k, e);
        }
        cJSON_Delete(updates);
        return true;
    } else if (!strcmp(type, "text") || !strcmp(type, "heading"))
        show_text("Workshop", field(block, "text"));
    else if (!strcmp(type, "value") || !strcmp(type, "meter")) {
        char s[160];
        snprintf(s, sizeof s, "%g %s", eval(VALUE(block, "expr"), state, 0), field(block, "unit"));
        show_text(title, s);
    } else if (!strcmp(type, "records"))
        workshop_records(block);
    else if (!strcmp(type, "pixel"))
        workshop_pixel(block);
    else
        show_text("Mobile control", "This control is available on Android. It stays in the portable "
                                    "snippet with its saved state.");
    return false;
}
static bool tool_screen(Json *item) {
    Json *tool = VALUE(item, "tool"), *blocks = VALUE(tool, "blocks"), *states = VALUE(item, "states");
    if (!cJSON_IsTrue(VALUE(item, "enabled"))) {
        show_text("Workshop", "This tool is disabled.");
        return false;
    }
    char context[252] = "@";
    const char *place = field(tool, "place");
    if (!strcmp(place, "person") || !strcmp(place, "idea")) {
        bool people = !strcmp(place, "person");
        Json *records = VALUE(family, people ? "members" : "projects");
        int offset = people ? 1 : 0, n = COUNT(records) + offset;
        const char **names = calloc((size_t)n + 1, sizeof *names);
        if (!names)
            return false;
        for (int i = 0; i < n; i++) {
            Json *rec = i < offset ? VALUE(family, "profile") : AT(records, i - offset);
            names[i] = field(rec, people ? "name" : "title");
        }
        int pick = n ? choose(people ? "Choose a person" : "Choose an idea", names, n, 0) : -1;
        free(names);
        if (pick < 0)
            return false;
        Json *rec = pick < offset ? VALUE(family, "profile") : AT(records, pick - offset);
        snprintf(context, sizeof context, "@%s", field(rec, "id"));
    }
    snprintf(tool_place, sizeof tool_place, "%s", place);
    snprintf(tool_id, sizeof tool_id, "%s", context + 1);
    Json *state = VALUE(states, context);
    if (!cJSON_IsObject(state)) {
        put(states, context, cJSON_CreateObject());
        state = VALUE(states, context);
    }
    Json *b;
    cJSON_ArrayForEach(b, blocks) {
        const char *k = field(b, "key"), *t = field(b, "type");
        if (*k && !VALUE(state, k) && is_num(t))
            put(state, k, cJSON_CreateNumber(eval(VALUE(b, "start"), state, 0)));
    }
    bool changed = false;
    int selection = 0;
    for (;;) {
        const char *names[32];
        char rows[32][250];
        Json *shown[32];
        int n = 0;
        cJSON_ArrayForEach(b, blocks) {
            if (n == 32)
                break;
            if (VALUE(b, "when") && !eval(VALUE(b, "when"), state, 0))
                continue;
            const char *t = field(b, "type"), *label = field(b, "label"), *k = field(b, "key");
            if (!*label)
                label = field(b, "text");
            if (!*label)
                label = t;
            if (is_num(t))
                snprintf(rows[n], 250, "%s   %g", label, eval(VALUE(state, k), state, 0));
            else if (!strcmp(t, "note"))
                snprintf(rows[n], 250, "%s   %s", label, field(state, k));
            else if (!strcmp(t, "value") || !strcmp(t, "meter"))
                snprintf(rows[n], 250, "%s   %g %s", label, eval(VALUE(b, "expr"), state, 0),
                         field(b, "unit"));
            else
                snprintf(rows[n], 250, "%s", label);
            shown[n] = b;
            names[n] = rows[n];
            n++;
        }
        if (!n) {
            show_text("Workshop", "No visible controls on this screen.");
            break;
        }
        selection = choose(field(tool, "title"), names, n, selection < n ? selection : 0);
        if (selection < 0)
            break;
        if (use_block(shown[selection], state))
            changed = true;
    }
    return changed;
}
static bool valid_tool(const Json *tool) {
    const char *place = field(tool, "place"), *title = field(tool, "title");
    const char *places[] = {"home", "family", "person", "ideas", "idea"};
    bool valid = false;
    for (size_t i = 0; i < 5; i++)
        valid |= !strcmp(place, places[i]);
    const Json *blocks = VALUE(tool, "blocks"), *b;
    if (!valid || !*title || strlen(title) > 60 || !cJSON_IsArray(blocks) || COUNT(blocks) < 1 ||
        COUNT(blocks) > 32)
        return false;
    cJSON_ArrayForEach(b, blocks) {
        const char *t = field(b, "type"), *k = field(b, "key");
        if (!strcmp(t, "text") || !strcmp(t, "heading")) {
            if (!*field(b, "text"))
                return false;
            continue;
        }
        if (!*field(b, "label"))
            return false;
        if (is_num(t) || !strcmp(t, "note") || !strcmp(t, "list")) {
            if (!*k || *k < 'a' || *k > 'z' || strlen(k) > 32 ||
                strspn(k, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_") != strlen(k))
                return false;
            for (const Json *q = blocks->child; q != b; q = q->next)
                if (!strcmp(k, field(q, "key")))
                    return false;
        } else if (strcmp(t, "value") && strcmp(t, "meter") && strcmp(t, "pixel") &&
                   strcmp(t, "mutation") && strcmp(t, "records") && strcmp(t, "button"))
            return false;
    }
    return true;
}
static bool install_tool(Json *bundle, const Json *tool) {
    if (!valid_tool(tool)) {
        show_text("New tool", "Use a titled tool with a supported screen and 1–32 standard controls.");
        return false;
    }
    Json *items = VALUE(bundle, "items");
    if (COUNT(items) >= 150) {
        show_text("New tool", "The collection already has 150 tools.");
        return false;
    }
    char *preview = cJSON_Print(tool);
    if (preview)
        show_text("Review new tool", preview);
    bool save = preview && confirm("Install this tool?", field(tool, "title"));
    free(preview);
    if (!save)
        return false;
    char uuid[37], id[33];
    id_string(uuid);
    int n = 0;
    for (const char *p = uuid; *p; p++)
        if (*p != '-')
            id[n++] = *p;
    id[n] = 0;
    Json *item = cJSON_CreateObject();
    putstr(item, "id", id);
    put(item, "enabled", cJSON_CreateTrue());
    put(item, "states", cJSON_CreateObject());
    put(item, "tool", cJSON_Duplicate(tool, true));
    cJSON_AddItemToArray(items, item);
    return true;
}
Json *ask_codex_json(const char *instruction, const char *question) {
    char dir[] = "/tmp/ancestral-agent-XXXXXX";
    if (!mkdtemp(dir)) {
        show_text("Codex", "Could not prepare a private request.");
        return NULL;
    }
    char prompt[PATH_MAX], reply[PATH_MAX];
    snprintf(prompt, sizeof prompt, "%s/prompt", dir);
    snprintf(reply, sizeof reply, "%s/reply", dir);
    FILE *f = fopen(prompt, "w");
    if (!f) {
        rmdir(dir);
        return NULL;
    }
    fputs(instruction, f);
    fputc('\n', f);
    fputs(question, f);
    fclose(f);
    fill_row(height - 1, 22);
    draw_string(2, height - 1, width - 2, "Asking Codex… press Esc to cancel.");
    fflush(stdout);
    pid_t child = fork();
    if (child == 0) {
        setpgid(0, 0);
        int in = open(prompt, O_RDONLY), out = open("/dev/null", O_WRONLY);
        if (in < 0 || out < 0 || chdir(dir) || dup2(in, 0) < 0 || dup2(out, 1) < 0 || dup2(out, 2) < 0)
            _exit(1);
        close(in);
        close(out);
        execlp("codex", "codex", "exec", "--ephemeral", "--skip-git-repo-check", "--sandbox", "read-only",
               "-c", "features.shell_tool=false", "--output-last-message", reply, "-", (char *)NULL);
        _exit(127);
    }
    int status = 0;
    bool done = false, cancel = false;
    if (child > 0) {
        setpgid(child, child);
        for (;;) {
            pid_t p = waitpid(child, &status, WNOHANG);
            if (p == child) {
                done = true;
                break;
            }
            if (p < 0 && errno != EINTR)
                break;
            int k = key_read(150);
            if (k == 27 || k == KEY_STOP) {
                kill(-child, SIGKILL);
                while (waitpid(child, &status, 0) < 0 && errno == EINTR) {
                }
                cancel = true;
                break;
            }
        }
    }
    char *raw = done && WIFEXITED(status) && WEXITSTATUS(status) == 0 ? read_text(reply, 65536) : NULL;
    char *content = raw;
    if (raw && !strncmp(raw, "```", 3)) {
        char *first = strchr(raw, '\n'), *last = strrchr(raw, '`');
        if (first && last && last >= first + 3 && !strncmp(last - 2, "```", 3)
            && strspn(last + 1, " \r\n\t") == strlen(last + 1)
            && ((first == raw + 3) || (first == raw + 7 && !strncasecmp(raw + 3, "json", 4)))) {
            last[-2] = 0;
            content = first + 1;
        }
    }
    /* cJSON exposes NUL-terminated C strings. Reject an encoded NUL rather
     * than accepting an apparently matching identifier or a truncated line. */
    if (content) {
        for (const char *p = content; *p; p++) {
            if (*p != '\\') continue;
            if (!strncmp(p + 1, "u0000", 5)) {
                content = NULL;
                break;
            }
            if (p[1]) p++;
        }
    }
    Json *result = content ? cJSON_ParseWithOpts(content, NULL, 1) : NULL;
    free(raw);
    unlink(prompt);
    unlink(reply);
    rmdir(dir);
    if (!result && !cancel) {
        show_text("Codex", done && WIFEXITED(status) && WEXITSTATUS(status) == 0 ? "Codex returned an unreadable reply. Try again."
                               : "Could not reach Codex. Install the Codex CLI, run codex login in a terminal, then try again.");
    }
    return result;
}
static Json *ask_agent(bool tool) {
    char question[2048] = "";
    if (!ask("Ask Codex",
             tool ? "Describe a tool for your homestead."
                  : "Describe a family change. Only this request is sent to Codex.",
             question, sizeof question, false) ||
        !*question)
        return NULL;
    const char *instruction = tool ?
            "Return only a JSON object with title (max 60 chars), place (home, person, family, idea or "
            "ideas), and blocks array of 1-32 controls. Standard controls: heading or text {type,text}; "
            "note, number, stepper, check, list {type,key,label}; slider {type,key,label,min,max,start}; "
            "value {type,label,expr}, meter {type,label,expr,max}; button "
            "{type,label,set:{numericInputKey:expr}}. Input keys are unique, start with lowercase "
            "letter, letters/digits/underscore only. Expressions are numeric constants, input names, or "
            "arrays like [\"+\",\"count\",1]. No other fields, no markdown, no tools. Request:\n"
        :
            "Return only a JSON array of 1-32 Ancestral operations. You have no tools and need no files. "
            "Use only explicitly requested facts. Supported: addPerson(name), updatePerson(person); both "
            "allow name,relation,sex,age,birthday,phone,likes,knows,skills,notes. "
            "addNote(person,body,kind); addProject(title),updateProject(project) allow "
            "title,description,stage,members (names),target,pledged,notes; linkPerson(project,person); "
            "addTask(project,title), updateTask(project,task) allow title,due,assignee,done; "
            "completeTask(project,task); updateAppearance(person, fields). Each object has an op field "
            "and its named arguments. Do not send messages, delete records, invent details or output "
            "markdown. If unclear return [].\nRequest:\n";
    Json *result = ask_codex_json(instruction, question);
    if (result && (tool ? !cJSON_IsObject(result) : !cJSON_IsArray(result))) {
        cJSON_Delete(result);
        result = NULL;
        show_text("Codex", "Codex returned an unexpected reply. Try again.");
    }
    return result;
}
int ancestral_tools(const char *dir) {
    if (snprintf(snippet_path, sizeof snippet_path, "%s/snippets.json", dir) >=
            (int)sizeof snippet_path ||
        snprintf(undo_path, sizeof undo_path, "%s/workshop-undo.json", dir) >= (int)sizeof undo_path)
        return 1;
    int at = 0;
    for (;;) {
        char *original = read_text(snippet_path, BUNDLE_LIMIT);
        if (!original && errno != ENOENT) {
            show_text("Workshop", "Could not read your snippet collection.");
            return 1;
        }
        Json *bundle = cJSON_ParseWithOpts(original ? original : empty, NULL, 1);
        Json *items = VALUE(bundle, "items");
        if (!bundle_ok(bundle)) {
            show_text("Workshop",
                      "The snippets file could not be read. Your original file is preserved.");
            free(original);
            cJSON_Delete(bundle);
            return 1;
        }
        const char *fixed[] = {"Ask Codex for family changes",
                               "Review changes from a JSON file",
                               "Undo last agent change",
                               "Import Android snippets",
                               "Export snippets",
                               "Design a tool with Codex",
                               "Install a tool from JSON"};
        enum { FIXED = 7 };
        const char *menu[157];
        char titles[150][100];
        for (int i = 0; i < FIXED; i++)
            menu[i] = fixed[i];
        int count = COUNT(items);
        for (int i = 0; i < count; i++) {
            Json *item = AT(items, i);
            snprintf(titles[i], 100, "%s%s", cJSON_IsTrue(VALUE(item, "enabled")) ? "" : "(off) ",
                     field(VALUE(item, "tool"), "title"));
            menu[FIXED + i] = titles[i];
        }
        at = choose("Agent workshop", menu, count + FIXED, at < count + FIXED ? at : 0);
        char path[PATH_MAX] = "";
        bool changed = false;
        if (at == 0) {
            Json *ops = ask_agent(false);
            if (ops)
                review(ops);
            cJSON_Delete(ops);
        }
        if (at == 1 && pick_file(path, false)) {
            char *s = read_text(path, 65536);
            Json *d = s ? cJSON_ParseWithOpts(s, NULL, 1) : NULL;
            free(s);
            if (d)
                review(cJSON_IsArray(d) ? d : VALUE(d, "changes"));
            else
                show_text("Changes", "Choose a JSON array of family operations.");
            cJSON_Delete(d);
        }
        if (at == 2)
            undo_changes();
        if (at == 3 && pick_file(path, false)) {
            char *s = read_text(path, BUNDLE_LIMIT);
            Json *d = s ? cJSON_ParseWithOpts(s, NULL, 1) : NULL;
            free(s);
            if (!bundle_ok(d))
                show_text("Import", "Choose a version 1 Ancestral snippets backup.");
            else if (confirm("Import snippets?",
                             "Replace the desktop snippet collection with this backup?")) {
                cJSON_Delete(bundle);
                bundle = d;
                d = NULL;
                changed = true;
            }
            cJSON_Delete(d);
        }
        if (at == 4 && pick_file(path, true) && !write_json(path, bundle))
            show_text("Export", "Could not write that backup.");
        if (at == 5) {
            Json *tool = ask_agent(true);
            if (tool)
                changed = install_tool(bundle, tool);
            cJSON_Delete(tool);
        }
        if (at == 6 && pick_file(path, false)) {
            char *s = read_text(path, 64000);
            Json *tool = s ? cJSON_ParseWithOpts(s, NULL, 1) : NULL;
            free(s);
            changed = install_tool(bundle, tool);
            cJSON_Delete(tool);
        }
        if (at >= FIXED) {
            Json *item = AT(items, at - FIXED);
            bool on = cJSON_IsTrue(VALUE(item, "enabled"));
            const char *opts[] = {"Open", on ? "Disable tool" : "Enable tool"};
            int action = choose(field(VALUE(item, "tool"), "title"), opts, 2, 0);
            if (action == 0)
                changed = tool_screen(item);
            if (action == 1) {
                put(item, "enabled", cJSON_CreateBool(!on));
                changed = true;
            }
        }
        if (changed) {
            char *s = cJSON_PrintUnformatted(bundle);
            if (!s || strlen(s) > BUNDLE_LIMIT)
                show_text("Save", "The snippet collection exceeds the portable size limit.");
            else
                current_replace(snippet_path, original, bundle);
            free(s);
        }
        free(original);
        cJSON_Delete(bundle);
        if (at < 0)
            return 0;
    }
}
