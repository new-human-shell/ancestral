#define _POSIX_C_SOURCE 200809L
#include "farm.h"
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    int x, y;
} Point;
typedef enum { QUIET, DOOR, LEAVE, TALK, PHONE } Focus;
typedef struct {
    Focus kind;
    int index, distance;
} Target;
static int clamp(int n, int low, int high) { return n < low ? low : n > high ? high : n; }
static int distance(Point a, Point b) { return abs(a.x - b.x) + abs(a.y - b.y); }
static unsigned clock_tick(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return (unsigned)(t.tv_sec * 4u + t.tv_nsec / 250000000);
}
static Point resident_pos(const Resident *p, unsigned beat) {
    const Point adults[] = {{22, 20}, {40, 19}, {52, 29}, {19, 33}};
    Point pos = p->child ? (Point){49 + (p->slot % 3) * 7, 17 + (p->slot % 2) * 4} : adults[p->slot % 4];
    pos.x += p->slot / 4 * ROOM_WIDTH;
    int motion = (int)((beat / 3 + (unsigned)(p->slot * 5)) % 12);
    pos.x += motion < 3 ? motion : motion < 6 ? 2 : motion < 9 ? 8 - motion : 0;
    return pos;
}
static void nearby(Target *best, Focus kind, int index, Point from, Point to, int reach) {
    int d = distance(from, to);
    if (d <= reach && d < best->distance)
        *best = (Target){kind, index, d};
}
static Target target_at(const Village *v, int owner, Point p, unsigned tick) {
    Target best = {QUIET, 0, INT_MAX};
    if (owner < 0) {
        int h = clamp((-p.x + HOUSE_SPACING / 2) / HOUSE_SPACING, 0, v->houses - 1);
        nearby(&best, DOOR, h, p, (Point){-h * HOUSE_SPACING, 10}, 10);
    } else {
        nearby(&best, LEAVE, 0, p, (Point){36, 39}, 7);
        if (owner == 0)
            nearby(&best, PHONE, 0, p, (Point){12, 19}, 8);
        for (int i = 1; i < v->count; i++)
            if (v->people[i].owner == owner)
                nearby(&best, TALK, i, p, resident_pos(&v->people[i], tick), 10);
    }
    return best;
}
static int rooms_for(const Village *v, int owner) {
    return (v->occupants[owner] + 3) / 4 > 0 ? (v->occupants[owner] + 3) / 4 : 1;
}
static bool passable(const Village *v, int owner, Point p) {
    if (owner >= 0) {
        if (p.x < 3 || p.x > rooms_for(v, owner) * ROOM_WIDTH - 4 || p.y < 15 || p.y > 39)
            return false;
        int x = p.x % ROOM_WIDTH;
        if ((x < 2 || x > 69) && (p.y < 23 || p.y > 29))
            return false;
        if (x >= 6 && x <= 18 && p.y < 19)
            return false;
        return true;
    }
    if (p.x < -(v->houses - 1) * HOUSE_SPACING - 46 || p.x > 55 || p.y < -9 || p.y > 42)
        return false;
    int h = clamp((-p.x + HOUSE_SPACING / 2) / HOUSE_SPACING, 0, v->houses - 1),
        x = p.x + h * HOUSE_SPACING;
    if (abs(x) <= 17 && p.y < 10)
        return false;
    if (x >= -43 && x <= -22 && p.y >= -3 && p.y <= 1)
        return false;
    if (x >= 23 && x <= 45 && p.y >= -6 && p.y <= -2)
        return false;
    if (x >= -36 && x <= -30 && p.y >= 8 && p.y <= 11)
        return false;
    if (x >= 49 && (p.y < 20 || p.y > 29))
        return false;
    return true;
}

