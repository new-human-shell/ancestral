"""The actual Android mail job, with fake platform services. No socket is opened."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from xml.etree import ElementTree

MAIN=Path(__file__).resolve().parents[1]/'app/src/main'
JAVA=MAIN/'java/org/rootenterprise/ancestral'
PKG='org.rootenterprise.ancestral.'
ANDROID='{http://schemas.android.com/apk/res/android}'
STUBS={
'android.Manifest':'''public class Manifest{public static class permission{public static String POST_NOTIFICATIONS="post";}}''',
'android.R':'''public class R{public static class drawable{public static int stat_notify_chat=1;}}''',
'android.content.pm.PackageManager':'''public class PackageManager{public static int PERMISSION_GRANTED=0;}''',
'android.os.Build':'''public class Build{public static class VERSION{public static int SDK_INT;}}''',
'android.os.Looper':'''public class Looper{public static Looper getMainLooper(){return null;}}''',
'android.os.Handler':'''import java.util.concurrent.*;
public class Handler{
    public Handler(Looper main){}
    public static BlockingQueue<Runnable> q=new LinkedBlockingQueue<>();
    public void post(Runnable task){q.add(task);}
    public static void deliver()throws Exception{q.poll(3,TimeUnit.SECONDS).run();}
}''',
'android.content.SharedPreferences':'''import java.util.*;
public class SharedPreferences{
    final Map<String,Object> values=new HashMap<>();
    public boolean contains(String k){return values.containsKey(k);}
    public long getLong(String k,long def){return (Long)values.getOrDefault(k,def);}
    public String getString(String k,String def){return (String)values.getOrDefault(k,def);}
    @SuppressWarnings("unchecked")
    public Set<String> getStringSet(String k,Set<String> def){return (Set<String>)values.getOrDefault(k,def);}
    public SharedPreferences putStringSet(String k,Set<String> set){values.put(k,new HashSet<>(set));return this;}
    public SharedPreferences edit(){return this;}
    public SharedPreferences clear(){values.clear();return this;}
    public SharedPreferences putLong(String k,long value){values.put(k,value);return this;}
    public SharedPreferences putString(String k,String value){values.put(k,value);return this;}
    public void apply(){}
}''',
'android.content.Context':'''import android.app.NotificationManager;
import android.app.job.JobScheduler;
public class Context{
    public static final int MODE_PRIVATE=0;
    public static int grant;
    public static SharedPreferences prefs=new SharedPreferences();
    public static JobScheduler scheduler=new JobScheduler();
    public static NotificationManager nm=new NotificationManager();
    public SharedPreferences getSharedPreferences(String slot,int mode){return prefs;}
    public int checkSelfPermission(String p){return grant;}
    public <T>T getSystemService(Class<T> t){return t.cast(t==JobScheduler.class?scheduler:nm);}
}''',
'android.content.ComponentName':'''public class ComponentName{public ComponentName(Context c,Class<?> t){}}''',
'android.content.Intent':'''public class Intent{
    public String action;public Class<?> target;
    public Intent(Context c,Class<?> t){target=t;}
    public Intent setAction(String a){action=a;return this;}
}''',
'android.app.PendingIntent':'''import android.content.*;
public class PendingIntent{
    public static final int FLAG_IMMUTABLE=16;
    public static Intent last;
    public static PendingIntent getActivity(Context c,int id,Intent i,int flags){
        assert flags==FLAG_IMMUTABLE;last=i;return new PendingIntent();
    }
}''',
'android.app.Notification':'''import android.content.Context;
public class Notification{
    public static final int DEFAULT_ALL=-1,VISIBILITY_SECRET=-1,GROUP_ALERT_CHILDREN=2;
    boolean summary;

    public static final String CATEGORY_MESSAGE="msg";
    public static class Builder{
        public Builder(Context c){}
        public Builder(Context c,String ch){}
        boolean summary;
        public Builder setGroup(String s){return this;}
        public Builder setGroupSummary(boolean v){summary=v;return this;}
        public Builder setOnlyAlertOnce(boolean v){return this;}
        public Builder setGroupAlertBehavior(int behavior){assert behavior==GROUP_ALERT_CHILDREN;return this;}
        public Builder setDefaults(int n){return this;}
        public Builder setSmallIcon(int n){return this;}
        public Builder setContentTitle(String t){assert "Ancestral".equals(t);return this;}
        public Builder setContentText(String t){assert "You have new mail.".equals(t);return this;}
        public Builder setCategory(String c){return this;}
        public Builder setVisibility(int n){assert n==VISIBILITY_SECRET;return this;}
        public Builder setAutoCancel(boolean v){return this;}
        public Builder setContentIntent(PendingIntent p){return this;}
        public Notification build(){Notification n=new Notification();n.summary=summary;return n;}
    }
}''',
'android.app.NotificationChannel':'''public class NotificationChannel{
    int importance;
    public NotificationChannel(String ch,String name,int importance){this.importance=importance;}
    public int getImportance(){return importance;}
}''',
'android.app.NotificationManager':'''public class NotificationManager{
    public static final int IMPORTANCE_DEFAULT=3, IMPORTANCE_NONE=0;
    NotificationChannel channel;
    public boolean allowed=true,posted;
    public int count;
    public void createNotificationChannel(NotificationChannel c){channel=c;}
    public NotificationChannel getNotificationChannel(String id){return channel;}
    public boolean areNotificationsEnabled(){return allowed;}
    public final java.util.Set<String> tags=new java.util.HashSet<>();
    public void cancel(String tag,int id){tags.remove(tag);posted=!tags.isEmpty();}
    public void notify(String tag,int id,Notification note){if(!note.summary)count++;tags.add(tag);posted=true;}
}''',
'android.app.job.JobInfo':'''import android.content.ComponentName;
public class JobInfo{
    public static final int NETWORK_TYPE_ANY=1;
    private int id;public int getId(){return id;}
    public static class Builder{
        JobInfo job=new JobInfo();
        public Builder(int id,ComponentName c){job.id=id;}
        public Builder setRequiredNetworkType(int n){assert n==NETWORK_TYPE_ANY;return this;}
        public Builder setPersisted(boolean v){assert v;return this;}
        public Builder setPeriodic(long every){assert every>=900000;return this;}
        public JobInfo build(){return job;}
    }
}''',
'android.app.job.JobScheduler':'''import java.util.*;
public class JobScheduler{
    public static final int RESULT_SUCCESS=1;
    public List<JobInfo> jobs=new ArrayList<>();
    public List<JobInfo> getAllPendingJobs(){return jobs;}
    public int schedule(JobInfo info){assert jobs.isEmpty();jobs.add(info);return RESULT_SUCCESS;}
    public void cancel(int id){jobs.clear();}
}''',
'android.app.job.JobParameters':'''public class JobParameters{}''',
'android.app.job.JobService':'''public abstract class JobService extends android.content.Context{
    public abstract boolean onStartJob(JobParameters p);
    public abstract boolean onStopJob(JobParameters p);
    public void jobFinished(JobParameters p,boolean retry){assert !retry;}
}''',
'android.webkit.JavascriptInterface':'''public @interface JavascriptInterface{}''',
'android.webkit.WebView':'''public class WebView{
    public String getUrl(){return "home";}
    public void evaluateJavascript(String js,Object cb){assert js.contains("ancestral-mail-change");}
}''',
'org.json.JSONObject':'''import java.util.*;
public class JSONObject{
    Map<String,Object> data=new HashMap<>();
    public JSONObject(){}
    public JSONObject(String fake){assert fake.equals("response");}
    public JSONObject put(String k,Object value){data.put(k,value);return this;}
    public static long seq;
    public static int unread;
    public long getLong(String k){assert k.equals("seq");return seq;}
    public int getInt(String k){assert k.equals("unread");return unread;}
    public String toString(){
        assert data.size()==5&&"mail-sync".equals(data.get("op"))&&Boolean.TRUE.equals(data.get("onlyCount"));
        assert data.get("key").toString().matches("[a-f0-9]{64}");
        return data.get("since").toString();
    }
}''',
PKG+'PorchNative':'''import javax.net.ssl.HttpsURLConnection;
import java.io.*;
final class PorchNative extends HttpsURLConnection{
    static int status;
    static ByteArrayOutputStream sent;
    static HttpsURLConnection connection(int length){return new PorchNative();}
    PorchNative(){super(null);sent=new ByteArrayOutputStream();}
    public OutputStream getOutputStream(){return sent;}
    public int getResponseCode(){return status;}
    public InputStream getInputStream(){return new ByteArrayInputStream("response".getBytes());}
    public void connect(){}
    public void disconnect(){}
    public boolean usingProxy(){return false;}
    public String getCipherSuite(){return null;}
    public java.security.cert.Certificate[] getServerCertificates(){return null;}
    public java.security.cert.Certificate[] getLocalCertificates(){return null;}
}''',
PKG+'LocalAssets':'''class LocalAssets{static String HOME="home";}''',
PKG+'MainActivity':'''class MainActivity extends android.content.Context{
    int requests;
    public void runOnUiThread(Runnable r){r.run();}
    public boolean isDestroyed(){return false;}
    public boolean isFinishing(){return false;}
    public void requestPermissions(String[] permissions,int id){requests++;assert id==FamilyMailJob.PERMISSION;}
}''',
PKG+'Probe':'''import android.app.PendingIntent;
import android.app.job.JobParameters;
import android.os.*;
import org.json.JSONObject;
import static android.content.Context.*;
class Probe{
    public static void main(String[] args)throws Exception{
        for(int api:new int[]{23,26,35}){
            Build.VERSION.SDK_INT=api;
            FamilyMailJob service=new FamilyMailJob();
            MainActivity host=new MainActivity();
            FamilyMailJob.Bridge bridge=new FamilyMailJob.Bridge(host,new android.webkit.WebView());
            JobParameters params=new JobParameters();
            String key=new String(new char[64]).replace((char)0,'a');
            assert !bridge.enabled()&&scheduler.jobs.isEmpty();
            bridge.configure("invalid",1,true);
            assert !bridge.enabled();
            if(api>=33){
                grant=-1;
                bridge.configure(key,2,true);
                assert !bridge.enabled()&&host.requests==1;
                bridge.permissionResult();
                assert !prefs.contains("key")&&!bridge.enabled();
                bridge.configure(key,2,true);
                grant=0;
                bridge.permissionResult();
            }else bridge.configure(key,2,true);
            assert bridge.enabled();
            int count=nm.count;
            PorchNative.status=200; JSONObject.seq=4;JSONObject.unread=2;
            assert service.onStartJob(params);Handler.deliver();
            assert "2".equals(PorchNative.sent.toString());
            assert nm.posted&&nm.count==count+1;
            assert PendingIntent.last.target==MainActivity.class;
            assert FamilyMailJob.OPEN.equals(PendingIntent.last.action);
            assert service.onStartJob(params);Handler.deliver();
            assert nm.count==count+1;
            bridge.configure(key,4,true);
            assert !nm.posted;
            JSONObject.seq=5;
            assert service.onStartJob(params);
            bridge.configure(key,5,true);
            Handler.deliver();
            assert !nm.posted;
            JSONObject.seq=6;
            assert service.onStartJob(params);
            bridge.configure("",0,false);Handler.deliver();
            assert !nm.posted&&!prefs.contains("key")&&scheduler.jobs.isEmpty();
            bridge.configure(key,5,true);
            assert service.onStartJob(params);
            service.onStopJob(params);
            Handler.deliver();assert !nm.posted;
            PorchNative.status=503;
            assert service.onStartJob(params);Handler.deliver();assert bridge.enabled();
            PorchNative.status=403;
            assert service.onStartJob(params);Handler.deliver();
            assert !bridge.enabled()&&!prefs.contains("key");

            String self=key.substring(0,32),view="family."+self+".jason.jason."+key;
            WhatAlerts.configure(host,view,self,40);
            assert WhatAlerts.enabled(host,view);
            int before=nm.count;
            String token=prefs.getString("grant",null);
            assert !WhatAlerts.foreground(host,view,self,40,true,false,"[40]");
            assert nm.count==before;
            // Two videos, one batch. Opening the list is not a read receipt.
            bridge.whatRefresh(view,self,43,true,true,"[43,41,41]");
            assert nm.count==before+2&&nm.tags.contains("what-alerts.41")&&nm.tags.contains("what-alerts.43");
            java.util.TreeSet<Long> same=new java.util.TreeSet<>(java.util.Arrays.asList(41L,43L));
            WhatAlerts.update(host,token,same);
            assert nm.count==before+2;
            assert PendingIntent.last.getAction().endsWith(".43");
            WhatAlerts.tap(host,PendingIntent.last);
            assert WhatAlerts.openedMessage()==43;
            assert WhatAlerts.foreground(host,view,self,43,true,false,"[43]");
            assert !nm.tags.contains("what-alerts.41")&&nm.tags.contains("what-alerts.43");
            assert !WhatAlerts.foreground(host,view,self,43,true,false,"[43]");
            bridge.whatRefresh(view,self,45,true,false,"[0,45]");
            assert nm.count==before+2;
            WhatAlerts.update(host,token,new java.util.TreeSet<>(java.util.Arrays.asList(43L,4294967339L)));
            assert nm.tags.contains("what-alerts.4294967339")&&nm.tags.contains("what-alerts.43");
            assert nm.count==before+3;
            WhatAlerts.tap(host,PendingIntent.last);
            assert WhatAlerts.openedMessage()==4294967339L;
            WhatAlerts.foreground(host,view,self,0,false,false,"[]");
            assert !nm.posted;
            WhatAlerts.foreground(host,view,self,4294967340L,true,false,"[4294967340]");
            assert nm.count==before+4;
            WhatAlerts.foreground(host,view+"x",self,44,true,false,"[44]");
            assert !WhatAlerts.enabled(host,view);
            WhatAlerts.update(host,token,same);
            assert !nm.posted&&scheduler.jobs.isEmpty();
        }
    }
}'''}

if __name__=='__main__':
    manifest=ElementTree.parse(MAIN/'AndroidManifest.xml')
    service=manifest.find(f'application/service[@{ANDROID}name=".FamilyMailJob"]')
    assert service.get(ANDROID+'permission')=='android.permission.BIND_JOB_SERVICE'
    assert service.get(ANDROID+'exported')=='false'
    activity=(JAVA/'MainActivity.java').read_text()
    assert 'web.addJavascriptInterface(mailAlerts,"AncestralMail")' in activity
    assert activity.count('FamilyMailJob.OPEN.equals(')==2 and 'window.FarmMail?.open()' in activity
    with TemporaryDirectory() as temp:
        sources=[JAVA/'FamilyMailJob.java', JAVA/'WhatAlerts.java']
        STUBS['android.app.job.JobParameters']='public class JobParameters{public int getJobId(){return 1939;}}'
        STUBS['android.content.Intent']=STUBS['android.content.Intent'].replace(
            'public String action;', 'public String action;public String getAction(){return action;}')
        STUBS['android.app.NotificationManager']=STUBS['android.app.NotificationManager'].replace(
            'IMPORTANCE_DEFAULT=3', 'IMPORTANCE_HIGH=4, IMPORTANCE_DEFAULT=3')
        STUBS['android.app.Notification']=STUBS['android.app.Notification'].replace(
            'public static class Builder{', 'public static final int PRIORITY_HIGH=1; public static class Builder{public Builder setPriority(int n){return this;}')
        STUBS[PKG+'PixelNotice']='''import android.app.Notification;
        class PixelNotice {
            static Notification.Builder style(android.content.Context c,Notification.Builder b,String kind,String text){
                if(kind.equals("what")){assert text.equals("New message in What?")||text.endsWith(" unread messages");return b;}
                assert kind.equals("family");return b.setContentText(text);
            }
        }'''
        STUBS[PKG+'WhatListener']='''import android.content.Context;
        class WhatListener {
            static boolean visible;static boolean listening(){return false;}
            static boolean requested(Context c){return false;}
            static void start(Context c){} static void stop(Context c){}
        }'''
        STUBS[PKG+'PorchNative']=STUBS[PKG+'PorchNative'].replace('static int status;', '''
            static int status;
            static String whatKey(android.content.Context c,String role,String hash){return "local";}
        ''')
        STUBS['org.json.JSONArray']='''public class JSONArray{
            final java.util.List<Long> values=new java.util.ArrayList<>();
            public JSONArray(){}
            public JSONArray(String raw){if(!raw.equals("[]"))for(String n:raw.substring(1,raw.length()-1).split(","))values.add(Long.valueOf(n));}
            public Object get(int i){return values.get(i);}
            public int length(){return values.size();}
            public JSONObject getJSONObject(int i){throw new AssertionError();}
            public void put(long id){throw new AssertionError();}
        }'''
        STUBS['org.json.JSONObject']=STUBS['org.json.JSONObject'].replace('public JSONObject(){}','''
            public JSONObject(){}
            public boolean has(String key){return data.containsKey(key);}
            public static String quote(String s){return s;}
            public boolean optBoolean(String k){return false;}
            public JSONArray getJSONArray(String k){throw new AssertionError();}
            public String getString(String k){throw new AssertionError();}
            public Object get(String k){throw new AssertionError();}
            public double getDouble(String k){throw new AssertionError();}
        ''')
        for cls,body in STUBS.items():
            package,name=cls.rsplit('.',1)
            file=Path(temp)/(name+'.java')
            file.write_text(f'package {package};\n{body}')
            sources.append(file)
        run(['java','-m','jdk.compiler/com.sun.tools.javac.Main','-source','8','-target','8','-Xlint:-options',
             '-d',temp,*sources],check=True)
        run(['java','-ea','-cp',temp,PKG+'Probe'],check=True)
    print('PASS Android API 23/26/35 stand-ins, permission, unread count, deduplication, tap, logout, cancellation, revocation')
