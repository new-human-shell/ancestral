#ifndef ANCESTRAL_H
#define ANCESTRAL_H
#include "vendor/cJSON.h"
#include <stddef.h>
#include <stdbool.h>
#include <limits.h>

typedef cJSON Json;
#define VALUE(object, key) cJSON_GetObjectItemCaseSensitive((object), (key))
#define AT(array, index) cJSON_GetArrayItem((array), (index))
#define COUNT(array) cJSON_GetArraySize((array))
extern char data_dir[PATH_MAX], notice[512];
extern Json *family;
const char *strval(const Json *value);
const char *field(const Json *object, const char *key);
void put(Json *object, const char *key, Json *value);
Json *list(Json *object, const char *key);
bool normalize_phone(const char *value, char output[18]);
void putstr(Json *object, const char *key, const char *value);
void id_string(char id[37]);
int discovery_points(const Json *person);
void discovery_baseline(Json *data);
void migrate_voice(Json *person);
bool store_open(void);
bool store_reload(void);
bool store_save(void);
bool store_import(const char *path);
bool store_export(const char *path);

enum {
    KEY_UP = 300,
    KEY_DOWN,
    KEY_LEFT,
    KEY_RIGHT,
    KEY_HOME,
    KEY_END,
    KEY_PGUP,
    KEY_PGDN,
    KEY_DEL,
    KEY_HELP,
    KEY_REDRAW,
    KEY_STOP,
    KEY_CLICK,
    KEY_DRAG,
    KEY_RELEASE,
    KEY_WHEEL_UP,
    KEY_WHEEL_DOWN,
    KEY_PASTE
};
extern int width, height, mouse_x, mouse_y;
bool term_open(void);
void term_close(void);
void mouse_drag_mode(bool enabled);
int key_read(int timeout_ms);
void measure(void);
void move_to(int x, int y);
void style(int fg, int bg, bool bold);
void fill_row(int y, int bg);
void draw_string(int x, int y, int limit, const char *text);
void draw_image(int x, int y, int columns, int rows, const unsigned char *pixels, bool scale_x);
void draw_scene(const unsigned char *ink, const unsigned char *last, int cols, int rows, int zoom);
int read_chapter(const char *title, const char *text);
int wrap_text(const char *text, int cols, char lines[][512], int capacity);
/* A zero capacity grows the caller-owned heap string as needed. */
bool ask_labeled(const char *title, const char *prompt, char **value, size_t capacity, bool secret, const char *action);
bool ask(const char *title, const char *prompt, char *value, size_t size, bool secret);
int choose(const char *title, const char *const *options, int count, int selected);
bool confirm(const char *title, const char *body);
void show_text(const char *title, const char *text);
char *ancestral_service(const char *data_dir, const char *action, const char *payload_json);
Json *preview_changes(const Json *source, const Json *changes, char *error, size_t len);
Json *ask_codex_json(const char *instruction, const char *question);
int ancestral_tools(const char *data_dir);
#endif
