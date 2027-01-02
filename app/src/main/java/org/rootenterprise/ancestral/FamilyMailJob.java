package org.rootenterprise.ancestral;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/** Optional mailbox wakeups. Never put the device credential in a JobInfo,
 * Intent or notification. Family letters only fetch counts. What? delivery
 * uses a separate opt-in and verifies the complete incoming messages. */
public final class FamilyMailJob extends JobService {
    static final String OPEN="org.rootenterprise.ancestral.FAMILY_MAIL";
    static final int PERMISSION=1938;
    private static final String CHANNEL="family-mail";
    private static final int JOB=1939;
    private static final long INTERVAL=15*60*1000L;
    private final Handler main=new Handler(Looper.getMainLooper());
    private JobParameters running;
    private final WhatAlerts what=new WhatAlerts(this);

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(CHANNEL,MODE_PRIVATE);
    }

    private static boolean allowed(Context c) {return allowed(c,CHANNEL);}
    static boolean allowed(Context c,String channel) {
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        if(nm==null || (Build.VERSION.SDK_INT>=33 &&
                c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)
                || (Build.VERSION.SDK_INT>=24 && !nm.areNotificationsEnabled()))return false;
        if(Build.VERSION.SDK_INT<26)return true;
        NotificationChannel ch=nm.getNotificationChannel(channel);
        return ch!=null && ch.getImportance()!=NotificationManager.IMPORTANCE_NONE;
    }

    private static boolean scheduled(Context c) {
        for(JobInfo job:c.getSystemService(JobScheduler.class).getAllPendingJobs())
            if(job.getId()==JOB)return true;
        return false;
    }

    private static void disable(Context c) {
        prefs(c).edit().clear().apply();
        c.getSystemService(JobScheduler.class).cancel(JOB);
        c.getSystemService(NotificationManager.class).cancel(CHANNEL,JOB);
    }

    static final class Bridge {
        private final MainActivity host;
        private final WebView web;
        private boolean asking;
        Bridge(MainActivity host,WebView web){this.host=host;this.web=web;}

        private boolean active(){
            return !host.isDestroyed()&&!host.isFinishing()&&LocalAssets.HOME.equals(web.getUrl());
        }

        @JavascriptInterface public boolean enabled(){
            try{return prefs(host).contains("key")&&allowed(host)&&scheduled(host);}
            catch(RuntimeException unavailable){return false;}
        }

        @JavascriptInterface public boolean whatEnabled(String view){
            try{return WhatAlerts.enabled(host,view);}
            catch(RuntimeException unavailable){return false;}
        }
        @JavascriptInterface public void whatConfigure(String view,String self,long latest){
            host.runOnUiThread(()->{
                if(!active())return;
                try{if(WhatAlerts.configure(host,view,self,latest))return;}
                catch(RuntimeException unavailable){WhatAlerts.disable(host);}
                whatChanged();
            });
        }
        @JavascriptInterface public boolean whatFastEnabled(String view){
            return whatEnabled(view)&&WhatListener.requested(host);
        }
        @JavascriptInterface public void whatFast(String view,boolean enable){
            host.runOnUiThread(()->{
                if(!active()||!whatEnabled(view))return;
                if(enable)WhatListener.start(host);
                else WhatListener.stop(host);
                whatChanged();
            });
        }
        void whatPermission(){
            try{WhatAlerts.permission(host);}
            catch(RuntimeException unavailable){WhatAlerts.disable(host);}
            whatChanged();
        }
        private void whatChanged(){
            if(active())web.evaluateJavascript("window.dispatchEvent(new Event('ancestral-what-alerts'))",null);
        }
        @JavascriptInterface public void whatRefresh(String view,String self,long latest,boolean unread,boolean inboxVisible,String ids){
            host.runOnUiThread(()->{
                if(!active())return;
                try{
                    if(WhatAlerts.foreground(host,view,self,latest,unread,inboxVisible,ids))
                        web.evaluateJavascript("window.FarmWhat?.openAlert("+JSONObject.quote(view)+","+WhatAlerts.openedMessage()+")",null);
                }catch(RuntimeException unavailable){WhatAlerts.disable(host);}
            });
        }

        @JavascriptInterface public void configure(String key,long lastRead,boolean enable){
            host.runOnUiThread(()->{
                if(!active())return;
                try{
                    if(!enable||key==null||!key.matches("[0-9a-f]{64}")||lastRead<0){
                        disable(host);
                        changed();
                        return;
                    }
                    SharedPreferences saved=prefs(host);
                    boolean newlyEnabled=!key.equals(saved.getString("key",null));
                    if(newlyEnabled)disable(host);
                    long old=saved.getLong("read",0);
                    saved.edit().putString("key",key).putLong("read",Math.max(old,lastRead)).apply();
                    NotificationManager nm=host.getSystemService(NotificationManager.class);
                    if(lastRead>=saved.getLong("notified",0))nm.cancel(CHANNEL,JOB);
                    if(asking)return;
                    if(Build.VERSION.SDK_INT>=26)
                        nm.createNotificationChannel(new NotificationChannel(CHANNEL,"Ancestral mail",
                                NotificationManager.IMPORTANCE_DEFAULT));
                    if(newlyEnabled&&Build.VERSION.SDK_INT>=33&&
                            host.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
                        asking=true;
                        host.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},PERMISSION);
                    }else permissionResult();
                }catch(RuntimeException error){
                    asking=false;
                    disable(host);
                    changed();
                }
            });
        }

        void permissionResult(){
            asking=false;
            try{
                if(!prefs(host).contains("key")||!allowed(host))disable(host);
                else if(!scheduled(host)){
                    JobInfo info=new JobInfo.Builder(JOB,new ComponentName(host,FamilyMailJob.class))
                            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                            .setPersisted(true).setPeriodic(INTERVAL).build();
                    if(host.getSystemService(JobScheduler.class).schedule(info)!=JobScheduler.RESULT_SUCCESS)
                        disable(host);
                }
            }catch(RuntimeException error){disable(host);}
            changed();
        }

        private void changed(){
            if(active())web.evaluateJavascript("window.dispatchEvent(new Event('ancestral-mail-change'))",null);
        }
    }

    @Override public boolean onStartJob(JobParameters params){
        if(params.getJobId()==WhatAlerts.JOB)return what.start(params);
        SharedPreferences saved=prefs(this);
        String key=saved.getString("key",null);
        if(key==null||!allowed(this)){disable(this);return false;}
        long since=saved.getLong("read",0);
        running=params;
        new Thread(()->check(params,key,since),"ancestral-mail-count").start();
        return true;
    }

    @Override public boolean onStopJob(JobParameters params){
        if(params.getJobId()==WhatAlerts.JOB){what.stop(params);return false;}
        if(running==params)running=null;
        return false; // periodic, wait for the next allowed window
    }

    private void check(JobParameters params,String key,long since){
        HttpsURLConnection c=null;
        int status=0;
        long seq=0;
        boolean unread=false;
        try{
            byte[] body=new JSONObject().put("id","00000000000000000000000000000000")
                    .put("op","mail-sync").put("onlyCount",true).put("key",key)
                    .put("since",since).toString().getBytes(StandardCharsets.UTF_8);
            c=PorchNative.connection(body.length);
            try(OutputStream out=c.getOutputStream()){out.write(body);}
            status=c.getResponseCode();
            if(status==200){
                ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                try(InputStream in=c.getInputStream()){
                    byte[] buf=new byte[512];
                    for(int n;(n=in.read(buf))!=-1;){
                        if(bytes.size()+n>1024)throw new java.io.IOException();
                        bytes.write(buf,0,n);
                    }
                }
                JSONObject response=new JSONObject(bytes.toString("UTF-8"));
                seq=response.getLong("seq");
                unread=response.getInt("unread")>0;
            }
        }catch(Exception offline){status=0;}
        finally{if(c!=null)c.disconnect();}
        final long latest=seq;
        final boolean hasMail=unread;
        final int code=status;
        main.post(()->{
            if(running!=params)return;
            running=null;
            try{
                SharedPreferences saved=prefs(this);
                if(!key.equals(saved.getString("key",null)))return;
                if(code==401||code==403||!allowed(this)){disable(this);return;}
                if(code!=200)return;
                NotificationManager nm=getSystemService(NotificationManager.class);
                if(!hasMail||latest<=saved.getLong("read",0)){
                    nm.cancel(CHANNEL,JOB);
                }else if(latest>saved.getLong("notified",0)){
                    post(nm);
                    saved.edit().putLong("notified",latest).apply();
                }
            }catch(SecurityException revoked){disable(this);}
            finally{jobFinished(params,false);}
        });
    }

    private void post(NotificationManager nm){
        Intent intent=new Intent(this,MainActivity.class).setAction(OPEN);
        Notification.Builder notice=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL)
                :new Notification.Builder(this).setDefaults(Notification.DEFAULT_ALL);
        PixelNotice.style(this,notice,"family","You have new mail.")
                .setCategory(Notification.CATEGORY_MESSAGE).setVisibility(Notification.VISIBILITY_SECRET)
                .setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(this,JOB,intent,PendingIntent.FLAG_IMMUTABLE));
        nm.notify(CHANNEL,JOB,notice.build());
    }
}
