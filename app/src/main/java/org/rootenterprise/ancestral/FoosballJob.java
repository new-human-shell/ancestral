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

/** Active play supplies immediate alerts. Android may also check the current
 * invitation in its own background windows. Jobs and intents never carry keys. */
public final class FoosballJob extends JobService {
    static final int PERMISSION=1940;
    private static final int JOB=1941;
    private static final String CHANNEL="foosball";
    private static final String OPEN="org.rootenterprise.ancestral.FOOSBALL.";
    private static final String FAMILY="00000000000000000000000000000000";
    private static final String HEX="[0-9a-f]{32}";
    private final Handler main=new Handler(Looper.getMainLooper());
    private JobParameters running;

    private static SharedPreferences prefs(Context c){
        return c.getSharedPreferences(CHANNEL,MODE_PRIVATE);
    }

    private static boolean permitted(Context c){
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        if(nm==null||Build.VERSION.SDK_INT>=33&&
                c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED||
                Build.VERSION.SDK_INT>=24&&!nm.areNotificationsEnabled())return false;
        if(Build.VERSION.SDK_INT<26)return true;
        NotificationChannel channel=nm.getNotificationChannel(CHANNEL);
        return channel!=null&&channel.getImportance()!=NotificationManager.IMPORTANCE_NONE;
    }

    private static void disable(Context c){
        prefs(c).edit().clear().apply();
        c.getSystemService(JobScheduler.class).cancel(JOB);
        c.getSystemService(NotificationManager.class).cancel(CHANNEL,JOB);
    }

    // An immutable action identifies this invitation only. A replaced, cleared
    // or cancelled notification cannot enter another game on a later tap.
    static String openId(Context c,Intent intent){
        String action=intent.getAction();
        if(action==null||!action.startsWith(OPEN))return null;
        String id=action.substring(OPEN.length());
        return current(c,id)?id:null;
    }

    static boolean current(Context c,String id){
        return id!=null&&id.matches(HEX)&&("invite:"+id).equals(prefs(c).getString("last",""));
    }

