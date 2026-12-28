#define _GNU_SOURCE
#include "ancestral.h"
#include <sys/file.h>
#include <sys/stat.h>
#include <sys/random.h>
#include <fcntl.h>
#include <unistd.h>
#include <errno.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <stdint.h>
#include <ctype.h>

char data_dir[PATH_MAX], notice[512];
Json *family;
static char family_path[PATH_MAX], lock_path[PATH_MAX], *baseline;
static const char initial[] =
    "{\"version\":1,\"profile\":{\"id\":\"self\",\"name\":\"You\",\"relation\":\"Me\"},\"members\":[],"
    "\"projects\":[],\"settings\":{},\"drafts\":{},\"heartStart\":{\"version\":1,\"people\":{}}}";

const char *strval(const Json *v) { return cJSON_IsString(v) ? v->valuestring : ""; }
const char *field(const Json *o, const char *k) { return strval(VALUE(o, k)); }
void put(Json *o, const char *k, Json *v) {
    if (!v)
        return;
    if (VALUE(o, k))
        cJSON_ReplaceItemInObjectCaseSensitive(o, k, v);
    else
        cJSON_AddItemToObject(o, k, v);
}
/* Same address format as farm-phone-numbers.js. Leave short codes, sender
 * names, extensions and ambiguous domestic numbers alone. */
extern int g_utf8_validate(const char *, ssize_t, const char **);
extern uint32_t g_utf8_get_char(const char *);
extern int g_unichar_digit_value(uint32_t);
extern int g_unichar_isspace(uint32_t);

bool normalize_phone(const char *s, char output[18]) {
    if (!s || !*s || strlen(s) > 512 || !g_utf8_validate(s, -1, NULL))
        return false;
    while (*s && isspace((unsigned char)*s)) s++;
    if (!strncasecmp(s,"tel:",4)) s += 4;
    char raw[129], digits[16];
    size_t n = 0;
    while (*s) {
        uint32_t c = g_utf8_get_char(s);
        do { s++; } while (((unsigned char)*s & 0xc0)==0x80);
        int digit = g_unichar_digit_value(c);
        if (n >= sizeof(raw)-1) return false;
        if (digit >= 0) raw[n++] = '0' + digit;
        else if (c == '+' || c == 0xff0b) raw[n++] = '+';
        else if (c == '(' || c == 0xff08) raw[n++] = '(';
        else if (c == ')' || c == 0xff09) raw[n++] = ')';
        else if (!(c == '-' || c == '.' || c == 0xff0e || c == 0xff0d || c == 0x2212 ||
                   (c >= 0x2010 && c <= 0x2015) || c == 0x200b || c == 0x200e || c == 0x200f ||
                   (c >= 0x2066 && c <= 0x2069) || g_unichar_isspace(c))) return false;
    }
    raw[n] = 0;
    const char *p = raw;
    bool international = true;
    if (*p == '+') p++;
    else if (!strncmp(p,"00",2)) p += 2;
    else if (!strncmp(p,"011",3)) p += 3;
    else international = false;
    n = 0;
    for (; *p; p++) {
        if (international && n == 2 && !strncmp(p,"(0)",3)) {
            const char *codes[] = {"27","31","33","41","44","49","61","64","81","82","86","91"};
            bool trunk = false;
            for (size_t i=0;i<sizeof(codes)/sizeof(codes[0]);i++)
                if (!memcmp(codes[i],digits,2)) trunk = true;
            if (trunk) {p+=2; continue;}
        }
        if (*p == '(' || *p == ')') continue;
        if (!isdigit((unsigned char)*p) || n >= 15) return false;
        digits[n++] = *p;
    }
    if (n < 7 || digits[0] == '0') return false;
    if (!international && !(n == 10 && digits[0] >= '2') && !(n == 11 && digits[0] == '1'))
        return false;
    digits[n] = 0;
    snprintf(output,18,"%s%s", !international && n==10?"+1":"+",digits);
    return true;
}
void putstr(Json *o, const char *k, const char *v) {
    char address[18];
    if (!strcmp(k,"phone") && normalize_phone(v,address)) v = address;
    put(o, k, cJSON_CreateString(v));
}
static void migrate_phone(Json *person) {
    char address[18];
    const char *s = field(person,"phone");
    if (normalize_phone(s,address) && strcmp(address,s)) putstr(person,"phone",address);
}
Json *list(Json *o, const char *k) {
    Json *v = VALUE(o, k);
    if (!cJSON_IsArray(v)) {
        put(o, k, cJSON_CreateArray());
        v = VALUE(o, k);
    }
    return v;
}
void id_string(char out[37]) {
    unsigned char bytes[16];
    size_t done = 0;
    while (done < sizeof(bytes)) {
        ssize_t n = getrandom(bytes + done, sizeof(bytes) - done, 0);
        if (n < 0 && errno == EINTR)
            continue;
        if (n <= 0) {
            perror("Could not create record ID");
            exit(1);
        }
        done += (size_t)n;
    }
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    snprintf(out, 37, "%02x%02x%02x%02x-%02x%02x-%02x%02x-%02x%02x-%02x%02x%02x%02x%02x%02x", bytes[0],
             bytes[1], bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7], bytes[8], bytes[9],
             bytes[10], bytes[11], bytes[12], bytes[13], bytes[14], bytes[15]);
}

