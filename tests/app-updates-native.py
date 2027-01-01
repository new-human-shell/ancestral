"""Run the actual Android updater against simulated HTTPS and PackageManager responses.
Needs JDK 17+ and ORG_JSON_JAR pointing at org.json:json:20250107. No device or network.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import subprocess

source = Path(__file__).resolve().parents[1]/'app/src/main/java/org/rootenterprise/ancestral/AppUpdates.java'
jar = Path(os.environ['ORG_JSON_JAR']).resolve(strict=True)
stubs = {
 'android.content.Intent': '''class Intent { public static final String ACTION_INSTALL_PACKAGE="install";
    public static final int FLAG_GRANT_READ_URI_PERMISSION=1; public String action;
    public Intent(String a, android.net.Uri u){action=a;} public void addFlags(int f){} }''',
 'android.content.pm.PackageInfo': '''class PackageInfo {
    public String packageName="org.rootenterprise.ancestral", versionName; public int versionCode;
    public long getLongVersionCode(){return versionCode;}
    public Signature[] signatures; public PackageInfo signingInfo=this;
    public Signature[] getApkContentsSigners(){return signatures;} }''',
 'android.content.pm.Signature': 'class Signature {}',
 'android.content.pm.PackageManager': '''abstract class PackageManager {
    public static final int GET_SIGNING_CERTIFICATES=1,GET_SIGNATURES=2;
    public abstract PackageInfo getPackageArchiveInfo(String path,int f);
    public abstract PackageInfo getPackageInfo(String id,int f);
    public boolean canRequestPackageInstalls(){return true;} }''',
 'android.net.ConnectivityManager': 'class ConnectivityManager { public boolean isActiveNetworkMetered(){return metered;} public boolean metered; }',
 'android.net.Uri': 'class Uri {public static Uri parse(String s){return new Uri();}}',
 'android.os.SystemClock': 'class SystemClock {public static long now; public static long elapsedRealtime(){return now;}}',
 'android.os.Build': 'class Build {public static class VERSION {public static int SDK_INT=35;}}',
 'android.provider.Settings': 'class Settings {public static final String ACTION_MANAGE_UNKNOWN_APP_SOURCES="permissions";}',
 'android.webkit.JavascriptInterface': '@interface JavascriptInterface {}',
 'android.webkit.WebView': '''abstract class WebView {
    public String getUrl(){return "home";} public abstract void evaluateJavascript(String js,Object cb); }''',
}

test = r'''
package org.rootenterprise.ancestral;
import java.io.*;
import java.nio.file.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;
import android.content.pm.*;
import android.net.ConnectivityManager;
import org.json.*;
class LocalAssets {static final String HOME="home";}
class UpdateFile {
    static final android.net.Uri URI=android.net.Uri.parse("update");
    static File path(MainActivity host){return new File(host.getCacheDir(),"staged.apk");}
}
class MainActivity extends PackageManager {
    static final String CONNECTIVITY_SERVICE="network";
    ConnectivityManager net=new ConnectivityManager();
    Signature mine=new Signature();
    boolean wrongSigner,permission=true,focused=true;
    int installed,settings,version=193;
    public boolean canRequestPackageInstalls(){return permission;}
    void runOnUiThread(Runnable f){f.run();}
    boolean isDestroyed(){return false;} boolean isFinishing(){return false;} boolean hasWindowFocus(){return focused;}
    String getPackageName(){return "org.rootenterprise.ancestral";}
    File getCacheDir(){return new File(".");}
    Object getSystemService(String id){return net;}
    PackageManager getPackageManager(){return this;}
    public PackageInfo getPackageInfo(String id,int f){return info(version,mine);}
    public PackageInfo getPackageArchiveInfo(String path,int f){
        try{return info(Integer.parseInt(Files.readString(Path.of(path))),wrongSigner?new Signature():mine);}
        catch(IOException e){throw new AssertionError(e);}
    }
    PackageInfo info(int n,Signature signer){
        PackageInfo p=new PackageInfo();p.versionCode=n;p.versionName="0."+n+".0";p.signatures=new Signature[]{signer};return p;
    }
    void startActivity(android.content.Intent intent){
        if("permissions".equals(intent.action))settings++;
        else installed=getPackageArchiveInfo("staged.apk",0).versionCode;
    }
}
class Test extends android.webkit.WebView {
    static int primary,alternate,live,downloads,versioned;
    static boolean offline,failing,flip,invalidTag;
    static CountDownLatch started,finish;
    static String digest(int n){
        try{return HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest((""+n).getBytes()));}
        catch(Exception ex){throw new AssertionError(ex);}
    }
    static class Fake extends HttpsURLConnection {
        Fake(URL u){super(u);}
        public void connect(){} public void disconnect(){} public boolean usingProxy(){return false;}
        public String getCipherSuite(){return "";}
        public java.security.cert.Certificate[] getLocalCertificates(){return null;}
        public java.security.cert.Certificate[] getServerCertificates(){return null;}
        public int getResponseCode() throws IOException{
            if(offline)throw new UnknownHostException();
            if(failing&&url.getPath().endsWith("/updates.json")&&url.getHost().equals("ld0.org"))return 503;
            if(url.getPath().contains("ancestral-")){versioned++;return 404;}
            return 200;
        }
        public String getHeaderField(String k){return !invalidTag&&"etag".equalsIgnoreCase(k)?"\"sha256-"+digest(live)+"\"":null;}
        public InputStream getInputStream() throws IOException{
            if(offline)throw new UnknownHostException();
            if(url.getPath().endsWith("/ancestral.apk")){
                if(flip)primary=alternate=live=live+1;
                downloads++;
                if(started!=null){
                    started.countDown();
                    try{if(!finish.await(4,TimeUnit.SECONDS))throw new IOException();}
                    catch(InterruptedException stopped){throw new IOException(stopped);}
                }
                return new ByteArrayInputStream((""+live).getBytes()){
                    public int read(byte[] bytes,int offset,int size){
                        int n=super.read(bytes,offset,Math.min(1,size));
                        if(n>0&&started!=null)android.os.SystemClock.now+=65000;
                        return n;
                    }
                };
            }
            if(!url.getPath().endsWith("/updates.json"))throw new IOException();
            int n=url.getHost().equals("ld0.org")?primary:alternate;
            JSONObject item=new JSONObject().put("packageName","org.rootenterprise.ancestral")
                .put("url","https://ld0.org/yhwh/android/ancestral.apk").put("sha256",digest(n))
                .put("versionName","0."+n+".0").put("versionCode",n);
            return new ByteArrayInputStream(new JSONObject().put("schema",1).append("apps",item).toString().getBytes());
        }
    }
    MainActivity host=new MainActivity();
    AppUpdates bridge=new AppUpdates(host,this);
    BlockingQueue<String> replies=new LinkedBlockingQueue<>();
    int progress;
    public void evaluateJavascript(String js,Object cb){
        JSONArray a=new JSONArray("["+js.substring(js.indexOf('(')+1,js.lastIndexOf(')'))+"]");
        if(a.getString(0).equals("downloading"))progress++;
        else replies.add(a.getString(0)+" "+a.getString(2));
    }
    void step(String label,boolean install,String expected,int launched) throws Exception{
        if(install)bridge.install();else bridge.check(false);
        expect(label,expected,launched);
    }
    void restart(){
        bridge.close();
        bridge=new AppUpdates(host,this);
    }
    void expect(String label,String expected,int launched) throws Exception{
        String got=replies.poll(4,TimeUnit.SECONDS);
        System.out.println(label+" | "+got+" | installer: "+host.installed+" | APK GETs: "+downloads);
        assert got!=null&&got.startsWith(expected)&&host.installed==launched:label;
    }
    void run() throws Exception{
        primary=alternate=live=192;
        step("Release older than installed",false,"publishing",0);
        primary=alternate=live=193;
        step("Installed version",false,"current",0);
        primary=alternate=live=194;
        step("Stage 194",false,"ready 0.194.0",0);
        primary=alternate=live=195;
        step("Newer version before install",true,"ready 0.195.0",0);
        step("Confirm newer version",true,"ready 0.195.0",195);
        host.installed=0;
        primary=193;alternate=live=196;
        step("Primary feed behind",false,"ready 0.196.0",0);
        int count=downloads;
        primary=alternate=193;live=197;
        step("Both catalogs lag",false,"publishing",0);
        assert downloads==count;
        primary=alternate=197;host.net.metered=true;
        step("Metered",false,"metered",0);
        assert downloads==count;
        host.net.metered=false;host.wrongSigner=true;
        step("Wrong signer",false,"failed",0);
        host.wrongSigner=false;
        step("Catch up",false,"ready 0.197.0",0);
        offline=true;
        step("Offline install",true,"ready 0.197.0",197);
        offline=false;host.installed=0;
        count=downloads;
        primary=199;alternate=live=198;
        step("Primary newer than HEAD and alternate",false,"publishing",0);
        assert downloads==count;
        primary=alternate=live=199;failing=true;
        step("Primary 503, alternate fresh",false,"ready 0.199.0",0);
        failing=false;flip=true;
        primary=alternate=live=200;
        step("APK advances between HEAD and GET",false,"ready 0.201.0",0);
        flip=false;primary=alternate=live=200;
        step("Staged 201 but both hosts now 200",true,"publishing",0);
        offline=true;
        step("Offline after superseded stage",true,"failed",0);
        restart();
        step("Superseded receipt stays invalid after restart",false,"failed",0);
        offline=false;primary=alternate=live=202;
        step("Stage 202",false,"ready 0.202.0",0);
        primary=alternate=live=203;invalidTag=true;
        step("ETag missing",true,"failed",0);
        invalidTag=false;
        step("Stage 203",false,"ready 0.203.0",0);
        Files.writeString(Path.of("staged.apk"),"202");
        offline=true;
        step("Offline with staged file changed",true,"failed",0);
        offline=false;primary=alternate=live=204;host.net.metered=true;
        host.permission=false;host.focused=false;
        started=new CountDownLatch(1);finish=new CountDownLatch(1);
        count=downloads;
        progress=0;
        bridge.check(true);
        assert started.await(4,TimeUnit.SECONDS);
        assert replies.isEmpty()&&host.installed==0&&host.settings==0;
        bridge.check(true);bridge.install(); // Never queue consent or duplicate an in-flight download.
        finish.countDown();
        expect("Background cellular download", "permission 0.204.0",0);
        started=null;
        count++;
        assert downloads==count&&host.settings==0;
        assert progress==4; // Initial report and three chunks over 195 simulated seconds.
        host.focused=true;offline=true;
        restart();
        step("No install before presenting restored version",true,"failed",0);
        step("Offline restart restores verified APK",false,"permission 0.204.0",0);
        assert host.settings==0;
        step("Only a tap opens settings",true,"permission 0.204.0",0);
        assert host.settings==1;
        host.permission=true;
        step("Permission granted, same APK",false,"ready 0.204.0",0);
        step("Offline install after restart",true,"ready 0.204.0",204);
        assert downloads==count;
        host.installed=0;restart();host.wrongSigner=true;
        step("Restored APK must still pass signing check",false,"failed",0);
        host.wrongSigner=false;offline=false;
        step("Rebuild receipt from catalog, no new transfer",false,"ready 0.204.0",0);
        assert downloads==count;
        Files.writeString(Path.of("ancestral-update.meta"),"torn receipt");
        restart();offline=true;
        step("Interrupted receipt is never trusted",false,"failed",0);
        offline=false;
        step("Restore healthy receipt",false,"ready 0.204.0",0);
        host.version=204;
        restart();
        step("Already installed clears cached APK",false,"current",0);
        assert !Files.exists(Path.of("staged.apk"))&&!Files.exists(Path.of("ancestral-update.meta"));
        assert downloads==count&&host.settings==1&&versioned==0;
    }
    public static void main(String[] args) throws Exception {
        URL.setURLStreamHandlerFactory(protocol->"https".equals(protocol)?new URLStreamHandler(){
            protected URLConnection openConnection(URL u){return new Fake(u);}
        }:null);
        Test t=new Test();
        try{t.run();}finally{t.bridge.close();}
    }
}
'''

with TemporaryDirectory() as folder:
    tmp = Path(folder)
    for name, body in stubs.items():
        package, name = name.rsplit('.', 1)
        (tmp / (name + '.java')).write_text(f'package {package}; public {body}')
    (tmp / 'Test.java').write_text(test)
    (tmp / 'AppUpdates.java').write_bytes(source.read_bytes())
    subprocess.run(['java','-m','jdk.compiler/com.sun.tools.javac.Main','-cp',jar,'-d','.',*tmp.glob('*.java')], cwd=tmp, check=True)
    subprocess.run(['java','-ea','-cp','.'+os.pathsep+str(jar),'org.rootenterprise.ancestral.Test'], cwd=tmp, check=True)
