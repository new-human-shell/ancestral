#define _POSIX_C_SOURCE 200809L
#include "farm.h"
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef enum { QUIET, DOOR, LEAVE, TALK, PHONE, SOIL, BOOKS } Focus;
typedef struct {
    Focus kind;
    int index, distance;
} Target;
static int clamp(int n, int low, int high) { return n < low ? low : n > high ? high : n; }
static int distance(Point a, Point b) { return abs(a.x - b.x) + abs(a.y - b.y); }
static unsigned clock_tick(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return (unsigned)(t.tv_sec * 8u + t.tv_nsec / 125000000);
}
static void nearby(Target *best, Focus kind, int index, Point from, Point to, int reach) {
    int d = distance(from, to);
    if (d <= reach && d < best->distance)
        *best = (Target){kind, index, d};
}
static Target target_at(const Village *v, int owner, Point p) {
    Target best = {QUIET, 0, INT_MAX};
    if (owner < 0) {
        int h = clamp((-p.x + HOUSE_SPACING / 2) / HOUSE_SPACING, 0, v->houses - 1);
        nearby(&best, DOOR, h, p, (Point){-h * HOUSE_SPACING, 10}, 10);
        nearby(&best, SOIL, 0, p, (Point){32, 15}, 12);
    } else {
        nearby(&best, LEAVE, 0, p, (Point){36, 39}, 7);
        if (owner == 0)
            nearby(&best, PHONE, 0, p, (Point){12, 19}, 8);
        for (int i = 1; i < v->count; i++)
            if (v->people[i].owner == owner)
                nearby(&best, TALK, i, p, v->people[i].feet, 10);
        nearby(&best, BOOKS, 0, p, (Point){(p.x / ROOM_WIDTH) * ROOM_WIDTH + 58, 21}, 8);
    }
    return best;
}
typedef struct {
    Point steps[1100];
    int at, count;
    Target action;
    Point destination;
    unsigned retries;
} WalkRoute;

