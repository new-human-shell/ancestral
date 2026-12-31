#define _POSIX_C_SOURCE 200809L
#include "farm.h"
#include "art.h"
#include "build/version.h"
#include <ctype.h>
#include <errno.h>
#include <sys/wait.h>
#include <setjmp.h>
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

static jmp_buf home;
static const char *sections[] = {"Family", "Ideas", "Messages", "Workshop", "Backups"};
void entry(Menu *m, const char *fmt, ...) {
    if (m->size == m->capacity) {
        int n = m->capacity ? 2 * m->capacity : 16;
        char **items = realloc(m->rows, (size_t)n * sizeof(*items));
        if (!items) {
            term_close();
            exit(1);
        }
        m->rows = items;
        m->capacity = n;
    }
    va_list ap;
    va_start(ap, fmt);
    va_list copy;
    va_copy(copy, ap);
    int n = vsnprintf(NULL, 0, fmt, copy);
    va_end(copy);
    char *s = malloc(n >= 0 ? (size_t)n + 1 : 1);
    if (!s) {
        term_close();
        exit(1);
    }
    if (n >= 0)
        vsnprintf(s, (size_t)n + 1, fmt, ap);
    else
        *s = 0;
    va_end(ap);
    m->rows[m->size++] = s;
}
static void frame(const char *title, const char *sub) {
    measure();
    style(52, 230, false);
    printf("\033[2J");
    fill_row(1, 22);
    style(229, 22, true);
    draw_string(3, 1, width - 4, "A N C E S T R A L");
    if (width > 51) {
        style(151, 22, false);
        draw_string(width - 23, 1, 22, "THE FAMILY HOMESTEAD");
    }
    style(52, 230, true);
    draw_string(3, 3, width - 4, title);
    style(94, 230, false);
    draw_string(3, 4, width - 4, sub);
    fill_row(height, 94);
    style(230, 94, false);
    draw_string(3, height, width - 4, "‹ Back (Esc)     ↑ ↓  Move     Enter  Open     PgUp / PgDn");
}
int select_row(Menu *m, const char *title, const char *sub, int *cursor, const Json *portrait) {
    int i = *cursor, result = -1, lifted = -1, start = 0, scroll = 0;
    bool dragging = false;
    if (m->moved_from)
        mouse_drag_mode(true);
    if (i < 0)
        i = 0;
    if (i >= m->size)
        i = m->size - 1;
    for (;;) {
        frame(title, lifted < 0 ? sub : "Moving   ·   ↑ ↓ to move   ·   Release or Enter to drop   ·   Esc cancels");
        int available = height > 9 ? height - 8 : 1;
        if (lifted < 0 || i >= start + available)
            start = i >= available ? i - available + 1 : 0;
        if (i < start && i >= 0)
            start = i;
        int picture_width = width >= 96 ? 32 : width >= 78 ? 24 : 18;
        const Json *preview = m->previews && i >= 0 ? m->previews[i] : portrait;
        int cols = preview && width >= 68 ? width - picture_width - 6 : width - 4;
        for (int k = start; k < start + available && k < m->size; k++) {
            int y = 6 + k - start;
            if (k == i) {
                fill_row(y, 65);
                style(230, 65, true);
            } else
                style(52, 230, false);
            draw_string(3, y, 2, k == i ? "› " : "  ");
            /* Preview the move without touching the actual family until drop. */
            int row = k;
            if (lifted >= 0) {
                if (k == i) row = lifted;
                else if (k >= lifted && k < i) row++;
                else if (k <= lifted && k > i) row--;
            }
            draw_string(5, y, cols - 3, m->rows[row]);
        }
        if (preview && width >= 68 && height >= 18)
            portrait_at(preview, width - picture_width - 2, 7);
        if (start || start + available < m->size) {
            char s[64];
            snprintf(s, sizeof(s), "%d / %d", i + 1, m->size);
            style(94, 230, false);
            draw_string(3, height - 1, width - 4, s);
        }
        fflush(stdout);
        int timeout = scroll ? 160 : -1;
        if (m->refresh_at) {
            double wait = difftime(m->refresh_at, time(NULL));
            timeout = wait <= 0 ? 0 : wait > 60 ? 60000 : (int)(wait * 1000);
        }
        int c = key_read(timeout);
        if (c == -1 && m->refresh_at) {
            result = -2;
            break;
        }
        if (c == -1 && scroll) {
            i += scroll;
            if (i == m->fixed_rows || i == m->size - 1)
                scroll = 0;
            continue;
        }
        scroll = 0;
        if (c == KEY_CLICK && mouse_y == height && mouse_x <= 15)
            c = 27;
        if (c == KEY_CLICK && mouse_y >= 6 && mouse_y < 6 + available && mouse_x <= cols + 1 &&
            start + mouse_y - 6 < m->size) {
            int row = start + mouse_y - 6;
            if (lifted >= 0) {
                if (row < m->fixed_rows)
                    continue;
                i = row;
                c = '\r';
            } else if (m->moved_from && row >= m->fixed_rows) {
                /* A tap opens the profile. Holding or dragging picks it up. */
                do {
                    c = key_read(350);
                } while (c == KEY_DRAG && mouse_y == 6 + row - start);
                if (c == KEY_RELEASE && mouse_y == 6 + row - start) {
                    result = i = row;
                    break;
                }
                if (c == -1 || c == KEY_DRAG || c == KEY_RELEASE) {
                    i = lifted = row;
                    dragging = true;
                }
            } else {
                result = i = row;
                break;
            }
        }
        if (dragging && (c == KEY_DRAG || c == KEY_RELEASE)) {
            int row = start + mouse_y - 6;
            bool valid = mouse_y >= 6 && mouse_y < 6 + available && row >= m->fixed_rows && row < m->size;
            if (valid)
                i = row;
            if (c == KEY_DRAG) {
                if (valid && mouse_y == 6 && i > m->fixed_rows) scroll = -1;
                if (valid && mouse_y == 5 + available && i < m->size - 1) scroll = 1;
                continue;
            }
            c = valid ? '\r' : 27;
        }
        if (m->moved_from && c == ' ' && i >= m->fixed_rows) {
            if (lifted < 0) {
                lifted = i;
                continue;
            }
            c = '\r';
        }
        if (c == KEY_WHEEL_UP)
            c = KEY_UP;
        if (c == KEY_WHEEL_DOWN)
            c = KEY_DOWN;
        if (lifted >= 0 && (c == 27 || c == 'q' || c == 'b' || c == KEY_REDRAW ||
                            ((c == '\r' || c == '\n') && lifted == i))) {
            i = lifted;
            lifted = -1;
            dragging = false;
            continue;
        }
        if (c == 27 || c == 'q' || c == 'b' || c == KEY_STOP)
            break;
        if (c == '\r' || c == '\n') {
            if (lifted >= 0)
                *m->moved_from = lifted;
            result = i;
            break;
        }
        int first = lifted < 0 ? 0 : m->fixed_rows;
        if ((c == 'k' || c == KEY_UP) && i > first)
            i--;
        if ((c == 'j' || c == KEY_DOWN) && i + 1 < m->size)
            i++;
        if (c == KEY_PGDN || c == KEY_END) {
            i = c == KEY_END ? m->size - 1 : i + available;
            if (i >= m->size)
                i = m->size - 1;
        }
        if (c == KEY_PGUP || c == KEY_HOME) {
            i = c == KEY_HOME ? 0 : i - available;
            if (i < first)
                i = first;
        }
    }
    if (m->moved_from)
        mouse_drag_mode(false);
    *cursor = i;
    for (int n = 0; n < m->size; n++)
        free(m->rows[n]);
    free(m->rows);
    *m = (Menu){0};
    return result;
}
void persist(void) {
    if (store_save())
        return;
    show_text("Could not save", notice);
    if (!store_reload()) {
        term_close();
        fprintf(stderr, "%s\n", notice);
        exit(1);
    }
    longjmp(home, 1);
}
bool text_edit(Json *o, const char *key, const char *label, size_t cap, bool required) {
    const char *current = field(o, key);
    if (strlen(current) >= cap) {
        show_text(label, "This field exceeds the editor size limit. Use a family backup to edit it.");
        return false;
    }
    char *s = calloc(cap, 1);
    if (!s)
        return false;
    snprintf(s, cap, "%s", current);
    bool ok = ask(label, "Edit the text below.", s, cap, false);
    if (ok && required && strspn(s, " \t\r\n") == strlen(s)) {
        show_text(label, "Enter a value to save this field.");
        ok = false;
    }
    if (ok) {
        putstr(o, key, s);
        free(s);
        persist();
        return true;
    }
    free(s);
    return false;
}
void option_edit(Json *o, const char *key, const char *label, const char *const *opts, int count) {
    int n = 0;
    for (int i = 0; i < count; i++)
        if (!strcmp(opts[i], field(o, key)))
            n = i;
    int selected = choose(label, opts, count, n);
    if (selected >= 0) {
        putstr(o, key, opts[selected]);
        persist();
    }
}
Json *new_record(Json *array) {
    char id[37];
    id_string(id);
    Json *record = cJSON_CreateObject();
    putstr(record, "id", id);
    cJSON_AddItemToArray(array, record);
    return record;
}
bool date_ok(const char *s, bool birthday) {
    if (!*s)
        return true;
    if (strlen(s) != 10 || s[4] != '-' || s[7] != '-')
        return false;
    for (int i = 0; i < 10; i++)
        if (i != 4 && i != 7 && !isdigit((unsigned char)s[i]))
            return false;
    int y = atoi(s), m = atoi(s + 5), d = atoi(s + 8);
    static const int days[] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    if (y < 1 || m < 1 || m > 12 || d < 1 ||
        d > days[m] + (m == 2 && y % 4 == 0 && (y % 100 != 0 || y % 400 == 0)))
        return false;
    if (birthday) {
        time_t now = time(NULL);
        char today[16];
        strftime(today, sizeof(today), "%Y-%m-%d", localtime(&now));
        return y >= 1800 && strcmp(s, today) <= 0;
    }
    return true;
}
static void backups(void) {
    int cur = 0;
    for (;;) {
        Menu m = {0};
        entry(&m, "Export family backup");
        entry(&m, "Import family backup");
        entry(&m, "Data folder");
        Json *settings = VALUE(family, "settings");
        if (!cJSON_IsObject(settings)) {
            put(family, "settings", cJSON_CreateObject());
            settings = VALUE(family, "settings");
        }
        Json *goal = VALUE(settings, "revenueGoal");
        int dollars = cJSON_IsNumber(goal) ? goal->valueint : 1000;
        entry(&m, "Harvest goal   ·   $%d", dollars);
        entry(&m, "Android SMS footnote   ·   %s",
              cJSON_IsFalse(VALUE(settings, "smsFooterEnabled")) ? "Off" : "On");
        entry(&m, "Edit Android SMS footnote");
        int action = select_row(&m, "Settings & backups",
                                "Family preferences travel with your Android backup.", &cur, NULL);
        if (action < 0)
            return;
        if (action == 2) {
            show_text("Local data folder", data_dir);
            continue;
        }
        if (action == 3) {
            char input[16];
            snprintf(input, sizeof(input), "%d", dollars);
            if (!ask("Harvest goal", "Planned collaboration revenue, in whole US dollars.", input,
                     sizeof(input), false))
                continue;
            long n = strtol(input, NULL, 10);
            if (strspn(input, "0123456789") != strlen(input) || n < 1 || n > 1000000000) {
                show_text("Harvest goal", "Choose an amount between $1 and $1,000,000,000.");
                continue;
            }
            put(settings, "revenueGoal", cJSON_CreateNumber(n));
            persist();
            continue;
        }
        if (action == 4) {
            put(settings, "smsFooterEnabled",
                cJSON_CreateBool(cJSON_IsFalse(VALUE(settings, "smsFooterEnabled"))));
            persist();
            continue;
        }
        if (action == 5) {
            char footnote[1201];
            const char *s =
                VALUE(settings, "smsFooter")
                    ? field(settings, "smsFooter")
                    : "This message was sent from the Ancestral app, which is a real actual app made by "
                      "Jason Wilkes just by whispering into his phone while driving back home from the farm "
                      "on Dec. 23rd 2026, while Mei and Luna were asleep in the back seat.";
            snprintf(footnote, sizeof(footnote), "%s", s);
            if (ask("Android SMS footnote", "Applies when this backup is imported on Android.", footnote,
                    sizeof(footnote), false)) {
                putstr(settings, "smsFooter", footnote);
                persist();
            }
            continue;
        }
        char path[PATH_MAX] = "";
        if (!ask(action ? "Import family backup" : "Export family backup",
                 "Enter a filename or absolute path.", path, sizeof(path), false) ||
            !*path)
            continue;
        if (action && !confirm("Import backup", "Replace this desktop family with the selected backup?"))
            continue;
        if (!action && access(path, F_OK) == 0 && !confirm("Export backup", "Replace the existing file?"))
            continue;
        bool ok = action ? store_import(path) : store_export(path);
        show_text(action ? "Import backup" : "Export backup",
                  ok ? (action ? "Family imported." : "Family exported.") : notice);
    }
}
/* Both desktop front ends use the same browser profile for the shared
   world. No local person, inbox key or invitation travels in the URL. */
