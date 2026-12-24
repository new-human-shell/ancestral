#define _XOPEN_SOURCE 700
#include "ancestral.h"
#include <ctype.h>
#include <errno.h>
#include <locale.h>
#include <poll.h>
#include <signal.h>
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
static volatile sig_atomic_t resized, stop;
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
bool term_open(void) {
    if (!isatty(0) || !isatty(1) || tcgetattr(0, &initial))
        return false;
    struct termios mode = initial;
    mode.c_lflag &= ~(ICANON | ECHO | IEXTEN);
    mode.c_iflag &= ~(IXON | ICRNL);
    mode.c_cc[VMIN] = 1;
    mode.c_cc[VTIME] = 0;
    if (tcsetattr(0, TCSANOW, &mode))
        return false;
    active = true;
    setlocale(LC_CTYPE, "");
    utf8 = MB_CUR_MAX > 1;
    const char *term = getenv("TERM");
    limited = (!term || !strcmp(term, "linux") || !strcmp(term, "vt100") || !strcmp(term, "dumb"));
    struct sigaction sa = {0};
    sa.sa_handler = resize_handler;
    sigaction(SIGWINCH, &sa, NULL);
    sa.sa_handler = stop_handler;
    sigaction(SIGINT, &sa, NULL);
    sigaction(SIGTERM, &sa, NULL);
    sigaction(SIGHUP, &sa, NULL);
    printf("\033[?1049h\033[?25l\033[?7l\033[2J");
    if (!limited)
        fputs("\033[?1000h\033[?1006h\033[?2004h", stdout);
    fflush(stdout);
    measure();
    return true;
}
void term_close(void) {
    if (!active)
        return;
    tcsetattr(0, TCSANOW, &initial);
    if (!limited)
        fputs("\033[?2004l\033[?1006l\033[?1000l", stdout);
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
void draw_string(int x, int y, int limit, const char *s) {
    if (!s || y < 1 || y > height || x < 1 || x > width || limit <= 0)
        return;
    if (limit > width - x + 1)
        limit = width - x + 1;
    move_to(x, y);
    while (*s && limit > 0) {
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
static int getbyte(int timeout) {
    struct pollfd p = {.fd = 0, .events = POLLIN};
    int n = poll(&p, 1, timeout);
    if (stop)
        return KEY_STOP;
    if (resized)
        return KEY_REDRAW;
    if (n <= 0)
        return -1;
    unsigned char c;
    return read(0, &c, 1) == 1 ? c : KEY_STOP;
}
/* Paste is one edit, including pasted newlines. Menu shortcuts stay inactive. */
static char pasted[65536];
static int read_paste(void) {
    const char end[] = "\033[201~";
    size_t match = 0, written = 0;
    bool cr = false;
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
            if ((b == '\r' || !cr) && written + 1 < sizeof(pasted))
                pasted[written++] = '\n';
            cr = b == '\r';
        } else {
            cr = false;
            if (b == '\t')
                b = ' ';
            if (b >= 32 && b != 127 && written + 1 < sizeof(pasted))
                pasted[written++] = (char)b;
        }
    }
    pasted[written] = 0;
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
    c = getbyte(80);
    if (c == '<') {
        char codes[50];
        int len = 0, button, x, y;
        while (len < (int)sizeof(codes) - 1) {
            int b = getbyte(60);
            if (b == 'M' || b == 'm') {
                codes[len] = 0;
                if (sscanf(codes, "%d;%d;%d", &button, &x, &y) != 3 || b == 'm')
                    return KEY_REDRAW;
                mouse_x = x;
                mouse_y = y;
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
    switch (c) {
    case 'A':
        return KEY_UP;
    case 'B':
        return KEY_DOWN;
    case 'C':
        return KEY_RIGHT;
    case 'D':
        return KEY_LEFT;
    case 'H':
        return KEY_HOME;
    case 'F':
        return KEY_END;
    }
    if (c >= '0' && c <= '9') {
        int suffix = getbyte(60);
        if (c == '2' && suffix == '0' && getbyte(60) == '0' && getbyte(60) == '~')
            return read_paste();
        if (suffix == '~') {
            if (c == '3')
                return KEY_DEL;
            if (c == '5')
                return KEY_PGUP;
            if (c == '6')
                return KEY_PGDN;
        }
    }
    return 27;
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
static int charstart(const char *s, int at) {
    while (at > 0 && ((unsigned char)s[at] & 0xc0) == 0x80)
        at--;
    return at;
}
bool ask_labeled(const char *title, const char *prompt, char *v, size_t size, bool secret, const char *action) {
    char hint[128];
    snprintf(hint, sizeof hint, "%s (Enter)     Cancel (Esc)     Ctrl-U  Clear     Ctrl-J  New line", action);
    int action_end = 2 + (int)strlen(action) + 7;
    size_t used = strlen(v), at = used;
    bool ok = false;
    for (;;) {
        dialog(title, hint);
        style(223, 52, false);
        draw_string(3, 3, width - 4, prompt);
        char lines[512][512];
        int cols = width > 6 ? width - 5 : 1, start = 0;
        char *mask = NULL;
        const char *visible = v;
        if (secret) {
            mask = malloc(used + 1);
            if (!mask)
                break;
            memset(mask, '*', used);
            mask[used] = 0;
            visible = mask;
        }
        int count = wrap_text(visible, cols, lines, 512);
        char old = v[at];
        v[at] = 0;
        char coord[512][512];
        int line = wrap_text(secret ? "" : v, cols, coord, 512) - 1;
        int charcol = 0;
        if (secret) {
            line = (int)at / cols;
            charcol = (int)at % cols;
        } else
            for (const char *s = coord[line]; *s;) {
                size_t n;
                int w = next_glyph(s, &n);
                charcol += w < 0 ? 1 : w;
                s += n;
            }
        v[at] = old;
        if (line > height - 8)
            start = line - height + 8;
        for (int i = start; i < count && i - start + 5 < height - 1; i++)
            draw_string(3, i - start + 5, cols, lines[i]);
        move_to(3 + charcol, 5 + line - start);
        printf("\033[?25h");
        fflush(stdout);
        free(mask);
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
        if (c == KEY_PASTE) {
            size_t bytes = strlen(pasted), space = size - used - 1;
            if (bytes > space) {
                bytes = space;
                while (bytes && ((unsigned char)pasted[bytes] & 0xc0) == 0x80)
                    bytes--;
            }
            memmove(v + at + bytes, v + at, used - at + 1);
            memcpy(v + at, pasted, bytes);
            at += bytes;
            used += bytes;
            memset(pasted, 0, strlen(pasted));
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
            at = (size_t)charstart(v, (int)at - 1);
        else if (c == KEY_RIGHT && at < used) {
            at++;
            while (at < used && ((unsigned char)v[at] & 0xc0) == 0x80)
                at++;
        } else if ((c == 127 || c == 8) && at) {
            size_t prev = (size_t)charstart(v, (int)at - 1);
            memmove(v + prev, v + at, used - at + 1);
            used -= at - prev;
            at = prev;
        } else if (c == KEY_DEL && at < used) {
            size_t end = at + 1;
            while (end < used && ((unsigned char)v[end] & 0xc0) == 0x80)
                end++;
            memmove(v + at, v + end, used - end + 1);
            used -= end - at;
        } else if (((c >= 32 && c <= 255) || c == '\n') && used + 1 < size) {
            memmove(v + at + 1, v + at, used - at + 1);
            v[at++] = (char)c;
            used++;
        }
    }
    printf("\033[?25l");
    return ok;
}
bool ask(const char *title, const char *prompt, char *v, size_t size, bool secret) {
    return ask_labeled(title, prompt, v, size, secret, "Save");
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
void show_text(const char *title, const char *s) {
    int pos = 0;
    char(*lines)[512] = calloc(8192, sizeof(*lines));
    if (!lines)
        return;
    for (;;) {
        dialog(title, "‹ Back (Esc)     Up / Down  Scroll");
        int n = wrap_text(s, width - 6, lines, 8192);
        for (int i = 0; i < height - 4 && i + pos < n; i++) {
            style(223, 52, false);
            draw_string(3, 3 + i, width - 5, lines[pos + i]);
        }
        fflush(stdout);
        int c = key_read(-1);
        if ((c == KEY_CLICK && mouse_y == height && mouse_x <= 15) || c == KEY_STOP || c == 27 || c == 'q' ||
            c == '\n' || c == '\r')
            break;
        if (c == KEY_WHEEL_UP)
            c = KEY_UP;
        if (c == KEY_WHEEL_DOWN)
            c = KEY_DOWN;
        if ((c == KEY_UP || c == 'k') && pos > 0)
            pos--;
        if ((c == KEY_DOWN || c == 'j') && pos + height - 4 < n)
            pos++;
        if (c == KEY_PGDN && pos + height - 4 < n)
            pos += height - 4;
        if (c == KEY_PGUP)
            pos = pos > height - 4 ? pos - height + 4 : 0;
    }
    free(lines);
}
