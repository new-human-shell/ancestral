#define _GNU_SOURCE
#include "ui.h"
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static bool same(const char *a, const char *b) { return strcmp(a,b)==0; }

static Json *person_id(const char *id) {
    if(!*id) return NULL;
    Json *self=VALUE(family,"profile");
    if(same(field(self,"id"),id)) return self;
    Json *p;
    cJSON_ArrayForEach(p,VALUE(family,"members")) if(same(field(p,"id"),id)) return p;
    return NULL;
}

static struct tm today_date(void) {
    time_t now=time(NULL);
    struct tm result={0};
    localtime_r(&now,&result);
    return result;
}

static int birthday_days(const Json *p, struct tm today) {
    const char *raw=field(p,"birthday");
    if(!date_ok(raw,true)||!*raw) return -1;
    today.tm_hour=today.tm_min=today.tm_sec=0;
    time_t day=timegm(&today);
    struct tm next=today;
    next.tm_mon=atoi(raw+5)-1; next.tm_mday=atoi(raw+8);
    struct tm following=next; following.tm_year++;
    time_t birthday=timegm(&next);
    if(birthday<day) birthday=timegm(&following);
    return (int)(difftime(birthday,day)/86400);
}

static bool task_matches(const Json *t,const char *source,const char *today) {
    if(cJSON_IsTrue(VALUE(t,"done"))) return same(source,"done");
    const char *due=field(t,"due");
    if(same(source,"all")||same(source,"open")) return true;
    if(same(source,"today")) return same(due,today);
    if(same(source,"late")) return *due&&strcmp(due,today)<0;
    return same(source,"free")&&!*field(t,"assignee");
}

double workshop_metric(const char *key,const char *place,const char *id) {
    if(!key) return 0;
    if(!place) place="";
    if(!id) id="";
    if(*id=='@') id++;
    Json *members=VALUE(family,"members"),*ideas=VALUE(family,"projects");
    if(same(key,"people")||same(key,"familyCount")) return COUNT(members);
    if(same(key,"ideas")||same(key,"ideaCount")) return COUNT(ideas);
    if(same(key,"goalUsd")) {
        Json *goal=VALUE(VALUE(family,"settings"),"revenueGoal");
        return cJSON_IsNumber(goal)?goal->valuedouble:1000;
    }
    struct tm today=today_date();
    Json *p=same(place,"person")?person_id(id):NULL;
    if(same(key,"birthdayDays")) return birthday_days(p,today);
    if(same(key,"hearts")) return p?discovery_points(p):0;
    if(same(key,"avatarYears")||same(key,"profileYears")) {
        if(!p) return -1;
        const char *birth=field(p,"birthday");
        int age=-1;
        if(*birth&&date_ok(birth,true)) {
            char now[11]; strftime(now,sizeof now,"%Y-%m-%d",&today);
            age=today.tm_year+1900-atoi(birth)-(strcmp(now+5,birth+5)<0);
        } else {
            Json *v=VALUE(p,"age");
            if(cJSON_IsNumber(v)&&v->valuedouble==v->valueint&&v->valueint>=0&&v->valueint<=130) age=v->valueint;
        }
        if(same(key,"profileYears")) return age;
        Json *look=VALUE(p,"appearance"),*value=VALUE(look,"visualAge"),*stage=VALUE(look,"ageLook");
        if(cJSON_IsNumber(value)&&value->valuedouble==value->valueint&&value->valueint>=0&&value->valueint<=130)
            return value->valueint;
        const int years[]={1,8,15,37,70};
        if(cJSON_IsNumber(stage)&&stage->valueint>=1&&stage->valueint<=5) return years[stage->valueint-1];
        return age<0?37:age>130?130:age;
    }
    int count=0;
    if(same(key,"birthdays")) {
        Json *m; cJSON_ArrayForEach(m,members) { int days=birthday_days(m,today); count+=days>=0&&days<7; }
        return count;
    }
    char date[11]; strftime(date,sizeof date,"%Y-%m-%d",&today);
    Json *idea,*t,*member;
    cJSON_ArrayForEach(idea,ideas) {
        bool selected=same(place,"idea")&&same(field(idea,"id"),id);
        if(same(key,"activeIdeas")) { count+=!same(field(idea,"stage"),"Paused"); continue; }
        if(same(key,"personIdeas")) {
            if(p) cJSON_ArrayForEach(member,VALUE(idea,"members")) if(same(strval(member),id)){count++;break;}
            continue;
        }
        if(same(key,"collaborators")) { if(selected) count=COUNT(VALUE(idea,"members")); continue; }
        cJSON_ArrayForEach(t,VALUE(idea,"tasks")) {
            bool done=cJSON_IsTrue(VALUE(t,"done"));
            if(same(key,"total")) count++;
            else if(same(key,"ideaTotal")) count+=selected;
            else if(same(key,"ideaDone")) count+=selected&&done;
            else if(same(key,"ideaOpen")) count+=selected&&!done;
            else if(same(key,"assigned")) count+=p&&!done&&same(id,field(t,"assignee"));
            else count+=task_matches(t,key,date);
        }
    }
    return count;
}

typedef struct { Json *person; int project,days; char label[700]; } Row;
static int birthday_cmp(const void *a,const void *b) {
    const Row *x=a,*y=b;
    return x->days!=y->days?x->days-y->days:x->project-y->project;
}