/* Mouse clicks on a solid target stop at a reachable interaction point. */
static bool arrived(const WalkRoute *route, Point p) {
    return distance(route->destination,p) <= (route->action.kind==QUIET ? 0 : 5);
}
static void find_path(const Village *v, int owner, Point from, Point to, WalkRoute *path) {
    const int left=(from.x<to.x?from.x:to.x)-24, right=(from.x>to.x?from.x:to.x)+24;
    path->destination=to;
    const int top = owner < 0 ? -9 : 15, bottom = owner < 0 ? 42 : 39, w = right - left + 1;
    path->count = path->at = 0;
    to.y = clamp(to.y, top, bottom);
    if (w > 640 || (path->action.kind==QUIET && !farm_passable(v,owner,to,NULL)))
        return;
    const int size = w * (bottom - top + 1);
    int *prev = malloc(sizeof(int) * size), *queue = malloc(sizeof(int) * size);
    if (!prev || !queue) {
        free(prev);
        free(queue);
        return;
    }
    for (int i = 0; i < size; i++)
        prev[i] = -1;
    int start = (from.y - top) * w + from.x - left, dest = -1;
    queue[0] = start;
    prev[start] = start;
    int next = 0, end = 1;
    const Point dirs[] = {{1, 0}, {0, 1}, {-1, 0}, {0, -1}};
    while (next < end) {
        int current = queue[next++];
        Point p = {left + current % w, top + current / w};
        if (arrived(path,p)) { dest=current; break; }
        for (int i = 0; i < 4; i++) {
            Point n = {p.x + dirs[i].x, p.y + dirs[i].y};
            if (n.x < left || n.x > right || n.y < top || n.y > bottom || !farm_passable(v,owner,n,NULL))
                continue;
            int id = (n.y - top) * w + n.x - left;
            if (prev[id] < 0) {
                prev[id] = current;
                queue[end++] = id;
            }
        }
    }
    if (dest >= 0) {
        int route_count = 0;
        for (int id = dest; id != start; id = prev[id])
            queue[route_count++] = id;
        if (route_count <= LEN(path->steps))
            while (route_count > 0) {
                int id = queue[--route_count];
                path->steps[path->count++] = (Point){left + id % w, top + id / w};
            }
    }
    free(queue);
    free(prev);
}
static void click_route(const Village *v, int owner, Point from, Point clicked,
                        WalkRoute *route) {
    Point to = clicked;
    route->action = (Target){QUIET, 0, 0};
    route->retries=0;
    if (owner < 0) {
        int h = clamp((-clicked.x + HOUSE_SPACING / 2) / HOUSE_SPACING, 0, v->houses - 1),
            door = -h * HOUSE_SPACING;
        if (clicked.x >= 25 && clicked.x <= 39 && clicked.y >= -2 && clicked.y <= 14) {
            int bed = clamp((clicked.x - 25) / 5, 0, 2) + clamp((clicked.y - 4) / 3, 0, 2) * 3;
            route->action = (Target){SOIL, clicked.y < 4 ? 9 : bed, 0};
            to = (Point){32, 16};
        } else if (abs(clicked.x - door) <= 18 && clicked.y >= -22 && clicked.y <= 10) {
            route->action = (Target){DOOR, h, 0};
            to = (Point){door, 12};
        }
    } else {
        if (clicked.x >= 0 && clicked.x / ROOM_WIDTH < farm_rooms(v, owner) &&
            clicked.x % ROOM_WIDTH >= 52 && clicked.x % ROOM_WIDTH <= 68 && clicked.y >= 5 && clicked.y <= 12) {
            route->action = (Target){BOOKS, 0, 0};
            to = (Point){clicked.x / ROOM_WIDTH * ROOM_WIDTH + 58, 21};
        } else if (owner == 0 && clicked.x >= 7 && clicked.x <= 18 && clicked.y >= 8 && clicked.y <= 18) {
            route->action = (Target){PHONE, 0, 0};
            to = (Point){12, 20};
        } else if (abs(clicked.x - 36) < 8 && clicked.y >= 37 && clicked.y <= 41) {
            route->action = (Target){LEAVE, 0, 0};
            to = (Point){36, 37};
        } else
            for (int i = 1; i < v->count; i++)
                if (v->people[i].owner == owner) {
                    Point q = v->people[i].feet;
                    if (abs(q.x-clicked.x)<=6 && clicked.y>=q.y-WALK_H+1 && clicked.y<=q.y+1) {
                        route->action = (Target){TALK, i, 0};
                        to = q;
                        break;
                    }
                }
    }
    find_path(v, owner, from, to, route);
}
static void landline(const Village *v) {
    Menu m = {0};
    int cur = 0;
    for (int i = 1; i < v->count; i++)
        if (v->people[i].owner != 0 && v->people[i].look.pet<0) {
            char *where = house_name(v, v->people[i].owner);
            entry(&m, "%s   ·   %s", name_of(v->people[i].person), where ? where : "");
            free(where);
        }
    if (!m.size) {
        show_text("House phone", "Everyone in your family lives here. Add a relative or change their "
                                 "residence under Homes & residents.");
        return;
    }
    int n = select_row(&m, "House phone", "Choose someone who lives away to open their conversation.",
                       &cur, NULL);
    if (n < 0)
        return;
    for (int i = 1; i < v->count; i++)
        if (v->people[i].owner != 0 && v->people[i].look.pet<0 && n-- == 0) {
            thread_for(v->people[i].person);
            break;
        }
}
void farm_speech(Json *person, const char *source, const char *body) {
    bool generated = body == NULL;
    if (generated)
        body = farm_voice_line(person);
    char(*lines)[512] = calloc(4096, sizeof *lines);
    if (!lines)
        return;
    uint16_t sprite[FARM_SPRITE_W * FARM_SPRITE_H];
    portrait_sprite(person, sprite, FARM_SPRITE_W, FARM_SPRITE_H);
    unsigned char colors[FARM_SPRITE_W * FARM_SPRITE_H];
    for (int i = 0; i < LEN(colors); i++)
        colors[i] = sprite[i] == CLEAR_PIXEL ? 65 : (unsigned char)sprite[i];
    int offset = 0;
    for (;;) {
        measure();
        int size = clamp(height / 2, 8, 16), top = height - size, left = width >= 48 ? 16 : 3,
            space = size - 4;
        for (int row = top; row <= height; row++)
            fill_row(row, row == top ? 94 : row == height ? 58 : 230);
        if (left == 16)
            draw_image(3, top + 1, FARM_SPRITE_W, FARM_SPRITE_H, colors, false);
        style(52, 230, true);
        draw_string(left, top + 1, width - left - 1, name_of(person));
        style(94, 230, false);
        draw_string(left, top + 2, width - left - 1, source);
        int n = wrap_text(body, width - left - 2, lines, 4096);
        offset = clamp(offset, 0, n > space ? n - space : 0);
        style(52, 230, false);
        for (int i = 0; i < space && i + offset < n; i++)
            draw_string(left, top + 4 + i, width - left - 2, lines[offset + i]);
        style(229, 58, false);
        if (generated) {
            draw_string(2, height, width - 2, "V  Teach their voice");
            draw_string(24, height, width - 24, n > space ? "↑ ↓  Scroll    Enter  Continue" : "Enter  Continue");
        } else {
            draw_string(3, height, width - 4,
                        n > space ? "↑ ↓  Scroll     Enter  Continue" : "Enter  Continue");
        }
        fflush(stdout);
        int k = key_read(-1);
        if (generated && (k == 'v' || k == 'V' || (k == KEY_CLICK && mouse_y == height && mouse_x <= 21))) {
            if (teach_voice(person)) {
                body = farm_voice_line(person);
                offset = 0;
            }
            continue;
        }
        if (k == KEY_UP || k == KEY_WHEEL_UP)
            offset--;
        else if (k == KEY_DOWN || k == KEY_WHEEL_DOWN)
            offset++;
        else if (k == KEY_PGDN)
            offset += space;
        else if (k == KEY_PGUP)
            offset -= space;
        else if (k == 27 || k == 'q' || k == ' ' || k == '\r' || k == '\n' || k == KEY_STOP ||
                 k == KEY_CLICK)
            break;
    }
    free(lines);
}
static void controls(void) {
    show_text("Farm controls",
        "Arrows / WASD    Walk. Keypad 7 9 1 3 moves diagonally.\n"
        "Space / Enter    Interact. Click a destination to walk there.\n"
        "G                Walk to the kitchen garden outside.\n"
        "I                See your harvest and water supply.\n"
        "B                Read the books on the shelf indoors.\n"
        "T                Switch between P.A. and the old calendar.\n"
        "+ / - / wheel    Zoom in or out. 0 restores automatic sizing.\n"
        "M                Settings, family, messages and shared world.\n"
        "Esc              Cancel a walk or leave a house.\n"
        "Ctrl-L           Repaint the console. Q closes Ancestral.\n\n"
        "Walk west for neighboring houses. Your phone is by the left window. "
        "Choose a garden bed, plant a seed, then water it once. "
        "Return to a ripe crop to harvest. Refill your can at the barrel.");
}

