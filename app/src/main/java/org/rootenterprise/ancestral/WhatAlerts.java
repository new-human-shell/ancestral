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
    WhatAlerts(FamilyMailJob host){service=host;}

    private static SharedPreferences prefs(Context c){return c.getSharedPreferences(CHANNEL,Context.MODE_PRIVATE);}
    private static NotificationManager notices(Context c){return c.getSystemService(NotificationManager.class);}
    private static JobScheduler jobs(Context c){return c.getSystemService(JobScheduler.class);}
    private static boolean permitted(Context c){return FamilyMailJob.allowed(c,CHANNEL);}
    static boolean enabled(Context c,String view){
        if(view==null||!view.equals(prefs(c).getString("view",null))||!permitted(c))return false;
        for(JobInfo job:jobs(c).getAllPendingJobs())if(job.getId()==JOB)return true;
        return false;
    }
    static void disable(Context c){
        pendingTap=null;
        prefs(c).edit().clear().apply();
        notices(c).cancel(CHANNEL,JOB);
        jobs(c).cancel(JOB);
    }
    static void configure(MainActivity c,String view,String self){
        disable(c);
        if(view==null||self==null||!view.matches(VIEW)||!self.matches(HEX))return;
        String[] identity=view.split("[.]");
        if(PorchNative.whatKey(c,identity[2],identity[4])==null)return;
        if(Build.VERSION.SDK_INT>=26)
            notices(c).createNotificationChannel(new NotificationChannel(CHANNEL,"What?",NotificationManager.IMPORTANCE_DEFAULT));
        prefs(c).edit().putString("view",view).putString("self",self)
                .putString("grant",UUID.randomUUID().toString()).apply();
        if(Build.VERSION.SDK_INT>=33&&c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)
            c.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},PERMISSION);
        else permission(c);
    }
    static void permission(Context c){
        if(!prefs(c).contains("grant")||!permitted(c)){disable(c);return;}
        JobInfo job=new JobInfo.Builder(JOB,new ComponentName(c,FamilyMailJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).setPeriodic(15*60*1000L).build();
        if(jobs(c).schedule(job)!=JobScheduler.RESULT_SUCCESS)disable(c);
    }

    // A tap waits for the same account to complete a foreground list request,
    // including after a cold start. It opens the inbox, never a read receipt.
    static void tap(Context c,Intent intent){
        String grant=prefs(c).getString("grant",null);
        if(grant!=null&&intent!=null&&(OPEN+grant).equals(intent.getAction()))pendingTap=grant;
    }
    static boolean foreground(Context c,String view,String self,long latest,boolean unread){
        SharedPreferences p=prefs(c);
        String grant=p.getString("grant",null);
        if(grant==null)return false;
        if(!p.getString("view","").equals(view)||!p.getString("self","").equals(self)||!permitted(c)){
            disable(c);return false;
        }
        if(latest>p.getLong("noticed",0))p.edit().putLong("noticed",latest).apply();
        if(!unread)notices(c).cancel(CHANNEL,JOB);
        if(!grant.equals(pendingTap))return false;
        pendingTap=null;return true;
    }
    boolean start(JobParameters params){
        SharedPreferences p=prefs(service);
        String grant=p.getString("grant",null);
        if(grant==null||!permitted(service)){disable(service);return false;}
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
    private void poll(JobParameters params,String grant){
        boolean revoked=false;
        long newest=-1;
        try{
            SharedPreferences p=prefs(service);
            String[] view=p.getString("view","").split("\\.");
            String key=PorchNative.whatKey(service,view[2],view[4]),self=p.getString("self","");
            if(key==null)throw new IOException();
            String tab=UUID.randomUUID().toString().replace("-","").substring(0,24);
            JSONObject packet=new JSONObject().put("id",view[1]).put("key",key).put("session",tab)
                    .put("as",view[2]).put("accountId",view[3]).put("family",true);
            for(int page=0;page<4&&current(params,grant);page++){
                JSONObject list=request(packet.put("op","what-list"));
                JSONArray ids=delivered(list,self);
                JSONArray threads=list.getJSONArray("threads");
                long top=0;
                for(int i=0;i<threads.length();i++){
                    JSONObject thread=threads.getJSONObject(i);
                    if(thread.getInt("unread")>0)top=Math.max(top,thread.getLong("latest"));
                }
                newest=top;
                if(ids.length()==0||!current(params,grant)||!key.equals(PorchNative.whatKey(service,view[2],view[4])))break;
                JSONObject ack=new JSONObject(packet.toString()).put("op","what-ack").put("ids",ids).put("read",false);
                if(!request(ack).optBoolean("ok")||ids.length()<28)break;
            }
        }catch(SecurityException denied){revoked=true;}
        catch(Exception offline){/* Retry during the next scheduled window. */}
        final long latest=newest;
        final boolean invalid=revoked;
        new Handler(Looper.getMainLooper()).post(()->{
            if(running!=params)return;
            running=null;
            try{
                SharedPreferences p=prefs(service);
                if(!grant.equals(p.getString("grant",null)))return;
                if(invalid||!permitted(service)){disable(service);return;}
                if(latest==0)notices(service).cancel(CHANNEL,JOB);
                if(latest>p.getLong("noticed",0)){
                    Intent intent=new Intent(service,MainActivity.class).setAction(OPEN+grant);
                    Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(service,CHANNEL)
                            :new Notification.Builder(service).setDefaults(Notification.DEFAULT_ALL);
                    b.setSmallIcon(android.R.drawable.stat_notify_chat).setContentTitle("What?")
                            .setContentText("You have new messages.").setVisibility(Notification.VISIBILITY_SECRET)
                            .setCategory(Notification.CATEGORY_MESSAGE).setAutoCancel(true)
                            .setContentIntent(PendingIntent.getActivity(service,JOB,intent,PendingIntent.FLAG_IMMUTABLE));
                    notices(service).notify(CHANNEL,JOB,b.build());
                    p.edit().putLong("noticed",latest).apply();
                }
            }catch(SecurityException denied){disable(service);}
            finally{service.jobFinished(params,false);}
        });
    }
}