static bool fail(const char *msg) {
    snprintf(notice, sizeof(notice), "%s: %s", msg, strerror(errno));
    return false;
}
static bool mkdirs(char *path) {
    for (char *p = path + 1;; p++)
        if (*p == '/' || !*p) {
            char sep = *p;
            *p = 0;
            if (mkdir(path, 0700) < 0 && errno != EEXIST) {
                *p = sep;
                return fail("Open data directory");
            }
            *p = sep;
            if (!sep)
                break;
        }
    return true;
}
static char *load_file(const char *path) {
    FILE *f = fopen(path, "rb");
    if (!f)
        return NULL;
    if (fseek(f, 0, SEEK_END) < 0) {
        fclose(f);
        return NULL;
    }
    long len = ftell(f);
    if (len < 0 || len > 2 * 1000 * 1000) {
        fclose(f);
        errno = EFBIG;
        return NULL;
    }
    rewind(f);
    char *s = malloc((size_t)len + 1);
    if (!s) {
        fclose(f);
        return NULL;
    }
    if (fread(s, 1, len, f) != (size_t)len || memchr(s, 0, (size_t)len)) {
        free(s);
        fclose(f);
        errno = EINVAL;
        return NULL;
    }
    s[len] = 0;
    fclose(f);
    return s;
}
static Json *parse(const char *s) {
    Json *d = cJSON_ParseWithOpts(s, NULL, 1);
    Json *v = VALUE(d, "version");
    if (!cJSON_IsObject(d) || !cJSON_IsNumber(v) || v->valuedouble != 1 ||
        !cJSON_IsObject(VALUE(d, "profile")) || !cJSON_IsArray(VALUE(d, "members")) ||
        !cJSON_IsArray(VALUE(d, "projects"))) {
        cJSON_Delete(d);
        snprintf(notice, sizeof(notice), "Choose an Ancestral family backup (version 1).");
        return NULL;
    }
    Json *a;
    const char *keys[] = {"members", "projects"};
    for (int k = 0; k < 2; k++)
        cJSON_ArrayForEach(a, VALUE(d, keys[k])) {
            if (!cJSON_IsObject(a) || !cJSON_IsString(VALUE(a, "id")) || !*field(a, "id")) {
                cJSON_Delete(d);
                snprintf(notice, sizeof(notice), "A family or idea record has no ID.");
                return NULL;
            }
        }
    migrate_phone(VALUE(d,"profile"));
    cJSON_ArrayForEach(a, VALUE(d, "members")) {
        migrate_phone(a);
        migrate_voice(a);
    }
    discovery_baseline(d);
    return d;
}