/* Same August 21 epoch as farm-family-history.js, using local civil time. */
static void farm_clock(char *out, size_t len, bool old, int zoom, time_t now) {
    struct tm tm;
    if (!localtime_r(&now, &tm)) { *out = 0; return; }
    int year = tm.tm_year + 1900;
    int pa = year - 2017 - (tm.tm_mon < 7 || (tm.tm_mon == 7 && tm.tm_mday < 21));
    char label[30];
    if (old) snprintf(label, sizeof label, "%d", year);
    else snprintf(label, sizeof label, "0x%02X %s", (unsigned)abs(pa), pa < 0 ? "B.A." : "P.A.");
    snprintf(out, len, "%02d:%02d  %s   %dx", tm.tm_hour, tm.tm_min, label, zoom);
}

/* Use the same boundaries for the shortcut labels and click targets. */
static int shortcuts(bool render, int owner) {
    static const struct { int x; const char *label; int key; } keys[] = {
        {3, "WASD  Walk", '?'}, {16, "Space  Interact", ' '}, {34, "G  Garden", 'g'},
        {46, "I  Pack", 'i'}, {56, "+", '+'}, {57, "/-", '-'}, {60, "Zoom", '0'}, {68, "?  Help", '?'}
    };
    for (int i = 0; i < LEN(keys); i++) {
        bool indoor = owner >= 0 && keys[i].key == 'g';
        const char *text = indoor ? "B  Books" : keys[i].label;
        if (render) draw_string(keys[i].x, height, width, text);
        else if (mouse_x >= keys[i].x && mouse_x < keys[i].x + (int)strlen(text))
            return indoor ? 'b' : keys[i].key;
    }
    return 0;
}

