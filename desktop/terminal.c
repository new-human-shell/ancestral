#define _XOPEN_SOURCE 700
#include "ancestral.h"
#include <ctype.h>
#include <errno.h>
#include <locale.h>
#include <poll.h>
#include <signal.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/ioctl.h>
#include <termios.h>
#include <unistd.h>
#include <wchar.h>
#include <wctype.h>

int width = 80, height = 24, mouse_x, mouse_y;
static struct termios initial;
static bool active, limited, utf8;
static unsigned char palette[256];
static int ansi16(int color);
static volatile sig_atomic_t resized, stop, suspending;
static void suspend_handler(int sig) {
    (void)sig;
    suspending = 1;
}
static void resize_handler(int sig) {
    (void)sig;
    resized = 1;
}
static void stop_handler(int sig) {
    (void)sig;
    stop = 1;
}

void measure(void) {
    struct winsize ws;
    if (!ioctl(STDOUT_FILENO, TIOCGWINSZ, &ws) && ws.ws_col && ws.ws_row) {
        width = ws.ws_col;
        height = ws.ws_row;
    }
}
static bool resume_screen(void) {
    struct termios mode = initial;
    mode.c_lflag &= ~(ICANON | ECHO | IEXTEN);
    mode.c_iflag &= ~(IXON | ICRNL);
    mode.c_cc[VMIN] = 1;
    mode.c_cc[VTIME] = 0;
    if (tcsetattr(0, TCSANOW, &mode))
        return false;
    active = true;
    printf("\033[?1049h\033[?25l\033[?7l\033[2J");
    if (!limited)
        fputs("\033[?1000h\033[?1006h\033[?2004h", stdout);
    fflush(stdout);
    measure();
    return true;
}
bool term_open(void) {
    if (!isatty(0) || !isatty(1) || tcgetattr(0, &initial))
        return false;
    setlocale(LC_CTYPE, "");
    utf8 = MB_CUR_MAX > 1;
    const char *term = getenv("TERM");
    limited = (!term || !strcmp(term, "linux") || !strcmp(term, "vt100") || !strcmp(term, "dumb"));
    for (int i = 0; i < 256; i++)
        palette[i] = limited ? ansi16(i) : i;
    static char output[65536];
    setvbuf(stdout, output, _IOFBF, sizeof output);
    struct sigaction sa = {0};
    sa.sa_handler = resize_handler;
    sigaction(SIGWINCH, &sa, NULL);
    sa.sa_handler = suspend_handler;
    sigaction(SIGTSTP, &sa, NULL);
    sa.sa_handler = stop_handler;
    sigaction(SIGQUIT, &sa, NULL);
    sigaction(SIGINT, &sa, NULL);
    sigaction(SIGTERM, &sa, NULL);
    sigaction(SIGHUP, &sa, NULL);
    return resume_screen();
}
/* Request button motion only while the family list can be reordered. */
void mouse_drag_mode(bool enabled) {
    if (!limited)
        fputs(enabled ? "\033[?1002h" : "\033[?1002l\033[?1000h", stdout);
}
void term_close(void) {
    if (!active)
        return;
    tcsetattr(0, TCSANOW, &initial);
    if (!limited)
        fputs("\033[?2004l\033[?1006l\033[?1002l\033[?1000l", stdout);
    printf("\033[0m\033[?7h\033[?25h\033[?1049l");
    fflush(stdout);
    active = false;
}
void move_to(int x, int y) { printf("\033[%d;%dH", y, x); }
static int ansi16(int color) {
    if (color < 16)
        return color;
    int n = color - 16, r = n / 36, g = (n / 6) % 6, b = n % 6;
    if (color >= 232) {
        int v = (color - 232) * 5 / 24;
        r = g = b = v;
    }
    if (r == g && g == b)
        return r < 2 ? 0 : r == 2 ? 8 : r == 5 ? 15 : 7;
    int hi = (r > g ? (r > b ? r : b) : (g > b ? g : b)),
        v = (r * 3 >= hi * 2 ? 1 : 0) | (g * 3 >= hi * 2 ? 2 : 0) | (b * 3 >= hi * 2 ? 4 : 0);
    return v + (hi >= 4 ? 8 : 0);
}
void style(int fg, int bg, bool bold) {
    if (!limited)
        printf("\033[0;%d;38;5;%d;48;5;%dm", bold ? 1 : 22, fg, bg);
    else {
        int f = ansi16(fg), b = ansi16(bg);
        // Linux virtual terminals expose only eight reliable background colors.
        printf("\033[0;%d;%d;%dm", bold || f >= 8 ? 1 : 22, 30 + f % 8, 40 + b % 8);
    }
}
void fill_row(int y, int bg) {
    move_to(1, y);
    style(223, bg, false);
    printf("\033[K");
}
static int next_glyph(const char *p, size_t *n) {
    mbstate_t st = {0};
    wchar_t wc;
    *n = mbrtowc(&wc, p, MB_CUR_MAX, &st);
    if (*n == (size_t)-1 || *n == (size_t)-2 || *n == 0) {
        *n = 1;
        return -1;
    }
    if (!iswprint(wc))
        return -1;
    return wcwidth(wc);
}
static void draw_until(int x, int y, int limit, const char *s, const char *end) {
    if (!s || y < 1 || y > height || x < 1 || x > width || limit <= 0)
        return;
    if (limit > width - x + 1)
        limit = width - x + 1;
    move_to(x, y);
    while (*s && s != end && limit > 0) {
        size_t n = 1;
        int w = next_glyph(s, &n);
        if (w < 0) {
            putchar(' ');
            limit--;
        } else {
            if (w > limit)
                break;
            fwrite(s, 1, n, stdout);
            limit -= w;
        }
        s += n;
    }
}
void draw_string(int x, int y, int limit, const char *s) { draw_until(x, y, limit, s, NULL); }
int wrap_text(const char *s, int cols, char lines[][512], int cap) {
    if (cols < 1)
        cols = 1;
    int row = 0, x = 0;
    size_t len = 0;
    lines[0][0] = 0;
    for (; *s && row < cap;) {
        size_t n = 1;
        int w = next_glyph(s, &n);
        if (*s == '\n' || x + (w < 0 ? 1 : w) > cols || len + n >= 511) {
            lines[row++][len] = 0;
            len = 0;
            x = 0;
            if (*s == '\n')
                s++;
            if (row >= cap)
                break;
            continue;
        }
        if (w < 0) {
            lines[row][len++] = ' ';
            x++;
        } else {
            memcpy(lines[row] + len, s, n);
            len += n;
            x += w;
        }
        s += n;
    }
    if (row < cap)
        lines[row++][len] = 0;
    return row;
}
void draw_image(int x, int y, int cols, int rows, const unsigned char *pixels, bool scale_x) {
    int factor = scale_x ? 2 : 1;
    for (int j = 0; j < rows / 2 && j + y < height; j++) {
        move_to(x, y + j);
        int top = -1, bot = -1;
        for (int i = 0; i < cols && x + (i + 1) * factor - 1 <= width; i++) {
            int a = pixels[(j * 2) * cols + i], b = pixels[(j * 2 + 1) * cols + i];
            if (a != top || b != bot) {
                style(a, utf8 ? b : a, false);
                top = a;
                bot = b;
            }
            for (int k = 0; k < factor; k++)
                fputs(utf8 ? "▀" : " ", stdout);
        }
    }
}
/* Draw the previous frame's changed cells only. Each terminal row carries two
   scan lines. Scale in both axes and crop the last cell on odd-sized consoles. */
