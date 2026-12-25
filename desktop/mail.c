#define _POSIX_C_SOURCE 200809L
#include "farm.h"
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static double id_value(const Json *o, const char *key) {
    const Json *v = VALUE(o, key);
    return cJSON_IsNumber(v) ? v->valuedouble : 0;
}
static Json *object(Json *parent, const char *key) {
    if (!cJSON_IsObject(VALUE(parent, key)))
        put(parent, key, cJSON_CreateObject());
    return VALUE(parent, key);
}
static bool phone(const char *s, char normalized[18]) {
    char digits[16] = "";
    size_t n = 0;
    bool plus = false;
    for (; *s; s++) {
        if (*s == '+') {
            if (plus || n)
                return false;
            plus = true;
            continue;
        }
        if (strchr(" -.()\t", *s))
            continue;
        if (!isdigit((unsigned char)*s) || n >= 15)
            return false;
        digits[n++] = *s;
    }
    if (!plus) {
        if (n == 10) {
            snprintf(normalized, 18, "+1%s", digits);
            return true;
        }
        if (n != 11 || digits[0] != '1')
            return false;
    }
    if (n < 7 || digits[0] == '0')
        return false;
    snprintf(normalized, 18, "+%s", digits);
    return true;
}
static Json *rpc(const char *action, Json *args) {
    if (!args)
        args = cJSON_CreateObject();
    char *src = cJSON_PrintUnformatted(args);
    cJSON_Delete(args);
    style(230, 22, true);
    fill_row(height - 1, 22);
    draw_string(3, height - 1, width - 4, "Opening inbox…");
    fflush(stdout);
    char *out = ancestral_service(data_dir, action, src);
    free(src);
    Json *result = out ? cJSON_Parse(out) : NULL;
    free(out);
    if (!result || *field(result, "error")) {
        show_text("Ancestral inbox", result ? field(result, "error") : "Could not read the inbox response.");
        cJSON_Delete(result);
        return NULL;
    }
    return result;
}
static Json *lookup_args(const char *peer, double before) {
    Json *args = cJSON_CreateObject();
    if (peer)
        putstr(args, "peer", peer);
    if (before > 0)
        put(args, "before", cJSON_CreateNumber(before));
    return args;
}
static bool own_number(char my[18]) {
    Json *s = rpc("status", NULL);
    if (!s)
        return false;
    snprintf(my, 18, "%s", field(s, "phone"));
    cJSON_Delete(s);
    if (*my)
        return true;
    const char *options[] = {"Set up a new inbox", "Restore an existing inbox"};
    int option = choose("Open your Ancestral inbox", options, LEN(options), 0);
    if (option < 0)
        return false;
    char input[81] = "", key[130] = "";
    snprintf(input, sizeof(input), "%s", field(person_at(0), "phone"));
    if (!ask("Your mobile number", "Include your country code outside the US or Canada.", input,
             sizeof(input), false))
        return false;
    if (!phone(input, my)) {
        show_text("Mobile number", "Enter a valid mobile number with its country code.");
        return false;
    }
    if (option &&
        !ask("Restore inbox", "Enter the recovery key from your other device.", key, sizeof(key), true))
        return false;
    if (option && !*key)
        return false;
    Json *args = cJSON_CreateObject();
    putstr(args, "phone", my);
    if (*key)
        putstr(args, "recoveryKey", key);
    memset(key, 0, sizeof(key));
    s = rpc("claim", args);
    if (!s)
        return false;
    snprintf(my, 18, "%s", field(s, "phone"));
    cJSON_Delete(s);
    return *my != 0;
}
static Json *member_for(const char *peer) {
    Json *p;
    cJSON_ArrayForEach(p, VALUE(family, "members")) {
        char n[18];
        if (pet_breed(p)<0 && phone(field(p, "phone"), n) && !strcmp(n, peer))
            return p;
    }
    return NULL;
}
static void send_message(Json *person, const char *my, const char *peer) {
    Json *drafts = object(family, "drafts"),
         *tracking = object(object(object(family, "desktopInbox"), my), "pending");
    const char *id = field(person, "id");
    char body[4097];
    snprintf(body, sizeof(body), "%s", field(drafts, id));
    if (!ask("Write a message", name_of(person), body, sizeof(body), false) || !*body)
        return;
    putstr(drafts, id, body);
    char client[37];
    const Json *saved = VALUE(tracking, peer);
    if (!strcmp(field(saved, "body"), body) && strlen(field(saved, "clientId")) == 36)
        snprintf(client, sizeof(client), "%s", field(saved, "clientId"));
    else
        id_string(client);
    Json *pending = cJSON_CreateObject();
    putstr(pending, "body", body);
    putstr(pending, "clientId", client);
    put(tracking, peer, pending);
    persist();
    if (!confirm("Send in Ancestral", "Send this message? Choose any other key to keep it as a draft."))
        return;
    Json *payload = lookup_args(peer, 0);
    putstr(payload, "body", body);
    putstr(payload, "clientId", client);
    Json *sent = rpc("send", payload);
    if (!sent)
        return;
    if (cJSON_IsObject(VALUE(sent, "message"))) {
        cJSON_DeleteItemFromObjectCaseSensitive(tracking, peer);
        cJSON_DeleteItemFromObjectCaseSensitive(drafts, id);
        persist();
    }
    cJSON_Delete(sent);
}
static void conversation(Json *person, const char *my, const char *peer) {
    int cur = 0;
    double before = 0;
    char subtitle[160];
    for (;;) {
        Json *thread = rpc("thread", lookup_args(peer, before));
        if (!thread)
            return;
        Json *rows = VALUE(thread, "messages"), *msg,
             *seen = object(object(object(family, "desktopInbox"), my), "read");
        double latest = id_value(seen, peer);
        cJSON_ArrayForEach(msg, rows) if (!strcmp(field(msg, "from"), peer) && id_value(msg, "id") > latest)
            latest = id_value(msg, "id");
        if (latest > id_value(seen, peer)) {
            put(seen, peer, cJSON_CreateNumber(latest));
            persist();
        }
        bool joined = cJSON_IsTrue(VALUE(thread, "registered"));
        double older = id_value(thread, "nextBefore");
        snprintf(subtitle, sizeof(subtitle), "%s   ·   %s", peer,
                 joined ? "Ancestral inbox" : "Messages wait for them to join.");
        Menu menu = {0};
        entry(&menu, "%s",
              *field(VALUE(family, "drafts"), field(person, "id")) ? "Continue draft" : "Write a message");
        entry(&menu, "Refresh latest messages");
        int offset = menu.size;
        for (int i = COUNT(rows) - 1; i >= 0; i--) {
            msg = AT(rows, i);
            time_t when = (time_t)(id_value(msg, "at") / 1000);
            char stamp[24] = "";
            struct tm *t = localtime(&when);
            if (t)
                strftime(stamp, sizeof(stamp), "%b %d %H:%M", t);
            entry(&menu, "%s · %s   %s", !strcmp(field(msg, "from"), my) ? "You" : name_of(person), stamp,
                  field(msg, "body"));
        }
        if (older)
            entry(&menu, "Older messages…");
        int i = select_row(&menu, name_of(person), subtitle, &cur, NULL);
        if (i < 0) {
            cJSON_Delete(thread);
            return;
        }
        if (i == 0) {
            cJSON_Delete(thread);
            send_message(person, my, peer);
            before = 0;
            cur = 0;
            continue;
        }
        if (i == 1) {
            before = 0;
            cur = 0;
        } else if (i - offset < COUNT(rows)) {
            msg = AT(rows, COUNT(rows) - 1 - (i - offset));
            show_text(!strcmp(field(msg, "from"), my) ? "You" : name_of(person), field(msg, "body"));
        } else {
            before = older;
            cur = offset;
        }
        cJSON_Delete(thread);
    }
}
void thread_for(Json *person) {
    char peer[18], my[18];
    if (!phone(field(person, "phone"), peer)) {
        show_text("Ancestral inbox", "Add a mobile number to this profile first.");
        return;
    }
    if (own_number(my))
        conversation(person, my, peer);
}
static double newest(const Json *rows, const char *peer) {
    const Json *row;
    cJSON_ArrayForEach(row, rows) if (!strcmp(field(row, "peer"), peer)) return id_value(row, "lastId");
    return 0;
}
void messages_view(void) {
    char my[18];
    if (!own_number(my))
        return;
    int cur = 0;
    double before = 0;
    for (;;) {
        Json *res = rpc("inbox", lookup_args(NULL, before));
        if (!res)
            return;
        Menu menu = {0};
        entry(&menu, "Refresh inbox");
        entry(&menu, "Show recovery key");
        Json *rows = VALUE(res, "threads"), *members = VALUE(family, "members"),
             *seen = VALUE(VALUE(VALUE(family, "desktopInbox"), my), "read"), *p, *r;
        int known = 0, requests = 0;
        cJSON_ArrayForEach(p, members) {
            char peer[18];
            if (pet_breed(p)>=0 || !phone(field(p, "phone"), peer))
                continue;
            entry(&menu, "%s%s   ·   %s", newest(rows, peer) > id_value(seen, peer) ? "●  " : "", name_of(p),
                  peer);
            known++;
        }
        cJSON_ArrayForEach(r, rows) {
            const char *peer = field(r, "peer");
            if (!member_for(peer)) {
                entry(&menu, "Inbox request   ·   %s", peer);
                requests++;
            }
        }
        double older = id_value(res, "nextBefore");
        if (older)
            entry(&menu, "Older inbox requests…");
        int choice = select_row(&menu, "Messages", my, &cur, NULL);
        if (choice < 0) {
            cJSON_Delete(res);
            return;
        }
        if (choice == 0) {
            before = 0;
            cur = 0;
        } else if (choice == 1) {
            Json *key = rpc("recovery", NULL);
            if (key) {
                show_text("Private recovery key", field(key, "recoveryKey"));
                cJSON_Delete(key);
            }
        } else if (choice - 2 < known) {
            int wanted = choice - 2;
            cJSON_ArrayForEach(p, members) {
                char peer[18];
                if (pet_breed(p)<0 && phone(field(p, "phone"), peer) && wanted-- == 0) {
                    conversation(p, my, peer);
                    break;
                }
            }
        } else if (choice - 2 - known < requests) {
            int wanted = choice - 2 - known;
            cJSON_ArrayForEach(r, rows) {
                const char *peer = field(r, "peer");
                if (!member_for(peer) && wanted-- == 0) {
                    if (confirm("Inbox request", "Add this person to Family to open the conversation?")) {
                        p = add_person(peer);
                        if (p)
                            conversation(p, my, peer);
                    }
                    break;
                }
            }
        } else {
            before = older;
            cur = 2 + known;
        }
        cJSON_Delete(res);
    }
}