typedef struct {
    Point steps[1100];
    int at, count;
    Target action;
} WalkRoute;
static void find_path(const Village *v, int owner, Point from, Point to, WalkRoute *path) {
    const int left = (from.x < to.x ? from.x : to.x) - 6, right = (from.x > to.x ? from.x : to.x) + 6;
    const int top = owner < 0 ? -9 : 15, bottom = owner < 0 ? 42 : 39, w = right - left + 1;
    path->count = path->at = 0;
    to.y = clamp(to.y, top, bottom);
    if (w > 640 || !passable(v, owner, to))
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
    int start = (from.y - top) * w + from.x - left, dest = (to.y - top) * w + to.x - left;
    queue[0] = start;
    prev[start] = start;
    int next = 0, end = 1;
    const Point dirs[] = {{1, 0}, {0, 1}, {-1, 0}, {0, -1}};
    while (next < end && prev[dest] < 0) {
        int current = queue[next++];
        Point p = {left + current % w, top + current / w};
        for (int i = 0; i < 4; i++) {
            Point n = {p.x + dirs[i].x, p.y + dirs[i].y};
            if (n.x < left || n.x > right || n.y < top || n.y > bottom || !passable(v, owner, n))
                continue;
            int id = (n.y - top) * w + n.x - left;
            if (prev[id] < 0) {
                prev[id] = current;
                queue[end++] = id;
            }
        }
    }
    if (prev[dest] >= 0) {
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
static void click_route(const Village *v, int owner, Point from, Point clicked, unsigned tick,
                        WalkRoute *route) {
    Point to = clicked;
    route->action = (Target){QUIET, 0, 0};
    if (owner < 0) {
        int h = clamp((-clicked.x + HOUSE_SPACING / 2) / HOUSE_SPACING, 0, v->houses - 1),
            door = -h * HOUSE_SPACING;
        if (abs(clicked.x - door) <= 18 && clicked.y >= -22 && clicked.y <= 10) {
            route->action = (Target){DOOR, h, 0};
            to = (Point){door, 12};
        }
    } else {
        if (owner == 0 && clicked.x >= 7 && clicked.x <= 18 && clicked.y >= 8 && clicked.y <= 18) {
            route->action = (Target){PHONE, 0, 0};
            to = (Point){12, 20};
        } else if (abs(clicked.x - 36) < 8 && clicked.y >= 37 && clicked.y <= 41) {
            route->action = (Target){LEAVE, 0, 0};
            to = (Point){36, 37};
        } else
            for (int i = 1; i < v->count; i++)
                if (v->people[i].owner == owner) {
                    Point q = resident_pos(&v->people[i], tick);
                    if (abs(q.x - clicked.x) <= 5 && clicked.y >= q.y - 15 && clicked.y <= q.y + 2) {
                        route->action = (Target){TALK, i, 0};
                        to = (Point){q.x, q.y + 3};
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
        if (v->people[i].owner != 0) {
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
        if (v->people[i].owner != 0 && n-- == 0) {
            thread_for(v->people[i].person);
            break;
        }
}
void farm_speech(const Json *person, const char *source, const char *body) {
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
        draw_string(3, height, width - 4,
                    n > space ? "↑ ↓  Scroll     Enter  Continue" : "Enter  Continue");
        fflush(stdout);
        int k = key_read(-1);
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
    show_text(
        "Farm controls",
        "Arrows or WASD move. Press Space or Enter at a doorway, person or phone. You can also click a "
        "destination to walk there. Walk west along the lane for neighboring houses. Inside, the phone "
        "is on the table by the left window. M opens Settings. Esc leaves a house. Q closes Ancestral.");
}
static void greeting(const Resident *p, unsigned tick) {
    const char *adult[] = {"I put the kettle on. Come sit with me a minute.",
                           "Look at the way the light falls across the floorboards.",
                           "I was just watching the birds out the window.",
                           "It's good to have you home."};
    const char *child[] = {"Come see what I drew!", "Can we pick flowers after breakfast?",
                           "I saved this spot for you.", "I found a tiny feather out by the fence."};
    farm_talk(p->person, (p->child ? child : adult)[(tick / 8 + (unsigned)p->slot) % 4]);
}
void farm_walk(void) {
    Village v;
    village_open(&v);
    int owner = -1, street = 0, facing = 1, step = 0;
    Point p = {0, 16};
    int lastw = 0, lasth = 0;
    unsigned lasttick = UINT_MAX;
    bool redraw = true;
    FarmCanvas c = {.col = 1, .row = 2};
    WalkRoute route = {0};
    for (;;) {
        measure();
        int w = clamp(width, 8, 520), h = clamp((height - 3) * 2, 8, 360);
        unsigned tick = clock_tick();
        Target target = target_at(&v, owner, p, tick);
        if (redraw || w != lastw || h != lasth || tick / 2 != lasttick / 2) {
            if (w != lastw || h != lasth) {
                unsigned char *next = realloc(c.ink, (size_t)w * h);
                if (!next)
                    break;
                c.ink = next;
                c.w = w;
                c.h = h;
                lastw = w;
                lasth = h;
                printf("\033[2J");
            }
            c.x = p.x - w / 2;
            c.y = p.y - h * 3 / 4;
            if (owner < 0) {
                c.y = clamp(-30, p.y - h + 3, p.y - h / 3);
                landscape(&c, &v, tick / 2);
            } else {
                int rooms = rooms_for(&v, owner), span = rooms * ROOM_WIDTH;
                c.x = span < w ? -(w - span) / 2 : clamp(c.x, 0, span - w);
                c.y = h >= 41 ? -(h - 41) / 2 : clamp(c.y, 0, 41 - h);
                room_art(&c, rooms, owner == 0, tick / 2);
                for (int i = 1; i < v.count; i++)
                    if (v.people[i].owner == owner) {
                        Point q = resident_pos(&v.people[i], tick);
                        if (q.y <= p.y)
                            paint_character(&c, q.x, q.y, v.people[i].sprite, (i % 2 ? 1 : -1), 0);
                    }
            }
            paint_character(&c, p.x, p.y, v.people[0].sprite, facing, step);
            if (owner >= 0)
                for (int i = 1; i < v.count; i++)
                    if (v.people[i].owner == owner) {
                        Point q = resident_pos(&v.people[i], tick);
                        if (q.y > p.y)
                            paint_character(&c, q.x, q.y, v.people[i].sprite, (i % 2 ? 1 : -1), 0);
                    }
            draw_image(1, 2, w, h, c.ink, false);
            char *name = owner >= 0 ? house_name(&v, owner) : NULL;
            char title[400];
            snprintf(title, sizeof title, "ANCESTRAL  /  %s", name ? name : "Farm lane");
            free(name);
            fill_row(1, 22);
            style(229, 22, true);
            draw_string(2, 1, width - 17, title);
            style(229, 94, true);
            draw_string(width - 14, 1, 14, " ⚙ Settings M ");
            char hint[460] = "";
            if (target.kind == DOOR) {
                char *label = house_name(&v, v.street[target.index]);
                snprintf(hint, sizeof hint, "Enter %s", label ? label : "house");
                free(label);
            } else if (target.kind == LEAVE)
                snprintf(hint, sizeof hint, "Step outside");
            else if (target.kind == PHONE)
                snprintf(hint, sizeof hint, "Use house phone");
            else if (target.kind == TALK)
                snprintf(hint, sizeof hint, "Talk to %s", name_of(v.people[target.index].person));
            else if (owner >= 0)
                snprintf(hint, sizeof hint, "%s",
                         !owner ? "Walk up to a person, the house phone or the door."
                                : "Walk up to a person or the door.");
            else if (v.houses > 1)
                snprintf(hint, sizeof hint, "Family houses along the lane   ← West");
            else
                snprintf(hint, sizeof hint, "Your farmhouse is beside the lane.");
            fill_row(height - 1, 230);
            style(52, 230, true);
            draw_string(3, height - 1, width - 4, hint);
            fill_row(height, 58);
            style(229, 58, false);
            draw_string(3, height, width - 4,
                        "Arrows / WASD  Walk     Space  Interact     M  Settings     ?  Help");
            fflush(stdout);
            lasttick = tick;
            redraw = false;
        }
        int k = key_read(route.count ? 45 : 160);
        if (k < 0 && route.count) {
            int old = p.x;
            for (int i = 0; i < 3 && route.at < route.count; i++)
                p = route.steps[route.at++];
            if (p.x != old)
                facing = p.x > old ? 1 : -1;
            step++;
            redraw = true;
            if (route.at < route.count)
                continue;
            route.count = 0;
            target = target_at(&v, owner, p, tick);
            if (route.action.kind != QUIET && route.action.kind == target.kind &&
                route.action.index == target.index)
                k = ' ';
        }
        if (k < 0)
            continue;
        route.count = 0;
        if (k == KEY_STOP || k == 'q')
            break;
        redraw = true;
        if (k == KEY_CLICK) {
            if (mouse_y == 1 && mouse_x >= width - 14)
                k = 'm';
            else if (mouse_y == height - 1)
                k = ' ';
            else {
                Point clicked = {c.x + mouse_x - 1, c.y + (mouse_y - 2) * 2};
                click_route(&v, owner, p, clicked, tick, &route);
                if (route.count)
                    continue;
                if (route.action.kind != QUIET && target.kind == route.action.kind &&
                    target.index == route.action.index)
                    k = ' ';
                else
                    continue;
            }
        }
        if (k == '?' || k == 'h') {
            controls();
            continue;
        }
        if (k == 'm' || k == 'M' || (k == 27 && owner < 0)) {
            /* Settings can replace the family, so discard all borrowed JSON references first. */
            char *residentId = owner > 0 ? strdup(field(v.people[owner].person, "id")) : NULL;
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
            } else if (!passable(&v, owner, p))
                p = (Point){36, 35};
            continue;
        }
        bool act = k == ' ' || k == '\r' || k == '\n' || k == 'e';
        if (owner >= 0 && (k == 27 || (act && target.kind == LEAVE))) {
            p = (Point){-street * HOUSE_SPACING, 13};
            owner = -1;
            continue;
        }
        if (act && target.kind == DOOR) {
            street = target.index;
            owner = v.street[street];
            p = (Point){36, 34};
            continue;
        }
        if (act && target.kind == PHONE) {
            landline(&v);
            continue;
        }
        if (act && target.kind == TALK) {
            greeting(&v.people[target.index], tick);
            continue;
        }
        int dx = (k == KEY_RIGHT || k == 'd') - (k == KEY_LEFT || k == 'a');
        int dy = (k == KEY_DOWN || k == 's') - (k == KEY_UP || k == 'w');
        if (!dx && !dy)
            continue;
        if (dx)
            facing = dx;
        step++;
        for (int i = 0; i < 3; i++) {
            Point next = {p.x + dx, p.y + dy};
            if (!passable(&v, owner, next))
                break;
            p = next;
        }
    }
    free(c.ink);
    village_close(&v);
}
