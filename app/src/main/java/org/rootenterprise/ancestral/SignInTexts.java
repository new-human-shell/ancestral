package org.rootenterprise.ancestral;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.SystemClock;
import android.telephony.SmsManager;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/** An organizer can let one phone send Ancestral links. The server validates
 * the organizer and claims each request once. No SMS body comes from the web. */
public final class SignInTexts extends Service {
    static final int PERMISSION=1951;
    private static final int NOTICE=1952;
    private static final String CHANNEL="ancestral.signin.texts", STOP=CHANNEL+".stop";
    private static final String PREFIX="Ancestral: Open only if you asked. Expires in 15 min. https://ld0.org/ancestral/verify/#";
    private static volatile SignInTexts live;
    private static String asking;
    private static WeakReference<PorchNative> observer=new WeakReference<>(null);
    private final Handler main=new Handler(Looper.getMainLooper());
    private Thread worker;
    private volatile Receipt awaiting;
    private volatile String key;

    private static SharedPreferences prefs(Context c){return c.getSharedPreferences(CHANNEL,MODE_PRIVATE);}
    private static boolean allowed(Context c){
        return c.checkSelfPermission(Manifest.permission.SEND_SMS)==PackageManager.PERMISSION_GRANTED;
    }
    static boolean enabled(Context c){return prefs(c).contains("slot")&&allowed(c);}
    static boolean asked(Context c){return prefs(c).getBoolean("asked",false);}
    private static void changed(boolean enabled){
        PorchNative bridge=observer.get();
        if(bridge!=null)bridge.textsChanged(enabled);
    }

    // All switch, permission and service lifecycle transitions run on the main thread.
    static void configure(Activity host,String slot){
        if(slot==null){disable(host);return;}
        if(asking!=null)return;
        asking=slot;
        prefs(host).edit().putBoolean("asked",true).apply();
        try{
            if(!host.getPackageManager().hasSystemFeature(Build.VERSION.SDK_INT>=33?
                PackageManager.FEATURE_TELEPHONY_MESSAGING:PackageManager.FEATURE_TELEPHONY)){
                disable(host);return;
            }
            ArrayList<String> permissions=new ArrayList<>();
            if(!allowed(host))permissions.add(Manifest.permission.SEND_SMS);
            if(Build.VERSION.SDK_INT>=33&&host.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                    !=PackageManager.PERMISSION_GRANTED)permissions.add(Manifest.permission.POST_NOTIFICATIONS);
            if(permissions.isEmpty())permissionResult(host);
            else host.requestPermissions(permissions.toArray(new String[0]),PERMISSION);
        }catch(RuntimeException denied){disable(host);}
    }

    static void permissionResult(Context c){
        String slot=asking;
        asking=null;
        if(slot==null)return;
        if(!allowed(c)||PorchNative.organizerKey(c,slot)==null){disable(c);return;}
        prefs(c).edit().putString("slot",slot).apply();
        start(c);
    }

    static void resume(Context c,PorchNative bridge){
        observer=new WeakReference<>(bridge);
        if(!prefs(c).contains("slot"))return;
        if(!allowed(c))disable(c);
        else if(live==null)start(c);
    }

    private static void start(Context c){
        try{
            Intent intent=new Intent(c,SignInTexts.class);
            if(Build.VERSION.SDK_INT>=26)c.startForegroundService(intent);
            else c.startService(intent);
        }catch(RuntimeException blocked){disable(c);}
    }

    private static void disable(Context c){
        asking=null;
        prefs(c).edit().putBoolean("asked",true).remove("slot").apply();
        SignInTexts service=live;
        if(service!=null){
            live=null;
            if(service.worker!=null)service.worker.interrupt();
            String oldKey=service.key;
            if(oldKey!=null)new Thread(()->{
                try{post(oldKey,"stop",null,false);}catch(Exception ignored){}
            },"Ancestral-text-stop").start();
        }
        c.stopService(new Intent(c,SignInTexts.class));
        changed(false);
    }

