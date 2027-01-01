package org.rootenterprise.ancestral;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import java.util.TreeSet;

/** Explicit faster delivery for What? The quiet status card is independent
 * of message alerts. Stopping it leaves Android's scheduled checks intact. */
public final class WhatListener extends Service {
    private static final String CHANNEL="what-listening";
    private static final int STATUS=1944;
    private static final String STOP=CHANNEL+".stop";
    private static WhatListener live;
    static volatile boolean visible;
    private final Handler main=new Handler(Looper.getMainLooper());
    private volatile String grant;
    private static final long INTERVAL=5000;
    private long delay=INTERVAL;
    private final Runnable next=this::check;

    static boolean listening(){return live!=null;}
    static boolean requested(Context c){return WhatAlerts.prefs(c).getBoolean("fast",false);}
    static void start(Context c){
        if(!WhatAlerts.permitted(c)||!WhatAlerts.prefs(c).contains("grant"))return;
        WhatAlerts.prefs(c).edit().putBoolean("fast",true).apply();
        if(live!=null)return;
        try{
            Intent i=new Intent(c,WhatListener.class);
            if(Build.VERSION.SDK_INT>=26)c.startForegroundService(i);
            else c.startService(i);
        }catch(RuntimeException blocked){stop(c);}
    }
    static void stop(Context c){
        WhatAlerts.prefs(c).edit().remove("fast").apply();
        if(live!=null){
            live.grant=null;
            live.main.removeCallbacks(live.next);
            live.stopForeground(true);
            live.stopSelf();
            live=null;
        }
    }
    @Override public int onStartCommand(Intent intent,int flags,int startId){
        String token=WhatAlerts.prefs(this).getString("grant",null);
        if(token==null||!requested(this)||!WhatAlerts.permitted(this)||
                (intent!=null&&(STOP+token).equals(intent.getAction()))){
            stop(this);stopSelf();return START_NOT_STICKY;
        }
        if(token.equals(grant))return START_STICKY;
        try{
            Notification.Builder b;
            if(Build.VERSION.SDK_INT>=26){
                getSystemService(NotificationManager.class).createNotificationChannel(
                    new NotificationChannel(CHANNEL,"What? background status",NotificationManager.IMPORTANCE_LOW));
                b=new Notification.Builder(this,CHANNEL);
            }else b=new Notification.Builder(this).setPriority(Notification.PRIORITY_LOW);
            PendingIntent end=PendingIntent.getService(this,STATUS,
                new Intent(this,WhatListener.class).setAction(STOP+token),PendingIntent.FLAG_IMMUTABLE);
            PendingIntent open=PendingIntent.getActivity(this,STATUS,
                new Intent(this,MainActivity.class).setAction(Intent.ACTION_MAIN),PendingIntent.FLAG_IMMUTABLE);
            int icon=getResources().getIdentifier("notice_what","drawable",getPackageName());
            Notification status=b.setSmallIcon(icon!=0?icon:android.R.drawable.stat_notify_chat)
                .setColor(0xff087e56).setContentTitle("What?").setContentText("Checking for messages more often")
                .setContentIntent(open).addAction(android.R.drawable.ic_delete,"Stop fast checks",end)
                .setOnlyAlertOnce(true).setShowWhen(false).setOngoing(true)
                .setVisibility(Notification.VISIBILITY_SECRET).build();
            if(Build.VERSION.SDK_INT>=34)startForeground(STATUS,status,ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING);
            else startForeground(STATUS,status);
            live=this;grant=token;
            main.post(next);
        }catch(RuntimeException blocked){stop(this);stopSelf();}
        return START_STICKY;
    }
    private void check(){
        String token=grant;
        if(token==null||!token.equals(WhatAlerts.prefs(this).getString("grant",null)))return;
        if(!WhatAlerts.permitted(this)){WhatAlerts.disable(this);return;}
        // While playing the normal in-game sync drives notifications.
        if(visible){main.postDelayed(next,5000);return;}
        new Thread(()->{
            TreeSet<Long> result=null;
            boolean rejected=false;
            try{result=WhatAlerts.check(this,token,()->token.equals(grant)&&!visible);}
            catch(SecurityException denied){rejected=true;}
            catch(Exception offline){/* Back off until the connection recovers. */}
            final TreeSet<Long> ids=result;
            final boolean revoked=rejected;
            main.post(()->{
                if(!token.equals(grant)||!token.equals(WhatAlerts.prefs(this).getString("grant",null)))return;
                try{
                    if(revoked){WhatAlerts.disable(this);return;}
                    if(ids!=null&&!visible)WhatAlerts.update(this,token,ids);
                    delay=ids==null&&!visible?Math.min(300000,delay*2):INTERVAL;
                    if(token.equals(grant))main.postDelayed(next,delay);
                }catch(RuntimeException unavailable){stop(this);}
            });
        },"ancestral-what-live").start();
    }
    @Override public void onDestroy(){
        if(live==this)live=null;
        grant=null;
        main.removeCallbacks(next);
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent intent){return null;}
}
