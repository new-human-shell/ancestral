package org.rootenterprise.ancestral;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.speech.RecognizerIntent;
import android.webkit.WebView;
import android.widget.Toast;

import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.net.ssl.HttpsURLConnection;

/** Fixed GitHub metadata endpoints, independent of the WebView's network policy.
 * No token is retained between requests, written to disk, or handed to another app. */
final class AccountDrawer {
    private static final int DICTATE=1023;
    private final Activity host;
    private final WebView view;
    private final AtomicBoolean busy=new AtomicBoolean();
    private String pending;

    AccountDrawer(Activity activity,WebView web) {host=activity;view=web;}
    private boolean active() {
        return !host.isDestroyed() && !host.isFinishing() && LocalAssets.HOME.equals(view.getUrl());
    }
    private static String quote(String text) {
        return JSONObject.quote(text).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
    }
    private static boolean valid(String id) {return id!=null && id.matches("[A-Za-z0-9-]{5,96}");}
    void setup(){
        host.runOnUiThread(()->{
            if(!active())return;
            try{
                host.startActivity(new Intent(Intent.ACTION_VIEW,
                    Uri.parse("https://github.com/settings/personal-access-tokens/new?name=Ancestral&expires_in=7")));
            }catch(Exception e){Toast.makeText(host,"Open GitHub settings in your browser.",Toast.LENGTH_SHORT).show();}
        });
    }
    private void repos(String id,int status,String raw) {
        host.runOnUiThread(()->{
            if(active())view.evaluateJavascript("window.dispatchEvent(new CustomEvent('ancestral-repositories',{detail:{id:"
                +quote(id)+",status:"+status+",raw:"+quote(raw)+"}}))",null);
        });
    }
    void read(String id,int page,String token){
        if(!valid(id))return;
        if(page<0||page>9999||token==null||!token.matches("github_pat_[A-Za-z0-9_]{20,230}")){
            repos(id,401,"");return;
        }
        if(!busy.compareAndSet(false,true)){repos(id,429,"");return;}
        new Thread(()->{
            HttpsURLConnection c=null;
            int status=0;
            String raw="";
            try{
                String path=page==0?"/user":"/user/repos?sort=updated&direction=desc&per_page=30&page="+page;
                c=(HttpsURLConnection)new URL("https://api.github.com"+path).openConnection();
                c.setConnectTimeout(6000);c.setReadTimeout(10000);
                c.setInstanceFollowRedirects(false);c.setUseCaches(false);
                c.setRequestProperty("User-Agent","Ancestral");
                c.setRequestProperty("Accept","application/vnd.github+json");
                c.setRequestProperty("Authorization","Bearer "+token);
                status=c.getResponseCode();
                if(status==200){
                    try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                        byte[] chunk=new byte[8192];int n;
                        while((n=in.read(chunk))!=-1){
                            if(out.size()+n>1000000)throw new java.io.IOException();
                            out.write(chunk,0,n);
                        }
                        raw=new String(out.toByteArray(),StandardCharsets.UTF_8);
                    }
                }
            }catch(Exception unavailable){status=0;}
            finally{
                if(c!=null)c.disconnect();
                busy.set(false);
            }
            repos(id,status,raw);
        },"AncestralRepositories").start();
    }

    // Use the system dictation activity. No background audio or microphone access.
    void dictate(String id){
        if(!valid(id))return;
        host.runOnUiThread(()->{
            if(!active())return;
            if(pending!=null){speech(id,"","Finish the other recording first.");return;}
            pending=id;
            try{
                Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1)
                    .putExtra(RecognizerIntent.EXTRA_PROMPT,"Ancestral");
                host.startActivityForResult(intent,DICTATE);
            }catch(Exception unavailable){pending=null;speech(id,"","Use the microphone on your keyboard.");}
        });
    }
    boolean result(int request,int result,Intent data){
        if(request!=DICTATE)return false;
        String id=pending;pending=null;
        if(id!=null){
            String text="";
            try{
                if(result==Activity.RESULT_OK&&data!=null){
                    ArrayList<String> lines=data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
                    if(lines!=null&&!lines.isEmpty()&&lines.get(0)!=null)text=lines.get(0);
                }
            }catch(RuntimeException invalid){text="";}
            speech(id,text.substring(0,Math.min(text.length(),4096)),"");
        }
        return true;
    }
    private void speech(String id,String line,String error){
        if(active())view.evaluateJavascript("window.dispatchEvent(new CustomEvent('ancestral-dictation',{detail:{id:"
            +quote(id)+",text:"+quote(line)+",error:"+quote(error)+"}}))",null);
    }
}