void workshop_records(const Json *block) {
    const char *source=field(block,"source"),*query=field(block,"find"),*title=field(block,"label");
    bool birthdays=same(source,"birthdays");
    int limit=VALUE(block,"limit")?VALUE(block,"limit")->valueint:6;
    limit=limit<1?1:limit>30?30:limit;
    Json *members=VALUE(family,"members");
    size_t cap=birthdays?(size_t)COUNT(members):(size_t)limit;
    Row *rows=calloc(cap?cap:1,sizeof *rows); if(!rows) return;
    int n=0, index=0; struct tm today=today_date();
    if(birthdays||same(source,"family")) {
        Json *p;
        cJSON_ArrayForEach(p,members) {
            const char *fields[]={"name","relation","likes","skills","knows"};
            bool hit=!*query;
            for(size_t i=0;i<sizeof fields/sizeof fields[0]&&!hit;i++) hit=strcasestr(field(p,fields[i]),query)!=NULL;
            int days=birthdays?birthday_days(p,today):0;
            if(!hit||days<0) continue;
            Row *r=&rows[n++]; r->person=p; r->days=days; r->project=n;
            if(birthdays) snprintf(r->label,sizeof r->label,"%s   ·   %s (%d days)",name_of(p),field(p,"birthday"),days);
            else snprintf(r->label,sizeof r->label,"%s   ·   %s",name_of(p),field(p,"relation"));
            if((size_t)n>=cap) break;
        }
        if(birthdays) qsort(rows,(size_t)n,sizeof *rows,birthday_cmp);
    } else {
        Json *idea,*task; char date[11]; strftime(date,sizeof date,"%Y-%m-%d",&today);
        cJSON_ArrayForEach(idea,VALUE(family,"projects")) {
            const char *name=field(idea,"title"),*stage=field(idea,"stage");
            if(same(source,"ideas")) {
                if(strcasestr(name,query)||strcasestr(stage,query)||strcasestr(field(idea,"description"),query)) {
                    rows[n].project=index;
                    snprintf(rows[n++].label,sizeof rows[0].label,"%s   ·   %s",name,stage);
                }
            } else cJSON_ArrayForEach(task,VALUE(idea,"tasks")) {
                if(!task_matches(task,source,date)) continue;
                const char *owner=field(person_id(field(task,"assignee")),"name"),*text=field(task,"title"),*due=field(task,"due");
                if(!strcasestr(text,query)&&!strcasestr(name,query)&&!strcasestr(owner,query)) continue;
                rows[n].project=index;
                snprintf(rows[n++].label,sizeof rows[0].label,"%s   ·   %s%s%s%s%s",text,name,*owner?" · ":"",owner,*due?" · ":"",due);
                if(n==limit) break;
            }
            if(n==limit) break;
            index++;
        }
    }
    int selected=-1;
    if(!n) show_text(title,"No matching records yet.");
    else {
        const char *labels[30];
        if(n>limit) n=limit;
        for(int i=0;i<n;i++) labels[i]=rows[i].label;
        selected=choose(title,labels,n,0);
    }
    if(selected>=0) {
        if(rows[selected].person) person_view(rows[selected].person);
        else project_view(rows[selected].project);
    }
    free(rows);
}

void workshop_pixel(const Json *block) {
    Json *rows=VALUE(block,"rows"),*palette=VALUE(block,"palette");
    int h=COUNT(rows),w=(int)strlen(strval(AT(rows,0))),colors=COUNT(palette);
    if(w<1||w>48||h<1||h>48||colors<1||colors>10) return;
    unsigned char data[49*48],pal[10]; memset(data,230,sizeof data);
    for(int i=0;i<colors;i++) {
        const char *hex=strval(AT(palette,i));
        if(strlen(hex)!=7||*hex!='#'||strspn(hex+1,"0123456789abcdefABCDEF")!=6) return;
        unsigned rgb=(unsigned)strtoul(hex+1,NULL,16);
        int levels[]={0,95,135,175,215,255}, best=0,score=1000000;
        for(int j=16;j<256;j++){
            int k=j-16,gray=8+(j-232)*10;
            int r=(int)((rgb>>16)&255)-(j>=232?gray:levels[k/36]);
            int g=(int)((rgb>>8)&255)-(j>=232?gray:levels[(k/6)%6]);
            int b=(int)(rgb&255)-(j>=232?gray:levels[k%6]);
            int d=r*r+g*g+b*b; if(d<score){score=d; best=j;}
        }
        pal[i]=(unsigned char)best;
    }
    for(int y=0;y<h;y++) {
        const char *line=strval(AT(rows,y)); if((int)strlen(line)!=w) return;
        for(int x=0;x<w;x++) {
            char c=line[x]; if(c=='.') continue;
            if(c<'0'||c>='0'+colors) return;
            data[y*w+x]=pal[c-'0'];
        }
    }
    int offset=0;
    for(;;) {
        measure();
        int shown=height>4?(height-4)*2:2,even=h+(h%2);
        int max=even>shown?even-shown:0; if(offset>max) offset=max;
        style(52,230,false); fputs("\033[2J",stdout);
        draw_string(2,1,width-3,field(block,"label"));
        draw_image(2,3,w,even-offset,data+offset*w,false);
        fill_row(height,94);style(230,94,false);
        draw_string(2,height,width-2,max?"↑ ↓  Scroll     Esc  Back":"Esc  Back");
        fflush(stdout);int key=key_read(-1);
        if(key==KEY_REDRAW) continue;
        if(key==KEY_UP||key==KEY_WHEEL_UP||key=='k'){offset=offset>1?offset-2:0;continue;}
        if(key==KEY_DOWN||key==KEY_WHEEL_DOWN||key=='j'){if(offset<max) offset+=2;continue;}
        return;
    }
}
