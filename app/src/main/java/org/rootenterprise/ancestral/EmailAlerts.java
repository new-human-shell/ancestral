package org.rootenterprise.ancestral;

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
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import java.util.UUID;
import javax.mail.AuthenticationFailedException;
import org.json.JSONObject;

/** One opt-in IMAP inbox on this phone. Persist only its existing vault slot,
 * a notification generation and server counters. Never mark messages read. */
public final class EmailAlerts extends JobService {
    static final int PERMISSION=3713;
    static final String OPEN="org.rootenterprise.ancestral.EMAIL.";
    private static final int JOB=3714;
    private static final String CHANNEL="internet-mail";
    private volatile JobParameters running;

    private static SharedPreferences prefs(Context c){return c.getSharedPreferences(CHANNEL,MODE_PRIVATE);}
    private static NotificationManager notices(Context c){return c.getSystemService(NotificationManager.class);}
    private static JobScheduler jobs(Context c){return c.getSystemService(JobScheduler.class);}
    static void channel(Context c){
        if(Build.VERSION.SDK_INT>=26)
            notices(c).createNotificationChannel(new NotificationChannel(CHANNEL,"Email",NotificationManager.IMPORTANCE_DEFAULT));
    }
    private static boolean sameOwner(Context c,String owner){
        try{
            if(owner==null||owner.isEmpty())return false;
            String session=PorchNative.readPlayer(c,"session");
            String legacy="".equals(session)?PorchNative.readPlayer(c,"legacy"):null;
            String user="".equals(session)?legacy:session;
            return user!=null&&!user.isEmpty()&&!new JSONObject(user).optBoolean("paused")
                &&owner.equals(EmailScope.resolve(owner.split("[.]")[1],session,legacy));
        }catch(Exception unavailable){return false;}
    }
    static boolean enabled(Context c,String owner){
        if(owner==null||!owner.equals(prefs(c).getString("owner",null))||!FamilyMailJob.allowed(c,CHANNEL))return false;
        for(JobInfo job:jobs(c).getAllPendingJobs())if(job.getId()==JOB)return true;
        return false;
    }
    static synchronized void identityChanged(Context c){
        String owner=prefs(c).getString("owner",null);
        if(owner!=null&&!sameOwner(c,owner))disable(c);
    }
    static boolean validTap(Context c,String action){
        String grant=prefs(c).getString("grant",null);
        return grant!=null&&(OPEN+grant).equals(action)&&sameOwner(c,prefs(c).getString("owner",null));
    }
    static synchronized void disable(Context c){
        prefs(c).edit().clear().apply();
        jobs(c).cancel(JOB);
        notices(c).cancel(CHANNEL,JOB);
    }
    static synchronized void enable(Context c,String owner,InternetMail.InboxCheck baseline) throws InternetMail.Problem{
        if(!sameOwner(c,owner))throw new InternetMail.Problem("Sign in again to open Email.");
        if(!FamilyMailJob.allowed(c,CHANNEL))throw new InternetMail.Problem("Allow Email notifications in Android settings.");
        disable(c);
        prefs(c).edit().putString("owner",owner).putString("grant",UUID.randomUUID().toString())
            .putLong("valid",baseline.valid).putLong("next",baseline.next).apply();
        JobInfo job=new JobInfo.Builder(JOB,new ComponentName(c,EmailAlerts.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).setPeriodic(15*60*1000L).build();
        if(jobs(c).schedule(job)!=JobScheduler.RESULT_SUCCESS){
            disable(c);
            throw new InternetMail.Problem("Android couldn’t schedule inbox checks. Try again.");
        }
    }

    // A fresh first page supersedes any background check of the same arrivals.
    static synchronized void opened(Context c,String owner,JSONObject page){
        SharedPreferences p=prefs(c);
        long valid=page.optLong("valid"),next=page.optLong("next");
        if(!owner.equals(p.getString("owner",null))||next<=0||valid!=p.getLong("valid",0)
                ||next<p.getLong("next",0))return;
        p.edit().putLong("next",next).apply();
        notices(c).cancel(CHANNEL,JOB);
    }
    @Override public boolean onStartJob(JobParameters params){
        SharedPreferences p=prefs(this);
        String grant=p.getString("grant",null),owner=p.getString("owner",null);
        if(grant==null||owner==null||!FamilyMailJob.allowed(this,CHANNEL)){disable(this);return false;}
        long valid=p.getLong("valid",0),first=p.getLong("next",0);
        running=params;
        new Thread(()->check(params,grant,owner,valid,first),"ancestral-email").start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){
        if(running==params)running=null;
        return false;
    }
    private void check(JobParameters params,String grant,String owner,long valid,long first){
        InternetMail.InboxCheck result=null;
        boolean revoked=false;
        try{
            InternetMail.Authority current=()->{
                if(running!=params||!grant.equals(prefs(this).getString("grant",null))||!sameOwner(this,owner))
                    throw new InternetMail.Problem("Email account changed.");
            };
            current.check();
            JSONObject account=EmailClient.loadAccount(this,owner);
            if(account==null)revoked=true;
            else result=new InternetMail(account,current).checkInbox(valid,first);
        }catch(AuthenticationFailedException denied){revoked=true;}
        catch(Exception offline){/* Locked or offline. Retry in Android's next window. */}
        final InternetMail.InboxCheck inbox=result;
        final boolean invalid=revoked;
        new Handler(Looper.getMainLooper()).post(()->{
            if(running!=params)return;
            running=null;
            try{
                synchronized(EmailAlerts.class){
                    SharedPreferences p=prefs(this);
                    if(!grant.equals(p.getString("grant",null)))return;
                    if(invalid||!FamilyMailJob.allowed(this,CHANNEL)){disable(this);return;}
                    if(inbox==null||!sameOwner(this,owner))return;
                    long cursor=p.getLong("next",0);
                    if(inbox.valid!=valid)notices(this).cancel(CHANNEL,JOB);
                    else if(inbox.next<=cursor)return;
                    else if(inbox.unread>=cursor)post(grant);
                    p.edit().putLong("valid",inbox.valid).putLong("next",inbox.next).apply();
                }
            }catch(SecurityException denied){disable(this);}
            finally{jobFinished(params,false);}
        });
    }
    private void post(String grant){
        Intent intent=new Intent(this,MainActivity.class).setAction(OPEN+grant);
        Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL):
            new Notification.Builder(this).setDefaults(Notification.DEFAULT_ALL);
        PixelNotice.style(this,b,"mail","New email in your inbox.").setCategory(Notification.CATEGORY_EMAIL)
            .setAutoCancel(true).setContentIntent(PendingIntent.getActivity(this,JOB,intent,PendingIntent.FLAG_IMMUTABLE));
        notices(this).notify(CHANNEL,JOB,b.build());
    }
}
