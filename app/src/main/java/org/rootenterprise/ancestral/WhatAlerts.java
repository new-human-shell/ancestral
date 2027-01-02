package org.rootenterprise.ancestral;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONObject;

/** Optional background delivery. The same JobService as family letters, with
 * its own opt-in, channel and job ID. No text is persisted here or shown on
 * the lock screen. Android chooses the actual time of each network window. */
final class WhatAlerts {
    static final int JOB=1943, PERMISSION=1942;
    private static final String CHANNEL="what-alerts";
    private static final String OPEN="org.rootenterprise.ancestral.WHAT.";
    private static final String HEX="[0-9a-f]{32}";
    private static final String VIEW="family\\."+HEX+"\\.[a-z][a-z0-9_-]{0,63}\\.(?:jason|legacy-mei|legacy-ramya|"+HEX+")\\.[a-f0-9]{64}";
    private final FamilyMailJob service;
    private volatile JobParameters running;
    private static String pendingTap;
    private static long pendingMessage;
    static long openedMessage(){return pendingMessage;}
    WhatAlerts(FamilyMailJob host){service=host;}

    static SharedPreferences prefs(Context c){return c.getSharedPreferences(CHANNEL,Context.MODE_PRIVATE);}
    private static NotificationManager notices(Context c){return c.getSystemService(NotificationManager.class);}
    private static JobScheduler jobs(Context c){return c.getSystemService(JobScheduler.class);}
    static boolean permitted(Context c){return FamilyMailJob.allowed(c,CHANNEL);}
    static boolean enabled(Context c,String view){
        if(view==null||!view.equals(prefs(c).getString("view",null))||!permitted(c))return false;
        for(JobInfo job:jobs(c).getAllPendingJobs())if(job.getId()==JOB)return true;
        return false;
    }
    static void disable(Context c){
        pendingTap=null;pendingMessage=0;
        WhatListener.stop(c);
        for(String tag:prefs(c).getStringSet("active",Collections.emptySet()))notices(c).cancel(tag,JOB);
        prefs(c).edit().clear().apply();
        notices(c).cancel(CHANNEL,JOB);
        jobs(c).cancel(JOB);
    }
    // True while the Android permission dialog is pending.
    static boolean configure(MainActivity c,String view,String self,long latest){
        disable(c);
        if(view==null||self==null||!view.matches(VIEW)||!self.matches(HEX))return false;
        String[] identity=view.split("[.]");
        if(PorchNative.whatKey(c,identity[2],identity[4])==null)return false;
        if(Build.VERSION.SDK_INT>=26)
            notices(c).createNotificationChannel(new NotificationChannel(CHANNEL,"What?",NotificationManager.IMPORTANCE_HIGH));
        prefs(c).edit().putString("view",view).putString("self",self)
                .putLong("noticed",Math.max(0,latest)).putString("grant",UUID.randomUUID().toString()).apply();
        if(Build.VERSION.SDK_INT>=33&&c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
            c.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},PERMISSION);
            return true;
        }
        permission(c);
        return false;
    }
    static void permission(Context c){
        if(!prefs(c).contains("grant")||!permitted(c)){disable(c);return;}
        JobInfo job=new JobInfo.Builder(JOB,new ComponentName(c,FamilyMailJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).setPeriodic(15*60*1000L).build();
        if(jobs(c).schedule(job)!=JobScheduler.RESULT_SUCCESS)disable(c);
        else WhatListener.start(c); // Newly opted in. Stopping fast checks keeps scheduled checks.
    }

    // A tap waits for the same account to complete a foreground list request,
    // including after a cold start. Message lookup requires the signed-in player.
    static void tap(Context c,Intent intent){
        String grant=prefs(c).getString("grant",null);
        String action=intent==null?null:intent.getAction();
        if(grant==null||action==null)return;
        String prefix=OPEN+grant;
        if(action.equals(prefix)){pendingTap=grant;pendingMessage=0;return;}
        if(!action.startsWith(prefix+"."))return;
        String value=action.substring(prefix.length()+1);
        if(!value.matches("[1-9][0-9]{0,15}"))return;
        long id=Long.parseLong(value);
        if(id<=9007199254740991L){pendingTap=grant;pendingMessage=id;}
    }
    static boolean foreground(Context c,String view,String self,long latest,boolean unread,boolean inboxVisible,String raw){
        SharedPreferences p=prefs(c);
        String grant=p.getString("grant",null);
        if(grant==null)return false;
        if(!p.getString("view","").equals(view)||!p.getString("self","").equals(self)){
            disable(c);return false;
        }
        if(!permitted(c))return false;
        TreeSet<Long> ids;
        try{
            if(raw==null||"null".equals(raw)){
                ids=new TreeSet<>();
                if(unread&&latest>0&&latest<=9007199254740991L)ids.add(latest);
            }else{
                if(raw.length()>16384)return false;
                ids=validated(new JSONArray(raw));
            }
        }catch(Exception invalid){return false;}
        boolean tapped=grant.equals(pendingTap);
        if(tapped)pendingTap=null;
        // Only obsolete single-alert builds used the unqualified channel tag.
        if(inboxVisible||tapped)notices(c).cancel(CHANNEL,JOB);
        update(c,grant,ids);
        return tapped;
    }

    private static TreeSet<Long> validated(JSONArray raw) throws Exception{
        if(raw.length()>512)throw new IOException();
        TreeSet<Long> result=new TreeSet<>();
        for(int i=0;i<raw.length();i++){
            Object value=raw.get(i);
            if(!(value instanceof Number))throw new IOException();
            long id=((Number)value).longValue();
            if(id<1||id>9007199254740991L||((Number)value).doubleValue()!=id)throw new IOException();
            result.add(id);
        }
        return result;
    }

    private static Notification card(Context c,String grant,int count,long id){
        boolean summary=count>0;
        Intent intent=new Intent(c,MainActivity.class).setAction(OPEN+grant+(id==0?"":"."+id));
        Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,CHANNEL)
                :new Notification.Builder(c).setDefaults(Notification.DEFAULT_ALL).setPriority(Notification.PRIORITY_HIGH);
        PixelNotice.style(c,b,"what",count>1?count+" unread messages":"New message in What?")
                .setCategory(Notification.CATEGORY_MESSAGE).setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c,JOB,intent,PendingIntent.FLAG_IMMUTABLE));
        if(Build.VERSION.SDK_INT>=26){
            b.setGroup(CHANNEL).setGroupSummary(summary).setGroupAlertBehavior(Notification.GROUP_ALERT_CHILDREN);
            if(summary)b.setOnlyAlertOnce(true);
        }
        return b.build();
    }

    // One main-thread cursor for foreground, live and scheduled deliveries.
    // Keep the full 53-bit message number in the tag. Read receipts are separate.
    static void update(Context c,String grant,TreeSet<Long> ids){
        SharedPreferences p=prefs(c);
        if(!grant.equals(p.getString("grant",null)))return;
        if(!permitted(c)){disable(c);return;}
        long cursor=p.getLong("noticed",0);
        Set<String> before=p.getStringSet("active",Collections.emptySet());
        Set<String> active=new HashSet<>();
        // Bound the tray on a long offline catch-up. The quiet group summary
        // still counts the entire unread batch and other app channels have room.
        int left=ids.size();
        for(long id:ids){
            String tag=CHANNEL+"."+id;
            if(left--<=24&&(id>cursor||before.contains(tag)))active.add(tag);
        }
        if(active.equals(before)){
            if(ids.isEmpty())notices(c).cancel(CHANNEL,JOB);
            return;
        }
        for(String tag:before)if(!active.contains(tag))notices(c).cancel(tag,JOB);
        if(Build.VERSION.SDK_INT>=26&&!active.isEmpty())
            notices(c).notify(CHANNEL,JOB,card(c,grant,ids.size(),0));
        else notices(c).cancel(CHANNEL,JOB);
        for(long id:ids.tailSet(cursor,false)){
            String tag=CHANNEL+"."+id;
            if(active.contains(tag))notices(c).notify(tag,JOB,card(c,grant,0,id));
        }
        p.edit().putStringSet("active",active)
                .putLong("noticed",ids.isEmpty()?cursor:Math.max(cursor,ids.last())).apply();
    }
    static void identityChanged(Context c){
        String[] view=prefs(c).getString("view","").split("[.]");
        if(view.length==5&&PorchNative.whatKey(c,view[2],view[4])==null)disable(c);
    }
    boolean start(JobParameters params){
        SharedPreferences p=prefs(service);
        String grant=p.getString("grant",null);
        if(grant==null||!permitted(service)){disable(service);return false;}
        if(WhatListener.listening()||WhatListener.visible)return false;
        running=params;
        new Thread(()->poll(params,grant),"ancestral-what").start();
        return true;
    }
    void stop(JobParameters params){if(running==params)running=null;}
    private boolean current(JobParameters params,String grant){
        return running==params&&grant.equals(prefs(service).getString("grant",null))&&permitted(service);
    }
    private static JSONObject request(JSONObject body) throws Exception{
        byte[] data=body.toString().getBytes(StandardCharsets.UTF_8);
        HttpsURLConnection c=PorchNative.connection(data.length);
        try{
            try(OutputStream out=c.getOutputStream()){out.write(data);}
            int code=c.getResponseCode();
            if(code==401||code==403||code==410)throw new SecurityException();
            if(code!=200)throw new IOException();
            ByteArrayOutputStream bytes=new ByteArrayOutputStream();
            try(InputStream in=c.getInputStream()){
                byte[] buf=new byte[4096];
                for(int n;(n=in.read(buf))!=-1;){
                    if(bytes.size()+n>768*1024)throw new IOException();
                    bytes.write(buf,0,n);
                }
            }
            return new JSONObject(bytes.toString("UTF-8"));
        }finally{c.disconnect();}
    }

    // Check the account generation and the actual message payloads. A count,
    // snippet, missing body or a response for a different player cannot ACK.
    static JSONArray delivered(JSONObject list,String self) throws Exception{
        if(!self.equals(list.getString("self")))throw new SecurityException();
        JSONArray batch=list.getJSONArray("pending"),ids=new JSONArray();
        if(batch.length()>28)throw new IOException();
        for(int i=0;i<batch.length();i++){
            JSONObject m=batch.getJSONObject(i);
            long id=m.getLong("id");
            String sender=m.getString("sender");
            if(id<1||id>9007199254740991L||!(m.get("id") instanceof Number)||m.getDouble("id")!=id
                    ||self.equals(sender)||!sender.matches(HEX)||m.getLong("at")<=0||m.getString("room").isEmpty()
                    ||!(m.get("body") instanceof String)||m.getString("body").trim().isEmpty()
                    ||m.getString("body").length()>4096)throw new IOException();
            ids.put(id);
        }
        return ids;
    }
    static TreeSet<Long> incoming(JSONObject list,String self,JSONArray pending) throws Exception{
        if(!self.equals(list.getString("self")))throw new SecurityException();
        if(list.has("unreadIds"))return validated(list.getJSONArray("unreadIds"));
        // During rollout an older server only offers undelivered messages
        // and the last sender in each chat. Merge both before acknowledging.
        TreeSet<Long> ids=validated(pending);
        JSONArray threads=list.getJSONArray("threads");
        for(int i=0;i<threads.length();i++){
            JSONObject t=threads.getJSONObject(i);
            if(t.getInt("unread")<=0||self.equals(t.getString("sender")))continue;
            long id=t.getLong("latest");
            if(id<1||id>9007199254740991L||!t.getString("sender").matches(HEX))throw new IOException();
            ids.add(id);
        }
        return ids;
    }

    interface Active { boolean current(); }
    // Live and scheduled delivery use the same validation. A failed delivery
    // receipt can be retried independently of an already confirmed arrival.
    static TreeSet<Long> check(Context c,String grant,Active active) throws Exception{
        SharedPreferences p=prefs(c);
        String[] view=p.getString("view","").split("[.]");
        if(view.length!=5||!grant.equals(p.getString("grant",null)))return null;
        String key=PorchNative.whatKey(c,view[2],view[4]),self=p.getString("self","");
        if(key==null)throw new IOException();
        String tab=UUID.randomUUID().toString().replace("-","").substring(0,24);
        JSONObject packet=new JSONObject().put("id",view[1]).put("key",key).put("session",tab)
                .put("as",view[2]).put("accountId",view[3]).put("family",true);
        TreeSet<Long> batch=null;
        for(int page=0;page<4&&active.current();page++){
            JSONObject list=request(packet.put("op","what-list").put("alertsOnly",true));
            JSONArray ids=delivered(list,self);
            TreeSet<Long> pageIds=incoming(list,self,ids);
            if(batch==null||list.has("unreadIds"))batch=pageIds;
            else batch.addAll(pageIds);
            if(!active.current()||!key.equals(PorchNative.whatKey(c,view[2],view[4])))return null;
            if(ids.length()==0)break;
            JSONObject ack=new JSONObject(packet.toString()).put("op","what-ack").put("ids",ids).put("read",false);
            try{if(!request(ack).optBoolean("ok")||ids.length()<28)break;}
            catch(IOException unavailable){break;}
        }
        return batch;
    }
    private void poll(JobParameters params,String grant){
        TreeSet<Long> batch=null;
        boolean rejected=false;
        try{batch=check(service,grant,()->current(params,grant));}
        catch(SecurityException denied){rejected=true;}
        catch(Exception offline){/* Retry during the next scheduled window. */}
        final TreeSet<Long> ids=batch;
        final boolean revoked=rejected;
        new Handler(Looper.getMainLooper()).post(()->{
            if(running!=params)return;
            running=null;
            try{
                if(!grant.equals(prefs(service).getString("grant",null)))return;
                if(revoked||!permitted(service)){disable(service);return;}
                if(ids!=null&&!WhatListener.visible)update(service,grant,ids);
            }catch(SecurityException denied){disable(service);}
            finally{service.jobFinished(params,false);}
        });
    }
}