    @Override public int onStartCommand(Intent intent,int flags,int startId){
        if(intent!=null&&STOP.equals(intent.getAction())||!enabled(this)){
            disable(this);stopSelf();return START_NOT_STICKY;
        }
        try{
            Notification.Builder builder;
            if(Build.VERSION.SDK_INT>=26){
                getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(
                    CHANNEL,"Sign-in texts",NotificationManager.IMPORTANCE_LOW));
                builder=new Notification.Builder(this,CHANNEL);
            }else builder=new Notification.Builder(this).setPriority(Notification.PRIORITY_LOW);
            PendingIntent stop=PendingIntent.getService(this,NOTICE,
                new Intent(this,SignInTexts.class).setAction(STOP),PendingIntent.FLAG_IMMUTABLE);
            PendingIntent open=PendingIntent.getActivity(this,NOTICE,
                new Intent(this,MainActivity.class).setAction(Intent.ACTION_MAIN),PendingIntent.FLAG_IMMUTABLE);
            Notification notification=builder.setSmallIcon(android.R.drawable.ic_dialog_email)
                .setContentTitle("Ancestral sign-in texts")
                .setContentText("This phone sends sign-in links to invited players.")
                .setContentIntent(open).addAction(android.R.drawable.ic_delete,"Stop",stop)
                .setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PRIVATE).build();
            if(Build.VERSION.SDK_INT>=34)startForeground(NOTICE,notification,ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING);
            else startForeground(NOTICE,notification);
            if(live!=this){
                live=this;
                worker=new Thread(this::listen,"Ancestral-sign-in-texts");
                worker.start();
            }
            changed(true);
            return START_STICKY;
        }catch(RuntimeException blocked){
            disable(this);stopSelf();return START_NOT_STICKY;
        }
    }
    @Override public void onDestroy(){
        if(live==this)live=null;
        if(worker!=null)worker.interrupt();
        stopForeground(true);
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent intent){return null;}

    private static final class Refused extends IOException {}
    private static JSONObject post(String key,String operation,String job,boolean sent)throws Exception{
        JSONObject packet=new JSONObject().put("op","identity-text-"+operation).put("family",true)
            .put("id","00000000000000000000000000000000").put("key",key);
        if(job!=null)packet.put("job",job).put("sent",sent);
        byte[] body=packet.toString().getBytes(StandardCharsets.UTF_8);
        HttpsURLConnection connection=PorchNative.connection(body.length);
        try{
            connection.setConnectTimeout(5000);
            connection.setReadTimeout("next".equals(operation)?25000:5000);
            try(OutputStream out=connection.getOutputStream()){out.write(body);}
            int status=connection.getResponseCode();
            if(status==403||status==409)throw new Refused();
            if(status==410&&job!=null)return null;
            if(status!=200)throw new IOException();
            try(InputStream in=connection.getInputStream()){
                ByteArrayOutputStream data=new ByteArrayOutputStream();
                byte[] buffer=new byte[1024];
                for(int n;(n=in.read(buffer))!=-1;){
                    if(data.size()+n>4096)throw new IOException();
                    data.write(buffer,0,n);
                }
                return new JSONObject(new String(data.toByteArray(),StandardCharsets.UTF_8));
            }
        }finally{connection.disconnect();}
    }

    private boolean active(){return live==this&&enabled(this)&&!Thread.currentThread().isInterrupted();}
    private String credential(){return PorchNative.organizerKey(this,prefs(this).getString("slot",null));}
    private void listen(){
        long retry=1000;
        while(active()){
            try{
                String owner=credential();
                if(owner==null||key!=null&&!key.equals(owner))break;
                key=owner;
                JSONObject response=post(owner,"next",null,false);
                long received=SystemClock.elapsedRealtime();
                if(!active())break;
                if(!response.has("job"))throw new IOException();
                JSONObject job=response.optJSONObject("job");
                if(job!=null){
                    String id=job.getString("id");
                    if(!id.matches("[a-f0-9]{32}"))throw new IOException();
                    boolean sent;
                    try{sent=sendOnce(id,job.optString("to"),job.optString("proof"),received);}
                    catch(RuntimeException unavailable){sent=false;}
                    if(active())post(owner,"result",id,sent);
                }
                retry=1000;
            }catch(Refused rejected){break;}
            catch(InterruptedException stopped){return;}
            catch(Exception unavailable){
                try{Thread.sleep(retry);}catch(InterruptedException stopped){return;}
                retry=Math.min(retry*2,30000);
            }
        }
        main.post(()->{if(live==this)disable(this);});
    }

    // The sent-intent contains only the opaque job id. Neither destination
    // nor link is saved in preferences, Android intents, or diagnostics.
    private static final class Receipt {
        final String id;
        final CountDownLatch done=new CountDownLatch(1);
        boolean sent;
        Receipt(String id){this.id=id;}
    }
    public static final class Sent extends BroadcastReceiver {
        @Override public void onReceive(Context c,Intent intent){
            SignInTexts service=live;
            Receipt receipt=service==null?null:service.awaiting;
            if(receipt!=null&&receipt.id.equals(intent.getAction())){
                receipt.sent=getResultCode()==Activity.RESULT_OK;
                receipt.done.countDown();
            }
        }
    }
    private boolean sendOnce(String id,String to,String proof,long received)throws InterruptedException{
        if(!to.matches("[+][1-9][0-9]{6,14}")||!proof.matches("[a-f0-9]{64}"))return false;
        String body=PREFIX+proof;
        if(body.length()>160||!active()||!key.equals(credential()))return false;
        SmsManager manager=Build.VERSION.SDK_INT>=31?getSystemService(SmsManager.class):SmsManager.getDefault();
        if(manager==null||manager.divideMessage(body).size()!=1)return false;
        SharedPreferences saved=prefs(this);
        if(id.equals(saved.getString("last",null))||!saved.edit().putString("last",id).commit())return false;
        Receipt receipt=new Receipt(id);
        PendingIntent result=PendingIntent.getBroadcast(this,0,new Intent(this,Sent.class).setAction(id),
            PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_ONE_SHOT);
        awaiting=receipt;
        try{
            if(!active()||SystemClock.elapsedRealtime()-received>=7500)return false;
            manager.sendTextMessage(to,null,body,result,null);
            // Leave time for the acknowledgement before the hub's 9 second timeout.
            return receipt.done.await(7500-(SystemClock.elapsedRealtime()-received),TimeUnit.MILLISECONDS)&&receipt.sent;
        }finally{awaiting=null;result.cancel();}
    }
}
