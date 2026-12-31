#ifndef ANCESTRAL_UI_H
#define ANCESTRAL_UI_H
#include "ancestral.h"
#include <time.h>
#define LEN(array) ((int)(sizeof(array) / sizeof((array)[0])))
#define BODY_MAX 6001
typedef struct {
    char **rows;
    int size, capacity;
    Json *const *previews;  /* Optional portraits, one per row, borrowed for select_row. */
    int fixed_rows;
    time_t refresh_at;     /* Return -2 here so the caller can refresh changing rows. */
    int *moved_from;  /* Non-NULL enables reordering. select_row then returns the drop index. */
} Menu;
void entry(Menu *menu, const char *format, ...);
int select_row(Menu *menu, const char *title, const char *subtitle, int *cursor, const Json *portrait);
bool choose_portrait_preset(Json *person);
int portrait_style_default(const Json *person, const char *key);
const char *portrait_color_default(const Json *person, const char *key, char buf[8]);
void portrait_at(const Json *person, int x, int y);
void persist(void);
bool text_edit(Json *record, const char *key, const char *label, size_t capacity, bool required);
void option_edit(Json *record, const char *key, const char *label, const char *const *choices, int count);
Json *new_record(Json *array);
const char *name_of(const Json *person);
Json *person_at(int index);
void person_view(Json *person);
Json *add_person(const char *number);
void family_view(void);
void ideas_view(void);
void project_view(int index);
void messages_view(void);
void thread_for(Json *person);
bool date_ok(const char *s, bool birthday);
#endif