/* Read backwards from the newest page, retaining the earliest 24 unread lines in order.
   Each entry acquires its read receipt only after the player opens its speech bubble. */
enum { BATCH=24 };
typedef struct {
    Json *ring[BATCH], *latest;
    int count, head;
    bool more;
} FarmMail;

static void free_mail(FarmMail *mail) {
    for(int i=0;i<BATCH;i++)cJSON_Delete(mail->ring[i]);
    cJSON_Delete(mail->latest);
}
static bool farm_mail(const char *my,const char *peer,double read,FarmMail *mail) {
    double before=0;
    for(;;) {
        Json *page=rpc("thread",lookup_args(peer,before));
        if(!page)return false;
        Json *rows=VALUE(page,"messages");
        for(int i=COUNT(rows)-1;i>=0;i--){
            Json *m=AT(rows,i);
            if(strcmp(field(m,"from"),peer)||strcmp(field(m,"to"),my)||!cJSON_IsString(VALUE(m,"body")))continue;
            double id=id_value(m,"id");
            if(id<1)continue;
            if(!mail->latest)mail->latest=cJSON_Duplicate(m,1);
            if(id<=read)continue;
            mail->head=(mail->head+BATCH-1)%BATCH;
            if(mail->count==BATCH){cJSON_Delete(mail->ring[mail->head]);mail->more=true;}
            else mail->count++;
            mail->ring[mail->head]=cJSON_Duplicate(m,1);
        }
        double next=id_value(page,"nextBefore");cJSON_Delete(page);
        if(!next||(mail->latest && next<=read)||(before && next>=before))return true;
        if(key_read(0)==27)return false;
        before=next;
    }
}
void farm_talk(Json *person) {
    char peer[18],my[18]="";
    FarmMail mail={0}; bool online=true;
    if(phone(field(person,"phone"),peer)) {
        char *s=ancestral_service(data_dir,"status","{}");Json *status=s?cJSON_Parse(s):NULL;
        snprintf(my,sizeof my,"%s",field(status,"phone"));free(s);cJSON_Delete(status);
        if(*my){
            Json *seen=VALUE(VALUE(VALUE(family,"desktopInbox"),my),"read");
            online=farm_mail(my,peer,id_value(seen,peer),&mail);
        }
    }
    if(!online || !mail.count) {
        farm_speech(person,online?"Farm greeting":"Farm greeting · inbox unavailable",NULL);
        if(online && mail.latest){
            const char *actions[]={"Back to the room","Read last message","Open conversation"};
            int n=choose(name_of(person),actions,3,0);
            if(n==1)farm_speech(person,"Ancestral message",field(mail.latest,"body"));
            if(n==2)conversation(person,my,peer);
        }
    }else{
        int selected=0, choice;
        do {
            Menu prompt={0};
            entry(&prompt,"Read message");entry(&prompt,"Later");entry(&prompt,"Teach their voice");
            choice=select_row(&prompt,name_of(person),"I have something to tell you.",&selected,person);
            if(choice==2 && teach_voice(person))
                farm_speech(person,"Farm greeting",NULL);
        } while(choice==2);
        if(choice==0){
            for(int i=0;i<mail.count;i++){
                Json *m=mail.ring[(mail.head+i)%BATCH];
                farm_speech(person,"Ancestral message",field(m,"body"));
                Json *seen=object(object(object(family,"desktopInbox"),my),"read");
                double id=id_value(m,"id");
                if(id>id_value(seen,peer)){put(seen,peer,cJSON_CreateNumber(id));persist();}
                bool next=i+1<mail.count;
                const char *actions[]={next?"Next message":"Back to the room","Open conversation","Back to the room"};
                int n=choose(name_of(person),actions,next?3:2,0);
                if(n==1)conversation(person,my,peer);
                if(!next || n!=0)break;
            }
            if(mail.more)show_text("Ancestral inbox","Speak again to read more messages.");
        }
    }
    free_mail(&mail);
}