static void hud(const Village *v, int owner, Target target, bool old, int zoom, time_t now) {
    char *name = owner >= 0 ? house_name(v, owner) : NULL;
    char title[400];
    snprintf(title, sizeof title, "ANCESTRAL  /  %s", name ? name : "Farm lane");
    free(name);
    fill_row(1, 22);
    style(229, 22, true);
    draw_string(2, 1, width - (width >= 70 ? 40 : 17), title);
    if (width >= 70) {
        char details[96];
        farm_clock(details, sizeof details, old, zoom, now);
        draw_string(width - 38, 1, 23, details);
    }
    style(229, 94, true);
    draw_string(width - 14, 1, 14, "  Settings M  ");
    char hint[460] = "";
    if (target.kind == DOOR) {
        char *label = house_name(v, v->street[target.index]);
        snprintf(hint, sizeof hint, "Enter %s", label ? label : "house");
        free(label);
    } else if (target.kind == LEAVE)
        snprintf(hint, sizeof hint, "Step outside");
    else if (target.kind == PHONE)
        snprintf(hint, sizeof hint, "Use house phone");
    else if (target.kind == SOIL)
        snprintf(hint, sizeof hint, "Tend the kitchen garden");
    else if (target.kind == BOOKS)
        snprintf(hint, sizeof hint, "Read a book");
    else if (target.kind == TALK)
        snprintf(hint,sizeof hint,v->people[target.index].look.pet<0?"Talk to %s":"Pet %s",name_of(v->people[target.index].person));
    else if (owner >= 0)
        snprintf(hint, sizeof hint, "%s",
                 !owner ? "Walk up to a person, the house phone or the door."
                        : "Walk up to a person or the door.");
    else if (v->houses > 1)
        snprintf(hint, sizeof hint, "Family houses along the lane   ← West");
    else
        snprintf(hint, sizeof hint, "Your farmhouse is beside the lane.");
    fill_row(height - 1, 230);
    style(52, 230, true);
    draw_string(3, height - 1, width - 4, hint);
    fill_row(height, 58);
    style(229, 58, false);
    shortcuts(true, owner);
}
void farm_walk(void) {
    Village v;
    village_open(&v);
    int owner=-1, street=0;
    Facing facing=SOUTH;
    unsigned stride=0,last_moved=0;
    bool walking=false;
    Point p = {0, 16};
    int lastw = 0, lasth = 0, lastzoom = 0, requested = 0, lastowner = -2;
    unsigned lasttick = UINT_MAX;
    bool redraw = true, invalidate = true, old = false;
    FarmCanvas c = {.col = 1, .row = 2};
    WalkRoute route = {0};
    time_t minute = -1;
    Target lasttarget = {QUIET, 0, 0};
    for (;;) {
        measure();
        /* One art pixel is half a cell high. Preserve enough room to walk. */
        if (width < 32 || height < 13 || width > 4096 || height > 2048) {
            fill_row(1, 22);
            draw_string(1, 1, width, "Resize terminal (32x13 minimum)");
            fflush(stdout);
            int k = key_read(250);
            if (k == KEY_STOP || k == 'q' || k == 'Q') break;
            invalidate = true;
            continue;
        }
        int pixels = (height - 3) * 2;
        int maximum = clamp(width / 40, 1, clamp(pixels / 24, 1, 8));
        int automatic = clamp(width / (owner < 0 ? 88 : 72), 1, clamp(pixels / (owner < 0 ? 54 : 41), 1, 8));
        int zoom = requested ? clamp(requested, 1, maximum) : automatic;
        int w = (width + zoom - 1) / zoom, h = (pixels + zoom - 1) / zoom;
        unsigned tick = clock_tick();
        bool resize = width != lastw || height != lasth || zoom != lastzoom;
        if (tick!=lasttick) move_residents(&v,owner,p,
            route.count && route.action.kind==TALK ? route.action.index : -1);
        if (walking && tick-last_moved>=2) { walking=false;redraw=true; }
        Target target = target_at(&v,owner,p);
        if (redraw || invalidate || resize || tick != lasttick) {
            time_t now = time(NULL);
            if (resize) {
                unsigned char *next = realloc(c.ink,(size_t)w*h*3);
                if (!next) break;
                c.ink = next;
                c.depth = (signed char *)(next + w*h);
                c.w = w;
                c.h = h;
                lastw = width;
                lasth = height;
                lastzoom = zoom;
                printf("\033[2J");
                invalidate = true;
            }
            /* A little room to move keeps the camera still through short
               steps and lets the console repaint just a few cells. */
            if (resize || owner != lastowner) c.x = p.x - w/2;
            c.x = clamp(c.x, p.x - w*2/3, p.x - w/3);
            c.y = p.y - h * 3 / 4;
            if (owner < 0) {
                c.y = clamp(h > 76 ? 8 - h/2 : -30, p.y - h + 3, p.y - h / 3);
                landscape(&c, &v, tick / 4);
                garden_art(&c, now);
            } else {
                int rooms = farm_rooms(&v,owner), span = rooms * ROOM_WIDTH;
                c.x = span < w ? -(w - span) / 2 : clamp(c.x, 0, span - w);
                c.y = h >= 41 ? -(h - 41) / 2 : clamp(c.y, 0, 41 - h);
                room_art(&c,rooms,owner==0,tick/4);
                for (int i=1;i<v.count;i++) {
                    Resident *r=&v.people[i];
                    if (r->owner==owner) paint_character(&c,r->feet,&r->look,r->facing,
                                                        r->walking ? (r->look.pet>=0?1+r->stride/2%4:walk_frame(r->stride)) : 0);
                }
            }
            paint_character(&c,p,&v.people[0].look,facing,walking?walk_frame(stride):0);
            unsigned char *last = c.ink + 2*w*h;
            draw_scene(c.ink, invalidate ? NULL : last, w, h, zoom);
            memcpy(last, c.ink, (size_t)w*h);
            if (invalidate || owner != lastowner || target.kind != lasttarget.kind ||
                target.index != lasttarget.index || now / 60 != minute)
                hud(&v, owner, target, old, zoom, now);
            fflush(stdout);
            lasttick = tick;
            lastowner = owner;
            lasttarget = target;
            minute = now / 60;
            redraw = invalidate = false;
        }
        /* Idle outdoor scenery only changes twice a second. A key or a
           signal wakes poll immediately, even on a completely still farm. */
        int k = key_read(route.count ? 45 : walking || owner >= 0 ? 125 : 500);
        if (k < 0 && route.count) {
            int moved=0;
            while (moved<3 && route.at<route.count) {
                if (!farm_move_player(&v,owner,&p,&facing,&stride,route.steps[route.at])) break;
                route.at++;
                moved++;
            }
            walking=moved>0;
            if (walking) last_moved=tick;
            redraw=true;
            if (route.at<route.count) {
                if (moved<3) {
                    if (route.retries++<2) find_path(&v,owner,p,route.destination,&route);
                    else route.count=0;
                }
                continue;
            }
            route.count=0;
            if (route.action.kind!=QUIET && arrived(&route,p)) {
                k=' ';
                target=route.action;
            }
        }
        if (k < 0)
            continue;
        /* The release following a click must not cancel its walk. */
        if (k == KEY_RELEASE || k == KEY_DRAG || k == KEY_PASTE)
            continue;
        if (k == KEY_STOP || k == 'q' || k == 'Q') break;
        if (k == KEY_REDRAW || k == 12) {
            invalidate = true;
            continue;
        }
        if (k == KEY_CLICK && mouse_y == height)
            k = shortcuts(false, owner);
        if (k == '+' || k == '=' || k == KEY_WHEEL_UP || k == '-' || k == KEY_WHEEL_DOWN || k == '0') {
            int delta = k == '-' || k == KEY_WHEEL_DOWN ? -1 : 1;
            requested = k == '0' ? 0 : clamp(zoom + delta, 1, maximum);
            continue;
        }
        if (k == 27 && route.count) {
            route.count = 0;
            continue;
        }
        route.count = 0;
        redraw = true;
        if (k == KEY_CLICK) {
            if (mouse_y == 1 && mouse_x >= width - 14)
                k = 'm';
            else if (mouse_y == 1 && width >= 70 && mouse_x >= width - 38)
                k = 't';
            else if (mouse_y == height - 1)
                k = ' ';
            else if (mouse_y >= 2 && mouse_y < height - 1 && mouse_x <= width) {
                Point clicked = {c.x + (mouse_x - 1) / zoom, c.y + (mouse_y - 2) * 2 / zoom};
                click_route(&v,owner,p,clicked,&route);
                if (route.count)
                    continue;
                if (route.action.kind!=QUIET && arrived(&route,p)) {
                    k=' ';target=route.action;
                }
                else continue;
            }
        }
        if (k == 'G' || k == 'g') {
            if (owner >= 0) {
                invalidate = true;
                show_text("Kitchen garden", "Step outside to tend the beds by your house.");
                continue;
            }
            if (target.kind == SOIL) k = ' ';
            else {
                click_route(&v, owner, p, (Point){27, 5}, &route);
                if (!route.count) {
                    invalidate = true;
                    show_text("Kitchen garden", "Follow the lane east to your own house first.");
                }
                continue;
            }
        }
        if (k == 't' || k == 'T') {
            old = !old;
            minute = -1;
            continue;
        }
        if (k == '?' || k == 'h' || k == KEY_HELP) {
            invalidate = true;
            controls();
            continue;
        }
        if (k == 'i' || k == 'I') {
            invalidate = true;
            backpack();
            continue;
        }
        if (k == 'm' || k == 'M' || (k == 27 && owner < 0)) {
            /* Settings can replace the family, so discard all borrowed JSON references first. */
            char *residentId = owner > 0 ? strdup(field(v.people[owner].person, "id")) : NULL;
            invalidate = true;
            village_close(&v);
            settings_view();
            village_open(&v);
            if (residentId) {
                owner = -1;
                for (int i = 1; i < v.houses; i++)
                    if (!strcmp(field(v.people[v.street[i]].person, "id"), residentId)) {
                        owner = v.street[i];
                        street = i;
                        break;
                    }
                free(residentId);
            }
            if (owner < 0) {
                p.x = clamp(p.x, -(v.houses - 1) * HOUSE_SPACING - 43, 45);
                street = 0;
            } else if (!farm_passable(&v,owner,p,NULL))
                p = (Point){36, 35};
            continue;
        }
        bool act = k == ' ' || k == '\r' || k == '\n' || k == 'e' || k == 'E' || k == 'y' || k == 'Y';
        if (act && target.kind == SOIL) {
            invalidate = true;
            garden(target.index);
            continue;
        }
        if (owner >= 0 && (k == 'b' || k == 'B' || (act && target.kind == BOOKS))) {
            invalidate = true;
            bookshelf();
            continue;
        }
        if (owner >= 0 && (k == 27 || (act && target.kind == LEAVE))) {
            walking=false;stride=0;facing=SOUTH;
            p = (Point){-street * HOUSE_SPACING, 16};
            owner = -1;
            continue;
        }
        if (act && target.kind == DOOR) {
            street = target.index;
            owner = v.street[street];
            walking=false;stride=0;facing=NORTH;
            p = (Point){36, 34};
            continue;
        }
        if (act && target.kind == PHONE) {
            invalidate = true;
            landline(&v);
            continue;
        }
        if (act && target.kind == TALK) {
            invalidate = true;
            Resident *r=&v.people[target.index];
            if (r->look.pet>=0) {
                static const char *const greetings[3][4]={
                    {"A tail thumps against the floor. Your hand gets a quick lick.",
                     "A well-loved toy drops at your feet.", "Two front paws stretch out, ready to play.",
                     "A warm chin settles on your shoe."},
                    {"A soft purr starts up. A whiskered cheek presses into your palm.",
                     "A curled tail brushes your ankles.", "Two eyes blink slowly in the sun.",
                     "One paw stretches toward your fingertips."},
                    {"Both ears tip toward you. A little nose nudges your fingers.",
                     "Both hind feet stretch out in a comfortable flop.", "A little hop ends beside you.",
                     "Two front paws tuck under a very round chest."}};
                farm_speech(r->person,pet_breed_name(r->look.pet),greetings[r->look.pet/3][r->greetings++%4]);
            } else farm_talk(r->person);
            continue;
        }
        if (k >= 'A' && k <= 'Z') k += 'a' - 'A';
        int dx = (k == KEY_RIGHT || k == 'd') - (k == KEY_LEFT || k == 'a');
        int dy = (k == KEY_DOWN || k == 's') - (k == KEY_UP || k == 'w');
        if (k >= '1' && k <= '9') {
            dx = (k - '1') % 3 - 1;
            dy = 1 - (k - '1') / 3;
        }
        if (!dx && !dy)
            continue;
        walking=false;
        /* Two diagonal steps cover almost the same distance as three straight ones. */
        int steps = dx && dy ? 2 : 3;
        for (int i=0;i<steps;i++) {
            Point next = {p.x+dx,p.y+dy};
            if (!farm_move_player(&v,owner,&p,&facing,&stride,next)) break;
            walking=true;
            last_moved=tick;
        }
    }
    free(c.ink);
    village_close(&v);
}