static bool write_atomic(const char *path, const char *s) {
    char tmp[PATH_MAX];
    if (snprintf(tmp, sizeof(tmp), "%s.tmp.XXXXXX", path) >= (int)sizeof(tmp)) {
        errno = ENAMETOOLONG;
        return fail("Save");
    }
    int fd = mkstemp(tmp);
    if (fd < 0)
        return fail("Create file");
    size_t n = strlen(s), done = 0;
    bool ok = true;
    while (done < n) {
        ssize_t w = write(fd, s + done, n - done);
        if (w < 0 && errno == EINTR)
            continue;
        if (w <= 0) {
            ok = false;
            break;
        }
        done += (size_t)w;
    }
    if (ok && fsync(fd) < 0)
        ok = false;
    if (close(fd) < 0)
        ok = false;
    if (ok && rename(tmp, path) < 0)
        ok = false;
    if (!ok) {
        int saved = errno;
        unlink(tmp);
        errno = saved;
        return fail("Save");
    }
    return true;
}
bool store_reload(void) {
    char *s = load_file(family_path);
    if (!s && errno != ENOENT)
        return fail("Read family data");
    Json *d = parse(s ? s : initial);
    if (!d) {
        free(s);
        return false;
    }
    cJSON_Delete(family);
    family = d;
    free(baseline);
    baseline = s;
    return true;
}
bool store_open(void) {
    const char *p = getenv("ANCESTRAL_HOME"), *xdg = getenv("XDG_DATA_HOME"), *home = getenv("HOME");
    int n;
    if (p && *p)
        n = snprintf(data_dir, sizeof(data_dir), "%s", p);
    else if (xdg && *xdg)
        n = snprintf(data_dir, sizeof(data_dir), "%s/ancestral", xdg);
    else if (home && *home)
        n = snprintf(data_dir, sizeof(data_dir), "%s/.local/share/ancestral", home);
    else {
        snprintf(notice, sizeof(notice), "Set ANCESTRAL_HOME or HOME.");
        return false;
    }
    if (n < 1 || n > (int)sizeof(data_dir) - 24) {
        errno = ENAMETOOLONG;
        return fail("Data directory");
    }
    if (!mkdirs(data_dir))
        return false;
    memcpy(family_path, data_dir, (size_t)n);
    strcpy(family_path + n, "/family.json");
    memcpy(lock_path, data_dir, (size_t)n);
    strcpy(lock_path + n, "/family.lock");
    return store_reload();
}
bool store_save(void) {
    int fd = open(lock_path, O_CREAT | O_RDWR, 0600);
    if (fd < 0)
        return fail("Lock family data");
    if (flock(fd, LOCK_EX) < 0) {
        close(fd);
        return fail("Lock family data");
    }
    errno = 0;
    char *now = load_file(family_path);
    bool ok = false;
    if (!now && errno != ENOENT)
        fail("Check family data");
    else if ((!now) != (!baseline) || (now && strcmp(now, baseline))) {
        snprintf(notice, sizeof(notice), "Family changed in another window. Reopen the item and try again.");
    } else {
        char *s = cJSON_PrintUnformatted(family);
        if (s && strlen(s) <= 2000000U) {
            ok = write_atomic(family_path, s);
            if (ok) {
                free(baseline);
                baseline = s;
            } else
                free(s);
        } else {
            free(s);
            snprintf(notice, sizeof(notice), "Family backup exceeds 2 MB.");
        }
    }
    free(now);
    flock(fd, LOCK_UN);
    close(fd);
    return ok;
}
bool store_import(const char *path) {
    char *s = load_file(path);
    if (!s)
        return fail("Read backup");
    Json *next = parse(s);
    free(s);
    if (!next)
        return false;
    Json *prior = family;
    family = next;
    if (!store_save()) {
        family = prior;
        cJSON_Delete(next);
        return false;
    }
    cJSON_Delete(prior);
    return true;
}
bool store_export(const char *path) {
    if (!strcmp(path, family_path)) {
        snprintf(notice, sizeof(notice), "Choose a different backup destination.");
        return false;
    }
    char *s = cJSON_Print(family);
    if (!s)
        return fail("Prepare backup");
    bool ok = write_atomic(path, s);
    free(s);
    return ok;
}