    private static void display(Context c,String id,String kind,String game){
        if(id==null||!id.matches(HEX))return;
        SharedPreferences saved=prefs(c);
        if(!saved.contains("key"))return;
        String previous=saved.getString("last","");
        if("clear".equals(kind)){
            if(previous.endsWith(":"+id)){
                c.getSystemService(NotificationManager.class).cancel(CHANNEL,JOB);
                saved.edit().putString("last","clear:"+id).apply();
            }
            return;
        }
        boolean invite="invite".equals(kind);
        if(!invite&&!"cancel".equals(kind))return;
        if(previous.equals(kind+":"+id)||invite&&previous.endsWith(":"+id))return;
        if(!permitted(c)){disable(c);return;}
        String body;
        if("tilt".equals(game)){
            body=invite?"You’ve been invited to dance at Tilt.":"That Tilt dance invitation ended. Maybe next time.";
        }else if("abc".equals(game)){
            body=invite?"You’ve been invited to play ABC House.":"That ABC House invitation ended. Maybe next time.";
        }else{
            body=invite?"You’ve been invited to play foosball.":"Sorry, they walked away. Maybe next time.";
        }
        Intent intent=new Intent(c,MainActivity.class).setAction(OPEN+(invite?id:"cancel"));
        Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,CHANNEL)
                :new Notification.Builder(c).setDefaults(Notification.DEFAULT_ALL);
        b.setSmallIcon(android.R.drawable.stat_notify_chat)
            .setContentTitle("Ancestral").setContentText(body).setStyle(new Notification.BigTextStyle().bigText(body))
            .setCategory(Notification.CATEGORY_MESSAGE).setVisibility(Notification.VISIBILITY_PRIVATE)
            .setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(c,JOB,intent,PendingIntent.FLAG_IMMUTABLE));
        c.getSystemService(NotificationManager.class).notify(CHANNEL,JOB,b.build());
        saved.edit().putString("last",kind+":"+id).apply();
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
            try{return prefs(host).contains("key")&&permitted(host);}
            catch(RuntimeException unavailable){return false;}
        }

        @JavascriptInterface public void configure(String key,boolean enable,String room){
            host.runOnUiThread(()->{
                if(!active())return;
                try{
                    if(!enable||key==null||!key.matches("[0-9a-f]{64}")||
                            room==null||!("family".equals(room)||room.matches(HEX))){
                        disable(host);changed();return;
                    }
                    SharedPreferences saved=prefs(host);
                    if(!key.equals(saved.getString("key",""))||!room.equals(saved.getString("room","")))disable(host);
                    saved.edit().putString("key",key).putString("room",room).apply();
                    if(asking)return;
                    if(Build.VERSION.SDK_INT>=26)host.getSystemService(NotificationManager.class)
                            .createNotificationChannel(new NotificationChannel(CHANNEL,"Game invitations",
                                    NotificationManager.IMPORTANCE_HIGH));
                    if(Build.VERSION.SDK_INT>=33&&host.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                            !=PackageManager.PERMISSION_GRANTED){
                        asking=true;
                        host.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},PERMISSION);
                    }else permissionResult();
                }catch(RuntimeException unavailable){asking=false;disable(host);changed();}
            });
        }

        void permissionResult(){
            asking=false;
            try{
                if(!prefs(host).contains("key")||!permitted(host)){disable(host);return;}
                JobScheduler jobs=host.getSystemService(JobScheduler.class);
                for(JobInfo job:jobs.getAllPendingJobs())if(job.getId()==JOB)return;
                JobInfo info=new JobInfo.Builder(JOB,new ComponentName(host,FoosballJob.class))
                        .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                        .setPersisted(true).setPeriodic(15*60*1000L).build();
                if(jobs.schedule(info)!=JobScheduler.RESULT_SUCCESS)disable(host);
            }catch(RuntimeException unavailable){disable(host);}
            finally{changed();}
        }

        @JavascriptInterface public void notify(String id,String kind){
            host.runOnUiThread(()->{
                if(!active()||asking)return;
                String game="";
                if("abc-invite".equals(kind)||"abc-cancel".equals(kind))game="abc";
                else if("tilt-invite".equals(kind)||"tilt-cancel".equals(kind))game="tilt";
                try{display(host,id,game.isEmpty()?kind:kind.substring(game.length()+1),game);}
                catch(SecurityException revoked){disable(host);changed();}
            });
        }

        private void changed(){
            if(active())web.evaluateJavascript("window.dispatchEvent(new Event('ancestral-foosball-change'))",null);
        }
    }

    @Override public boolean onStartJob(JobParameters params){
        SharedPreferences saved=prefs(this);
        String key=saved.getString("key",null),room=saved.getString("room",null);
        if(key==null||room==null||!permitted(this)){disable(this);return false;}
        String last=saved.getString("last","");
        running=params;
        new Thread(()->check(params,key,room,last),"ancestral-foosball").start();
        return true;
    }

    @Override public boolean onStopJob(JobParameters params){
        if(running==params)running=null;
        return false;
    }

    private void check(JobParameters params,String key,String room,String last){
        HttpsURLConnection connection=null;
        int status=0;
        JSONObject result=null;
        try{
            boolean family="family".equals(room);
            byte[] body=new JSONObject().put("id",family?FAMILY:room).put("family",family)
                    .put("op","foosball-alert").put("key",key).toString().getBytes(StandardCharsets.UTF_8);
            connection=PorchNative.connection(body.length);
            try(OutputStream out=connection.getOutputStream()){out.write(body);}
            status=connection.getResponseCode();
            if(status==200){
                ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                try(InputStream in=connection.getInputStream()){
                    byte[] buf=new byte[512];
                    for(int n;(n=in.read(buf))!=-1;){
                        if(bytes.size()+n>2048)throw new java.io.IOException();
                        bytes.write(buf,0,n);
                    }
                }
                result=new JSONObject(bytes.toString("UTF-8"));
            }
        }catch(Exception offline){status=0;}
        finally{if(connection!=null)connection.disconnect();}
        final int code=status;
        final JSONObject response=result;
        main.post(()->{
            if(running!=params)return;
            running=null;
            try{
                SharedPreferences saved=prefs(this);
                if(!key.equals(saved.getString("key",null))||!room.equals(saved.getString("room",null)))return;
                if(code==401||code==403||code==410||!permitted(this)){disable(this);return;}
                if(response==null||!last.equals(saved.getString("last","")))return;
                JSONObject alert=response.optJSONObject("alert");
                if(alert!=null)display(this,alert.optString("id"),alert.optString("kind"),alert.optString("game"));
                else if(response.has("alert")&&response.isNull("alert")&&last.startsWith("invite:"))
                    display(this,last.substring(7),"clear","");
            }catch(SecurityException revoked){disable(this);}
            finally{jobFinished(params,false);}
        });
    }
}
