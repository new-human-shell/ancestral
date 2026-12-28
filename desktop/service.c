/* Native transport for the same phone-addressed inbox used on Android. */
#define _POSIX_C_SOURCE 200809L
#include "vendor/cJSON.h"
#include <curl/curl.h>
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/file.h>
#include <sys/stat.h>
#include <unistd.h>

#define RELAY "https://thedynamiclinker.com/api/ancestral/v1/"
#define RESPONSE_LIMIT (3u * 1024u * 1024u)

static const char *field(const cJSON *o, const char *name) {
    const cJSON *v = cJSON_GetObjectItemCaseSensitive(o, name);
    return cJSON_IsString(v) ? v->valuestring : "";
}
static cJSON *failure(const char *message) {
    cJSON *o = cJSON_CreateObject();
    cJSON_AddStringToObject(o, "error", message);
    return o;
}
struct memory {
    char *s;
    size_t used;
};
static size_t append(char *chunk, size_t size, size_t count, void *context) {
    struct memory *out = context;
    if (size && count > RESPONSE_LIMIT / size)
        return 0;
    size_t len = size * count;
    if (len > RESPONSE_LIMIT - out->used)
        return 0;
    char *p = realloc(out->s, out->used + len + 1);
    if (!p)
        return 0;
    out->s = p;
    memcpy(p + out->used, chunk, len);
    out->used += len;
    p[out->used] = 0;
    return len;
}
static cJSON *post(const char *op, const char *key, cJSON *input) {
    CURL *curl = curl_easy_init();
    if (!curl)
        return failure("Could not start the inbox connection.");
    char url[128], authorization[180];
    snprintf(url, sizeof url, "%s%s", RELAY, op);
    snprintf(authorization, sizeof authorization, "Authorization: Bearer %s", key);
    struct curl_slist *headers = NULL;
    headers = curl_slist_append(headers, authorization);
    headers = curl_slist_append(headers, "Content-Type: application/json");
    struct memory reply = {0};
    char *body = cJSON_PrintUnformatted(input);
    curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);
    curl_easy_setopt(curl, CURLOPT_URL, url);
    curl_easy_setopt(curl, CURLOPT_NOSIGNAL, 1L);
    const char *ca = getenv("CURL_CA_BUNDLE");
    if (!ca || !*ca)
        ca = getenv("SSL_CERT_FILE");
    if (ca && *ca)
        curl_easy_setopt(curl, CURLOPT_CAINFO, ca);
    curl_easy_setopt(curl, CURLOPT_CONNECTTIMEOUT, 6L);
    curl_easy_setopt(curl, CURLOPT_TIMEOUT, 14L);
    curl_easy_setopt(curl, CURLOPT_USERAGENT, "Ancestral-Linux/0.19.10");
    curl_easy_setopt(curl, CURLOPT_POSTFIELDS, body ? body : "{}");
    curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, append);
    curl_easy_setopt(curl, CURLOPT_WRITEDATA, &reply);
    CURLcode code = curl_easy_perform(curl);
    long status = 0;
    curl_easy_getinfo(curl, CURLINFO_RESPONSE_CODE, &status);
    cJSON *result = code == CURLE_OK && reply.s ? cJSON_Parse(reply.s) : NULL;
    if (!cJSON_IsObject(result) || (status != 200 && !*field(result, "error"))) {
        cJSON_Delete(result);
        char detail[240];
        if (code != CURLE_OK)
            snprintf(detail, sizeof detail, "Could not reach the inbox: %s. Your draft can be retried.",
                     curl_easy_strerror(code));
        else
            snprintf(detail, sizeof detail,
                     "The inbox returned an unreadable response (HTTP %ld). Your draft can be retried.",
                     status);
        result = failure(detail);
    }
    free(reply.s);
    cJSON_free(body);
    curl_slist_free_all(headers);
    curl_easy_cleanup(curl);
    return result;
}
static int valid_key(const char *s) {
    size_t n = strlen(s);
    return n >= 32 && n <= 128 &&
           strspn(s, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-") == n;
}
static int random_key(char key[65]) {
    unsigned char bytes[32];
    FILE *f = fopen("/dev/urandom", "rb");
    if (!f)
        return 0;
    size_t n = fread(bytes, 1, sizeof bytes, f);
    fclose(f);
    if (n != sizeof bytes)
        return 0;
    for (size_t i = 0; i < n; i++)
        sprintf(key + 2 * i, "%02x", bytes[i]);
    return 1;
}
static cJSON *load_account(int dir) {
    int fd = openat(dir, "inbox.json", O_RDONLY | O_CLOEXEC | O_NOFOLLOW);
    if (fd < 0)
        return errno == ENOENT ? cJSON_CreateObject() : NULL;
    char buf[1024];
    ssize_t n = read(fd, buf, sizeof buf - 1);
    close(fd);
    if (n < 0 || n == (ssize_t)sizeof buf - 1)
        return NULL;
    buf[n] = 0;
    cJSON *account = cJSON_Parse(buf);
    const char *key = field(account, "key");
    if (!valid_key(key) || !*field(account, "phone")) {
        cJSON_Delete(account);
        return NULL;
    }
    return account;
}
static int write_account(int dir, const char *phone, const char *key, int active) {
    cJSON *o = cJSON_CreateObject();
    cJSON_AddStringToObject(o, "phone", phone);
    cJSON_AddStringToObject(o, "key", key);
    cJSON_AddBoolToObject(o, "active", active);
    char *s = cJSON_PrintUnformatted(o);
    cJSON_Delete(o);
    if (!s)
        return 0;
    unlinkat(dir, ".inbox.tmp", 0);
    int fd = openat(dir, ".inbox.tmp", O_WRONLY | O_CREAT | O_EXCL | O_CLOEXEC, 0600);
    int ok = 0;
    if (fd >= 0) {
        size_t len = strlen(s);
        ok = (ssize_t)len == write(fd, s, len) && fsync(fd) == 0;
        if (close(fd) < 0)
            ok = 0;
        if (ok)
            ok = renameat(dir, ".inbox.tmp", dir, "inbox.json") == 0 && fsync(dir) == 0;
        if (!ok)
            unlinkat(dir, ".inbox.tmp", 0);
    }
    cJSON_free(s);
    return ok;
}
static cJSON *run_service(int dir, const char *op, cJSON *args, cJSON *account) {
    const char *mine = field(account, "phone"), *key = field(account, "key");
    int active = cJSON_IsTrue(cJSON_GetObjectItemCaseSensitive(account, "active"));
    if (!strcmp(op, "status")) {
        cJSON *o = cJSON_CreateObject();
        cJSON_AddStringToObject(o, "phone", active ? mine : "");
        return o;
    }
    if (!strcmp(op, "claim")) {
        const char *phone = field(args, "phone"), *recovery = field(args, "recoveryKey");
        size_t len = strlen(phone);
        if (len < 8 || len > 16 || phone[0] != '+' || phone[1] == '0' ||
            strspn(phone + 1, "0123456789") != len - 1)
            return failure("Include the country code (for example +1).");
        if (active && strcmp(mine, phone))
            return failure("This desktop already has a different inbox.");
        char generated[65];
        if (*recovery)
            key = recovery;
        else if (strcmp(mine, phone) || !*key) {
            if (!random_key(generated))
                return failure("Could not generate an inbox key.");
            key = generated;
        }
        if (!valid_key(key))
            return failure("Check your inbox recovery key.");
        if (!active && !write_account(dir, phone, key, 0))
            return failure("Could not save the inbox key.");
        cJSON *claim = cJSON_CreateObject();
        cJSON_AddStringToObject(claim, "phone", phone);
        cJSON *result = post("claim", key, claim);
        cJSON_Delete(claim);
        if (!strcmp(field(result, "phone"), phone) && !write_account(dir, phone, key, 1)) {
            cJSON_Delete(result);
            return failure("Could not save your inbox. Retry setup using the same number.");
        }
        return result;
    }
    if (!active)
        return failure("Set up your number or restore your inbox with its recovery key first.");
    if (!strcmp(op, "recovery")) {
        cJSON *o = cJSON_CreateObject();
        cJSON_AddStringToObject(o, "recoveryKey", key);
        return o;
    }
    if (!strcmp(op, "inbox") || !strcmp(op, "thread") || !strcmp(op, "peer") || !strcmp(op, "send"))
        return post(op, key, args);
    return failure("Unknown inbox operation.");
}
/* Caller owns the returned JSON string (free). The private key stays out of family backups. */
char *ancestral_service(const char *data_dir, const char *action, const char *payload) {
    cJSON *args = cJSON_Parse(payload ? payload : "{}"), *result = NULL;
    int dir = open(data_dir, O_DIRECTORY | O_RDONLY | O_CLOEXEC);
    int lock = dir < 0 ? -1 : openat(dir, ".inbox.lock", O_RDWR | O_CREAT | O_NOFOLLOW | O_CLOEXEC, 0600);
    if (!cJSON_IsObject(args) || !action)
        result = failure("Invalid request.");
    else if (lock < 0 || flock(lock, LOCK_EX) < 0)
        result = failure("Cannot open the inbox in this data folder.");
    else {
        cJSON *account = load_account(dir);
        result = account ? run_service(dir, action, args, account)
                         : failure("Your local inbox credentials could not be read.");
        cJSON_Delete(account);
    }
    char *out = cJSON_PrintUnformatted(result);
    cJSON_Delete(result);
    cJSON_Delete(args);
    if (lock >= 0)
        close(lock);
    if (dir >= 0)
        close(dir);
    return out;
}
