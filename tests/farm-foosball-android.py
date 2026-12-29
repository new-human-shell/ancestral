"""The real native foreground and scheduled alert paths with isolated OS stand-ins."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from xml.etree import ElementTree
from runpy import run_path

mail = run_path(str(Path(__file__).with_name('farm-mail-android.py')))
PKG, MAIN, JAVA, ANDROID = [mail[k] for k in ('PKG','MAIN','JAVA','ANDROID')]
stubs = mail['STUBS']
stubs['android.content.Intent'] = stubs['android.content.Intent'].replace(
    'public String action;', 'public String action;public String getAction(){return action;}')
stubs['android.app.NotificationManager'] = stubs['android.app.NotificationManager'].replace(
    'IMPORTANCE_DEFAULT=3', 'IMPORTANCE_HIGH=4')
stubs['android.app.NotificationChannel'] = stubs['android.app.NotificationChannel'].replace(
    'this.importance=importance;', 'assert name.equals("Game invitations");this.importance=importance;')
stubs['android.app.Notification'] = stubs['android.app.Notification'].replace(
    'VISIBILITY_SECRET','VISIBILITY_PRIVATE').replace(
    'assert "You have new mail.".equals(t);','body=t;').replace(
    'public static class Builder{','''public static String body;
    public static class BigTextStyle{public BigTextStyle bigText(String t){assert t.equals(body);return this;}}
    public static class Builder{
        public Builder setStyle(BigTextStyle style){return this;}''')
stubs[PKG+'MainActivity'] = stubs[PKG+'MainActivity'].replace('FamilyMailJob','FoosballJob')
stubs['android.webkit.WebView'] = stubs['android.webkit.WebView'].replace(
    'ancestral-mail-change','ancestral-foosball-change')
stubs['org.json.JSONObject'] = '''import java.util.*;
public class JSONObject{
    private Map<String,Object> data=new HashMap<>();
    public static String id,kind,game;
    public JSONObject(){}
    public JSONObject(String raw){assert raw.equals("response");}
    public JSONObject put(String k,Object v){data.put(k,v);return this;}
    public boolean has(String k){return k.equals("alert");}
    public boolean isNull(String k){return has(k)&&id==null;}
    public JSONObject optJSONObject(String k){assert has(k);return id==null?null:this;}
    public String optString(String k){return k.equals("id")?id:k.equals("game")?game:kind;}
    public String toString(){
        assert data.size()==4&&"foosball-alert".equals(data.get("op"));
        assert data.get("key").toString().matches("[a-f0-9]{64}");
        return data.get("family")+":"+data.get("id");
    }
}'''
stubs[PKG+'Probe'] = '''import android.app.Notification;
import android.app.PendingIntent;
import android.app.job.JobParameters;
import android.content.Intent;
import android.os.*;
import org.json.JSONObject;
import static android.content.Context.*;
class Probe{
    public static void main(String[] args)throws Exception{
        String id="a".repeat(32),other="c".repeat(32),key="d".repeat(64);
        for(int api:new int[]{23,26,35}){
            JSONObject.game=null;
            Build.VERSION.SDK_INT=api;
            FoosballJob service=new FoosballJob();
            MainActivity host=new MainActivity();
            FoosballJob.Bridge b=new FoosballJob.Bridge(host,new android.webkit.WebView());
            JobParameters params=new JobParameters();
            assert !b.enabled();
            b.configure("untrusted",true,"family");assert !b.enabled();
            if(api>=33){
                grant=-1;
                b.configure(key,true,"family");assert host.requests==1;
                b.permissionResult();assert !b.enabled()&&!prefs.contains("key");
                b.configure(key,true,"family");
                grant=0;
                b.permissionResult();
            }else b.configure(key,true,"family");
            assert b.enabled()&&scheduler.jobs.size()==1;
            int n=nm.count;
            b.notify("bad","invite");b.notify(id,"invalid");assert nm.count==n;
            b.notify(id,"invite");b.notify(id,"invite");
            assert nm.posted&&nm.count==n+1;
            assert "You’ve been invited to play foosball.".equals(Notification.body);
            Intent tap=PendingIntent.last;
            assert tap.target==MainActivity.class&&tap.action.endsWith(id)&&!tap.action.contains(key);
            assert id.equals(FoosballJob.openId(host,tap));
            PorchNative.status=200;
            JSONObject.id=id;JSONObject.kind="cancel";
            assert service.onStartJob(params);Handler.deliver();
            assert ("true:"+"0".repeat(32)).equals(PorchNative.sent.toString());
            assert nm.count==n+2;
            assert "Sorry, they walked away. Maybe next time.".equals(Notification.body);
            assert FoosballJob.openId(host,tap)==null&&FoosballJob.openId(host,PendingIntent.last)==null;
            b.notify(id,"invite");assert nm.count==n+2;
            b.configure(key,true,other);
            assert !nm.posted;
            JSONObject.id=other;JSONObject.kind="invite";
            assert service.onStartJob(params);Handler.deliver();
            assert ("false:"+other).equals(PorchNative.sent.toString());
            assert other.equals(FoosballJob.openId(host,PendingIntent.last));
            assert FoosballJob.openId(host,tap)==null;
            b.notify(id,"clear");assert nm.posted;
            b.notify(other,"clear");assert !nm.posted;
            assert service.onStartJob(params);Handler.deliver();assert !nm.posted;
            // Foreground actions and scheduled responses share the same
            // receipt. A stale tap must never launch a cancelled invitation.
            for(String[] game:new String[][]{
                {"abc","You’ve been invited to play ABC House.","That ABC House invitation ended. Maybe next time."},
                {"tilt","You’ve been invited to dance at Tilt.","That Tilt dance invitation ended. Maybe next time."}
            }){
                JSONObject.game=game[0];JSONObject.id=id;JSONObject.kind="invite";
                assert service.onStartJob(params);Handler.deliver();
                assert game[1].equals(Notification.body);
                Intent invite=PendingIntent.last;
                assert id.equals(FoosballJob.openId(host,invite));
                n=nm.count;
                b.notify(id,game[0]+"-invite");
                b.notify(id+"a",game[0]+"-invite");
                b.notify(id,game[0]+"-clear");
                assert nm.count==n&&nm.posted&&id.equals(FoosballJob.openId(host,invite));
                b.notify(id,game[0]+"-cancel");
                assert game[2].equals(Notification.body);
                assert nm.count==n+1&&FoosballJob.openId(host,invite)==null&&FoosballJob.openId(host,PendingIntent.last)==null;
                b.notify(other,game[0]+"-invite");
                assert game[1].equals(Notification.body);
                invite=PendingIntent.last;
                assert other.equals(FoosballJob.openId(host,invite));
                JSONObject.id=other;JSONObject.kind="cancel";
                assert service.onStartJob(params);Handler.deliver();
                assert game[2].equals(Notification.body);
                assert FoosballJob.openId(host,invite)==null&&FoosballJob.openId(host,PendingIntent.last)==null;
                b.notify(other,"clear");assert !nm.posted;
            }
            JSONObject.id=id;
            assert service.onStartJob(params);
            b.configure("",false,"family");Handler.deliver();
            assert !b.enabled()&&!nm.posted&&!prefs.contains("key")&&scheduler.jobs.isEmpty();
            b.configure(key,true,"family");
            assert service.onStartJob(params);
            service.onStopJob(params);
            Handler.deliver();assert !nm.posted;
            PorchNative.status=403;
            assert service.onStartJob(params);Handler.deliver();
            assert !b.enabled()&&!prefs.contains("key");
        }
    }
}'''

if __name__=='__main__':
    manifest=ElementTree.parse(MAIN/'AndroidManifest.xml')
    service=manifest.find(f'application/service[@{ANDROID}name=".FoosballJob"]')
    assert service.get(ANDROID+'permission')=='android.permission.BIND_JOB_SERVICE'
    assert service.get(ANDROID+'exported')=='false'
    activity=(JAVA/'MainActivity.java').read_text()
    assert 'web.addJavascriptInterface(foosballAlerts,"AncestralFoosball")' in activity
    assert activity.count('FoosballJob.openId(')==2 and 'window.FarmFoosball?.openInvite(' in activity
    assert 'out.putString("pendingFoosball",pendingFoosball)' in activity
    with TemporaryDirectory() as temp:
        sources=[JAVA/'FoosballJob.java']
        for cls,body in stubs.items():
            package,name=cls.rsplit('.',1)
            file=Path(temp)/(name+'.java')
            file.write_text(f'package {package};\n{body}')
            sources.append(file)
        run(['java','-m','jdk.compiler/com.sun.tools.javac.Main','-source','8','-target','8','-Xlint:-options',
             '-d',temp,*sources],check=True)
        run(['java','-ea','-cp',temp,PKG+'Probe'],check=True)
    print('PASS Android 23/26/35 foosball, ABC House and Tilt alerts, scheduled checks, taps, cancellation and revocation')