void draw_scene(const unsigned char *ink, const unsigned char *last, int cols, int rows, int zoom) {
    int fg = -1, bg = -1;
    for (int y = 0; y < height - 3 && 2 * y + 1 < rows * zoom; y++) {
        const int top = 2 * y / zoom * cols, bot = (2 * y + 1) / zoom * cols;
        bool positioned = false;
        for (int x = 0; x < cols && x * zoom < width; x++) {
            if (last && ink[top + x] == last[top + x] && ink[bot + x] == last[bot + x]) {
                positioned = false;
                continue;
            }
            if (!positioned) {
                move_to(1 + x * zoom, 2 + y);
                positioned = true;
            }
            int a = palette[ink[top + x]], b = palette[ink[bot + x]];
            /* Linux consoles only have eight reliable background colors. */
            const char *glyph = "▀";
            if (!utf8) {
                glyph = " ";
                b = a;
            } else if (a == b) {
                glyph = limited && a >= 8 ? "█" : " ";
            } else if (limited && b >= 8 && a < 8) {
                int swap = a;
                a = b;
                b = swap;
                glyph = "▄";
            }
            if (a != fg || b != bg) {
                style(a, b, false);
                fg = a;
                bg = b;
            }
            for (int i = 0; i < zoom && x * zoom + i < width; i++)
                fputs(glyph, stdout);
        }
    }
}
static int getbyte(int timeout) {
    if (stop)
        return KEY_STOP;
    if (suspending) {
        /* Restore the real console before returning it to the shell. */
        suspending = 0;
        term_close();
        raise(SIGSTOP);
        if (!resume_screen())
            return KEY_STOP;
        resized = 1;
    }
    if (resized)
        return KEY_REDRAW;
    struct pollfd p = {.fd = 0, .events = POLLIN};
    int n = poll(&p, 1, timeout);
    if (stop)
        return KEY_STOP;
    if (resized || suspending)
        return KEY_REDRAW;
    if (n <= 0)
        return -1;
    unsigned char c;
    return read(0, &c, 1) == 1 ? c : KEY_STOP;
}
/* Paste is one edit, including pasted newlines. Menu shortcuts stay inactive. */
static char *pasted;
static bool reserve_text(char **text, size_t *capacity, size_t needed) {
    if (*capacity >= needed)
        return true;
    size_t size = *capacity && *capacity <= SIZE_MAX / 2 ? *capacity * 2 : needed;
    if (size < needed)
        size = needed;
    if (size < 256)
        size = 256;
    char *larger = realloc(*text, size);
    if (!larger)
        return false;
    *text = larger;
    *capacity = size;
    return true;
}
static int read_paste(void) {
    const char end[] = "\033[201~";
    size_t match = 0, written = 0;
    free(pasted);
    pasted = NULL;
    size_t capacity = 0;
    bool cr = false, ok = reserve_text(&pasted, &capacity, 1);
    for (;;) {
        int b = getbyte(-1);
        if (b == KEY_REDRAW) {
            resized = 0;
            measure();
            continue;
        }
        if (b < 0 || b == KEY_STOP)
            return KEY_STOP;
        if (b == end[match]) {
            if (++match == sizeof(end) - 1)
                break;
            continue;
        }
        match = b == 27 ? 1 : 0;
        if (b == '\r' || b == '\n') {
            bool skip = b == '\n' && cr;
            cr = b == '\r';
            if (skip)
                continue;
            b = '\n';
        } else {
            cr = false;
            if (b == '\t')
                b = ' ';
            if (b < 32 || b == 127)
                continue;
        }
        if (ok) {
            ok = written <= SIZE_MAX - 2 && reserve_text(&pasted, &capacity, written + 2);
            if (ok)
                pasted[written++] = (char)b;
        }
    }
    if (ok)
        pasted[written] = 0;
    else {
        free(pasted);
        pasted = NULL;
    }
    return KEY_PASTE;
}
int key_read(int timeout) {
    if (stop)
        return KEY_STOP;
    if (resized) {
        resized = 0;
        measure();
        return KEY_REDRAW;
    }
    int c = getbyte(timeout);
    if (c != 27)
        return c;
    c = getbyte(60);
    if (c != '[' && c != 'O')
        return 27;
    bool ss3 = c == 'O';
    c = getbyte(80);
    if (ss3 && c >= 'p' && c <= 'y')
        return '0' + c - 'p';
    if (ss3 && c == 'M')
        return '\r';
    if (ss3 && c == 'P')
        return KEY_HELP;
    if (!ss3 && c == '[')
        return getbyte(60) == 'A' ? KEY_HELP : KEY_REDRAW;
    if (c == '<') {
        char codes[50];
        int len = 0, button, x, y;
        while (len < (int)sizeof(codes) - 1) {
            int b = getbyte(60);
            if (b == 'M' || b == 'm') {
                codes[len] = 0;
                if (sscanf(codes, "%d;%d;%d", &button, &x, &y) != 3 || x < 1 || y < 1)
                    return KEY_REDRAW;
                mouse_x = x;
                mouse_y = y;
                if (b == 'm')
                    return button == 0 ? KEY_RELEASE : KEY_REDRAW;
                if (button == 32)
                    return KEY_DRAG;
                if (button == 0)
                    return KEY_CLICK;
                if (button == 64)
                    return KEY_WHEEL_UP;
                if (button == 65)
                    return KEY_WHEEL_DOWN;
                return KEY_REDRAW;
            }
            if ((b < '0' || b > '9') && b != ';')
                return KEY_REDRAW;
            codes[len++] = (char)b;
        }
        return KEY_REDRAW;
    }
    int parameter = 0;
    bool first = true;
    for (int i = 0; i < 32 && c >= 0x20 && c < 0x40; i++) {
        if (c == ';')
            first = false;
        else if (first && c >= '0' && c <= '9' && parameter < 1000)
            parameter = parameter * 10 + c - '0';
        c = getbyte(60);
    }
    switch (c) {
    case 'A': return KEY_UP;
    case 'B': return KEY_DOWN;
    case 'C': return KEY_RIGHT;
    case 'D': return KEY_LEFT;
    case 'H': return KEY_HOME;
    case 'F': return KEY_END;
    case '~':
        switch (parameter) {
        case 1: case 7: return KEY_HOME;
        case 4: case 8: return KEY_END;
        case 3: return KEY_DEL;
        case 5: return KEY_PGUP;
        case 6: return KEY_PGDN;
        case 11: return KEY_HELP;
        case 200: return read_paste();
        }
    }
    return KEY_REDRAW;
}
static void dialog(const char *title, const char *hint) {
    measure();
    style(223, 52, false);
    printf("\033[2J");
    fill_row(1, 22);
    style(229, 22, true);
    draw_string(3, 1, width - 4, title);
    fill_row(height, 94);
    style(229, 94, false);
    draw_string(2, height, width - 2, hint);
}
static size_t charstart(const char *s, size_t at) {
    while (at > 0 && ((unsigned char)s[at] & 0xc0) == 0x80)
        at--;
    return at;
}
/* Find one visual row without copying it into a fixed-size display buffer. */
static const char *input_row_end(const char *s, int cols, bool secret, int *cells) {
    int used = 0;
    for (; *s && (secret || *s != '\n');) {
        size_t bytes = 1;
        int glyph = secret ? 1 : next_glyph(s, &bytes);
        if (glyph < 0)
            glyph = 1;
        if (used && used + glyph > cols)
            break;
        used += glyph;
        s += bytes;
    }
    *cells = used;
    return s;
}
static const char *next_input_row(const char *end, bool secret) {
    return !secret && *end == '\n' ? end + 1 : end;
}
static void draw_input(char *text, size_t at, int cols, bool secret) {
    const char *first = text, *row = text;
    char *cursor = text + at;
    int cursor_y = 5, cursor_x, cells;
    for (;;) {
        const char *end = input_row_end(row, cols, secret, &cells);
        if (cursor < end || (cursor == end && (!*end || (!secret && *end == '\n'))))
            break;
        row = next_input_row(end, secret);
        if (cursor_y < height - 3)
            cursor_y++;
        else
            first = next_input_row(input_row_end(first, cols, secret, &cells), secret);
    }
    char old = *cursor;
    *cursor = 0;
    input_row_end(row, cols, secret, &cursor_x);
    *cursor = old;
    for (int y = 5; y < height - 1; y++) {
        const char *end = input_row_end(first, cols, secret, &cells);
        if (secret) {
            move_to(3, y);
            for (int i = 0; i < cells; i++)
                putchar('*');
        } else {
            draw_until(3, y, cols, first, end);
        }
        if (!*end)
            break;
        first = next_input_row(end, secret);
    }
    move_to(3 + cursor_x, cursor_y);
}
bool ask_labeled(const char *title, const char *prompt, char **value, size_t fixed_size, bool secret, const char *action) {
    char *v = *value;
    size_t size = fixed_size ? fixed_size : strlen(v) + 1;
    char hint[128];
    snprintf(hint, sizeof hint, "%s (Enter)     Cancel (Esc)     Ctrl-U  Clear     Ctrl-J  New line", action);
    int action_end = 2 + (int)strlen(action) + 7;
    size_t used = strlen(v), at = used;
    bool ok = false;
    for (;;) {
        dialog(title, hint);
        style(223, 52, false);
        draw_string(3, 3, width - 4, prompt);
        draw_input(v, at, width > 6 ? width - 5 : 1, secret);
        printf("\033[?25h");
        fflush(stdout);
        int c = key_read(-1);
        if (c == KEY_CLICK && mouse_y == height) {
            if (mouse_x >= 2 && mouse_x <= action_end)
                c = '\r';
            if (mouse_x >= action_end + 6 && mouse_x <= action_end + 17)
                c = 27;
        }
        if (c == KEY_STOP || c == 27)
            break;
        if (c == '\r') {
            ok = true;
            break;
        }
        if (c == KEY_PASTE || (c >= 32 && c <= 255 && c != 127) || c == '\n') {
            if (c == KEY_PASTE && !pasted) {
                show_text(title, "Out of memory while pasting.");
                continue;
            }
            char typed = (char)c;
            const char *input = c == KEY_PASTE ? pasted : &typed;
            size_t bytes = c == KEY_PASTE ? strlen(pasted) : 1;
            if (!fixed_size) {
                if (bytes > SIZE_MAX - used - 1 || !reserve_text(value, &size, used + bytes + 1)) {
                    show_text(title, "Out of memory while editing.");
                    continue;
                }
                v = *value;
            } else if (bytes > size - used - 1) {
                bytes = size - used - 1;
                while (bytes && ((unsigned char)input[bytes] & 0xc0) == 0x80)
                    bytes--;
            }
            memmove(v + at + bytes, v + at, used - at + 1);
            memcpy(v + at, input, bytes);
            at += bytes;
            used += bytes;
            if (c == KEY_PASTE) {
                memset(pasted, 0, strlen(pasted));
                free(pasted);
                pasted = NULL;
            }
            continue;
        }
        if (c == 21) {
            used = at = 0;
            v[0] = 0;
        } else if (c == KEY_HOME)
            at = 0;
        else if (c == KEY_END)
            at = used;
        else if (c == KEY_LEFT && at)
            at = charstart(v, at - 1);
        else if (c == KEY_RIGHT && at < used) {
            at++;
            while (at < used && ((unsigned char)v[at] & 0xc0) == 0x80)
                at++;
        } else if ((c == 127 || c == 8) && at) {
            size_t prev = charstart(v, at - 1);
            memmove(v + prev, v + at, used - at + 1);
            used -= at - prev;
            at = prev;
        } else if (c == KEY_DEL && at < used) {
            size_t end = at + 1;
            while (end < used && ((unsigned char)v[end] & 0xc0) == 0x80)
                end++;
            memmove(v + at, v + end, used - end + 1);
            used -= end - at;
        }
    }
    printf("\033[?25l");
    return ok;
}
bool ask(const char *title, const char *prompt, char *v, size_t size, bool secret) {
    return ask_labeled(title, prompt, &v, size, secret, "Save");
}
int choose(const char *title, const char *const *opts, int count, int index) {
    for (;;) {
        dialog(title, "‹ Back (Esc)     Up / Down  Select     Enter  Choose");
        int n = height > 5 ? height - 4 : 1, first = index >= n ? index - n + 1 : 0;
        for (int i = first; i < count && i < first + n; i++) {
            fill_row(i - first + 3, i == index ? 22 : 52);
            style(229, i == index ? 22 : 52, i == index);
            draw_string(3, i - first + 3, width - 4, opts[i]);
        }
        fflush(stdout);
        int c = key_read(-1);
        if (c == KEY_CLICK && mouse_y == height && mouse_x <= 15)
            return -1;
        if (c == KEY_CLICK && mouse_y >= 3 && mouse_y < 3 + n && first + mouse_y - 3 < count)
            return first + mouse_y - 3;
        if (c == KEY_WHEEL_UP)
            c = KEY_UP;
        if (c == KEY_WHEEL_DOWN)
            c = KEY_DOWN;
        if (c == KEY_STOP || c == 27 || c == 'q')
            return -1;
        if (c == '\r' || c == '\n')
            return index;
        if ((c == KEY_UP || c == 'k') && index > 0)
            index--;
        if ((c == KEY_DOWN || c == 'j') && index < count - 1)
            index++;
        if (c == KEY_HOME || c == KEY_PGUP)
            index = c == KEY_HOME || index < n ? 0 : index - n;
        if (c == KEY_END || c == KEY_PGDN)
            index = c == KEY_END || index + n >= count ? count - 1 : index + n;
    }
}
bool confirm(const char *title, const char *body) {
    dialog(title, "Confirm (Y)     Cancel (Esc)");
    style(223, 52, false);
    draw_string(3, 3, width - 4, body);
    fflush(stdout);
    for (;;) {
        int c = key_read(-1);
        if (c == KEY_REDRAW)
            continue;
        if (c == KEY_CLICK)
            return mouse_y == height && mouse_x >= 2 && mouse_x <= 13;
        return c == 'y' || c == 'Y';
    }
}
static int page_text(const char *title, const char *s, bool book) {
    int step = 0;
    const char **rows = NULL;
    size_t pos = 0, count = 0, capacity = 0;
    int last_width = 0;
    for (;;) {
        dialog(title, book ? "Esc  Contents    Space  Page    Left / Right  Chapter    Up / Down  Scroll"
                           : "‹ Back (Esc)     Up / Down  Scroll     Home / End");
        int cols = width > 6 ? width - 6 : 1;
        if (book && cols > 78) cols = 78;
        if (cols != last_width) {
            const char *anchor = pos < count ? rows[pos] : s;
            last_width = cols;
            const char *row = s;
            count = 0;
            for (;;) {
                if (count == capacity) {
                    capacity = capacity ? capacity * 2 : 16;
                    const char **larger = realloc(rows, capacity * sizeof(*rows));
                    if (!larger) {
                        free(rows);
                        return 0;
                    }
                    rows = larger;
                }
                if (row <= anchor) pos = count;
                rows[count++] = row;
                int cells;
                const char *end = input_row_end(row, cols, false, &cells);
                if (!*end)
                    break;
                /* Keep prose together while preserving long words and URLs. */
                if (book && *end != '\n' && *end != ' ' && end[-1] != ' ') {
                    const char *space = end;
                    while (space > row && space[-1] != ' ') space--;
                    if (space > row) end = space;
                }
                row = next_input_row(end, false);
            }
        }
        size_t page = height > 4 ? (size_t)(height - 4) : 1;
        size_t last = count > page ? count - page : 0;
        if (pos > last)
            pos = last;
        for (size_t i = pos; i < count && i - pos < page; i++) {
            const char *end = i + 1 < count ? rows[i + 1] : NULL;
            if (end && end[-1] == '\n')
                end--;
            style(223, 52, false);
            draw_until(book ? 1 + (width - cols) / 2 : 3, 3 + (int)(i - pos), cols, rows[i], end);
        }
        if (book && count > page && width > 25) {
            char progress[48];
            snprintf(progress, sizeof progress, "%zu / %zu", pos + page, count);
            style(229, 52, false);
            draw_string(width - (int)strlen(progress) - 2, height - 1, width, progress);
        }
        fflush(stdout);
        int c = key_read(-1);
        if ((c == KEY_CLICK && mouse_y == height && mouse_x <= 15) || c == KEY_STOP || c == 27 || c == 'q' ||
            c == '\n' || c == '\r')
            break;
        if (book && (c == KEY_LEFT || c == KEY_RIGHT || (c == ' ' && pos == last))) {
            step = c == KEY_LEFT ? -1 : 1;
            break;
        }
        if (book && c == ' ') c = KEY_PGDN;
        if (c == KEY_WHEEL_UP)
            c = KEY_UP;
        if (c == KEY_WHEEL_DOWN)
            c = KEY_DOWN;
        if ((c == KEY_UP || c == 'k') && pos > 0)
            pos--;
        if ((c == KEY_DOWN || c == 'j') && pos < last)
            pos++;
        if (c == KEY_PGDN)
            pos += page;
        if (c == KEY_PGUP)
            pos = pos > page ? pos - page : 0;
        if (c == KEY_HOME)
            pos = 0;
        if (c == KEY_END)
            pos = last;
    }
    free(rows);
    return step;
}
int read_chapter(const char *title, const char *s) { return page_text(title, s, true); }
void show_text(const char *title, const char *s) { page_text(title, s, false); }