#define WORLD_URL "https://ld0.org/yhwh/ios/ancestral/#family-keys"
static void open_world(bool cli) {
    const char *x = getenv("DISPLAY"), *wayland = getenv("WAYLAND_DISPLAY");
    if ((x && *x) || (wayland && *wayland)) {
        /* A browser can outlive the terminal and xdg-open can wait for it.
           Detach both, including stdin, before returning to the farm. */
        pid_t child = fork();
        if (child == 0) {
            if (setsid() < 0 || fork() != 0)
                _exit(0);
            if (!freopen("/dev/null", "r", stdin) || !freopen("/dev/null", "w", stdout) ||
                !freopen("/dev/null", "w", stderr))
                _exit(1);
            execlp("xdg-open", "xdg-open", WORLD_URL, (char *)NULL);
            _exit(1);
        }
        if (child > 0)
            while (waitpid(child, NULL, 0) < 0 && errno == EINTR) {}
    }
    if (cli) {
        puts(WORLD_URL);
        return;
    }
    show_text("Shared world", "If a browser didn't open, visit\n\n" WORLD_URL
              "\n\nUse your invitation or link this browser from your verified device. "
              "Your local homestead and inbox stay separate.");
}
static int home_menu(void) {
    static int cur = 0;
    for (;;) {
        frame("The homestead", name_of(person_at(0)));
        const int step = height >= 20 ? 2 : 1;
        int artx = width >= 77 ? width - 49 : width - 31;
        if (width >= 66 && height >= 18)
            draw_image(artx, 7, 46, 18, homestead_pixels, false);
        char labels[7][96];
        int people = COUNT(VALUE(family, "members")) + 1, projects = COUNT(VALUE(family, "projects"));
        snprintf(labels[0], 96, "Family    ·  %d %s", people, people == 1 ? "person" : "people");
        snprintf(labels[1], 96, "Ideas     ·  %d %s", projects, projects == 1 ? "project" : "projects");
        snprintf(labels[2], 96, "Messages");
        snprintf(labels[3], 96, "Workshop");
        snprintf(labels[4], 96, "Settings & backups");
        snprintf(labels[5],96,"Homes & residents");
        snprintf(labels[6], 96, "Shared world");
        for (int i = 0; i < 7; i++) {
            int y = 6 + i * step;
            style(i == cur ? 230 : 52, i == cur ? 65 : 230, i == cur);
            char s[110];
            snprintf(s, sizeof(s), " %d   %.95s ", i + 1, labels[i]);
            draw_string(3, y, width - 4, s);
        }
        style(230, 94, false);
        fill_row(height, 94);
        draw_string(3, height, width - 4, "‹ Farm (Esc)     1–7  Open     ↑ ↓  Move     Enter  Select");
        fflush(stdout);
        int c = key_read(-1);
        if (c == KEY_CLICK && mouse_y==height && mouse_x<18)return -1;
        if (c == KEY_CLICK) {
            if (mouse_y >= 6 && mouse_y <= 6 + 6 * step && (mouse_y - 6) % step == 0 && mouse_x >= 3 &&
                mouse_x < 29)
                return cur = (mouse_y - 6) / step;
        }
        if (c == KEY_WHEEL_UP)
            c = KEY_UP;
        if (c == KEY_WHEEL_DOWN)
            c = KEY_DOWN;
        if (c == KEY_STOP || c == 'q' || c == 27)
            return -1;
        if (c >= '1' && c <= '7')
            return cur = c - '1';
        if (c == '\r' || c == '\n')
            return cur;
        if ((c == KEY_UP || c == 'k') && cur > 0)
            cur--;
        if ((c == KEY_DOWN || c == 'j') && cur < 6)
            cur++;
    }
}
void settings_view(void) {
    for (;;) {
        int nav = home_menu();
        if (nav < 0)
            break;
        switch (nav) {
        case 0:
            family_view();
            break;
        case 1:
            ideas_view();
            break;
        case 2:
            messages_view();
            break;
        case 3:
            ancestral_tools(data_dir);
            if (!store_reload())
                show_text(sections[3], notice);
            break;
        case 6:
            open_world(false);
            break;
        case 5:
            housing_settings();
            break;
        case 4:
            backups();
            break;
        }
    }
}
int main(int argc, char **argv) {
    if (argc == 2 && !strcmp(argv[1], "--world")) {
        open_world(true);
        return 0;
    }
    if (argc == 2 && !strcmp(argv[1], "--version")) {
        puts("Ancestral " ANCESTRAL_VERSION);
        return 0;
    }
    if (argc == 2 && !strcmp(argv[1], "--help")) {
        puts("Ancestral — the family homestead\nUsage: ancestral [--import FAMILY.json | --export "
             "FAMILY.json | --world | --version]\nUse ANCESTRAL_HOME to choose a data folder.");
        return 0;
    }
    if (argc != 1 && (argc != 3 || (strcmp(argv[1], "--import") && strcmp(argv[1], "--export")))) {
        fprintf(stderr, "Use ancestral --help.\n");
        return 2;
    }
    if (!store_open()) {
        fprintf(stderr, "%s\n", notice);
        return 1;
    }
    if (argc == 3) {
        bool ok = !strcmp(argv[1], "--import") ? store_import(argv[2]) : store_export(argv[2]);
        if (!ok)
            fprintf(stderr, "%s\n", notice);
        return !ok;
    }
    if (!term_open()) {
        fprintf(stderr, "Run Ancestral in a terminal, or use --help.\n");
        return 1;
    }
    atexit(term_close);
    (void)setjmp(home);
    farm_walk();
    return 0;
}
