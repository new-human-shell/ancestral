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
    public static final int DEFAULT_ALL=-1,VISIBILITY_SECRET=-1;
    public static final String CATEGORY_MESSAGE="msg";
    public static class Builder{
        public Builder(Context c){}
        public Builder(Context c,String ch){}
        public Builder setDefaults(int n){return this;}
        public Builder setSmallIcon(int n){return this;}
        public Builder setContentTitle(String t){assert "Ancestral".equals(t);return this;}
        public Builder setContentText(String t){assert "You have new mail.".equals(t);return this;}
        public Builder setCategory(String c){return this;}
        public Builder setVisibility(int n){assert n==VISIBILITY_SECRET;return this;}
        public Builder setAutoCancel(boolean v){return this;}
        public Builder setContentIntent(PendingIntent p){return this;}
        public Notification build(){return new Notification();}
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
    public void cancel(String tag,int id){posted=false;}
    public void notify(String tag,int id,Notification note){count++;posted=true;}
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
        sources=[JAVA/'FamilyMailJob.java']
        for cls,body in STUBS.items():
            package,name=cls.rsplit('.',1)
            file=Path(temp)/(name+'.java')
            file.write_text(f'package {package};\n{body}')
            sources.append(file)
        run(['java','-m','jdk.compiler/com.sun.tools.javac.Main','-source','8','-target','8','-Xlint:-options',
             '-d',temp,*sources],check=True)
        run(['java','-ea','-cp',temp,PKG+'Probe'],check=True)
    print('PASS Android API 23/26/35 stand-ins, permission, unread count, deduplication, tap, logout, cancellation, revocation')
