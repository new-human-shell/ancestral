package org.rootenterprise.ancestral;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PersistableBundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;
import org.json.JSONObject;
import java.util.ArrayList;

/** Explicit foreground dictation and fixed-destination ChatGPT handoff.
 * The recognizer owns the audio. Only its text is delivered to the editor.
 * Neither path is given an account, a token, a URL, or the family database. */
final class GPTBridge {
    private static final int MICROPHONE=1852;
    private final Activity host;
    private final WebView view;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private Session current;
    private boolean foreground;
    GPTBridge(Activity host,WebView view){this.host=host;this.view=view;}
    private boolean active(){
        return !host.isDestroyed()&&!host.isFinishing()&&LocalAssets.HOME.equals(view.getUrl());
    }
    void resume(){
        foreground=true;
        if(current!=null&&!current.waiting&&current.recognizer==null)current.listen();
    }
    void pause(){
        foreground=false;
        if(current!=null&&!current.waiting)current.finish("");
    }
    void destroy(){
        foreground=false;
        if(current!=null)current.finish("");
    }
    boolean permission(int request){
        if(request!=MICROPHONE)return false;
        if(current==null||!current.waiting)return true;
        current.waiting=false;
        if(!allowed())current.finish("Microphone permission is off. Use your keyboard or allow access in Settings.");
        else if(foreground)current.listen();
        return true;
    }
    private boolean allowed(){return host.checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED;}
    @JavascriptInterface public void start(String id){
        if(id==null||!id.matches("[A-Za-z0-9-]{5,96}"))return;
        host.runOnUiThread(()->{
            if(!foreground||!active())return;
            if(current!=null)current.finish("");
            current=new Session(id);
            if(allowed())current.listen();
            else{
                current.waiting=true;
                try{host.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},MICROPHONE);}
                catch(RuntimeException denied){current.finish("Allow microphone access in Settings.");}
            }
        });
    }
    @JavascriptInterface public void stop(String id,boolean cancel){
        host.runOnUiThread(()->{
            if(current==null||!current.id.equals(id))return;
            if(cancel||current.recognizer==null)current.finish("");
            else current.stop();
        });
    }
    private final class Session implements RecognitionListener {
        private final String id;
        private SpeechRecognizer recognizer;
        private final Runnable deadline=()->finish("");
        private boolean waiting,stopping;
        Session(String id){this.id=id;}
        void listen(){
            if(!active()||!foreground||current!=this)return;
            try{
                if(!SpeechRecognizer.isRecognitionAvailable(host)){
                    finish("Speech recognition is unavailable. Try the keyboard microphone.");return;
                }
                recognizer=SpeechRecognizer.createSpeechRecognizer(host);
                recognizer.setRecognitionListener(this);
                Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1)
                    .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,true);
                if(Build.VERSION.SDK_INT>=33){
                    intent.putExtra(RecognizerIntent.EXTRA_ENABLE_FORMATTING,RecognizerIntent.FORMATTING_OPTIMIZE_QUALITY)
                          .putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION,RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS)
                          .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS,300000);
                }
                handler.postDelayed(deadline,305000);
                recognizer.startListening(intent);
            }catch(RuntimeException unavailable){finish("Try the microphone on your keyboard.");}
        }
        void stop(){
            if(stopping)return;
            stopping=true;
            handler.removeCallbacks(deadline);
            handler.postDelayed(deadline,3500);
            try{recognizer.stopListening();}catch(RuntimeException interrupted){finish("");}
        }
        void finish(String error){
            if(current!=this)return;
            current=null;
            handler.removeCallbacks(deadline);
            if(recognizer!=null){
                try{recognizer.destroy();}catch(RuntimeException ignored){}
                recognizer=null;
            }
            deliver("done",error);
        }
        void deliver(String event,String text){
            if(!active())return;
            String data=JSONObject.quote(text).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
            view.evaluateJavascript("window.dispatchEvent(new CustomEvent('gpt-speech',{detail:{id:'"+id+"',event:'"+event+"',text:"+data+"}}))",null);
        }
        private void words(Bundle result,String kind){
            if(current!=this||result==null)return;
            ArrayList<String> lines=result.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            if(lines!=null&&!lines.isEmpty()&&lines.get(0)!=null&&!lines.get(0).trim().isEmpty())deliver(kind,lines.get(0));
        }
        public void onReadyForSpeech(Bundle options){if(current==this)deliver("ready","");}
        public void onResults(Bundle result){words(result,"segment");finish("");}
        public void onSegmentResults(Bundle result){words(result,"segment");}
        public void onEndOfSegmentedSession(){finish("");}
        public void onPartialResults(Bundle result){words(result,"partial");}
        public void onError(int code){
            if(stopping||code==SpeechRecognizer.ERROR_SPEECH_TIMEOUT)finish("");
            else if(code==SpeechRecognizer.ERROR_NO_MATCH)finish("Couldn’t make out the last words. Try again.");
            else if(code==SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS)finish("Allow microphone access in Settings.");
            else finish("Speech recognition stopped. Check the connection or use keyboard dictation.");
        }
        public void onBeginningOfSpeech(){}
        public void onEndOfSpeech(){}
        public void onRmsChanged(float level){}
        public void onBufferReceived(byte[] buffer){}
        public void onEvent(int code,Bundle data){}
    }
    @JavascriptInterface public void copy(String text,boolean launch){
        if(text==null||text.length()>200000)return;
        host.runOnUiThread(()->{
            if(!active()||!foreground)return;
            if(!text.isEmpty())try{
                ClipData data=ClipData.newPlainText("Ancestral GPT",text);
                if(Build.VERSION.SDK_INT>=24){
                    PersistableBundle flags=new PersistableBundle();
                    flags.putBoolean("android.content.extra.IS_SENSITIVE",true);
                    data.getDescription().setExtras(flags);
                }
                ((ClipboardManager)host.getSystemService(Activity.CLIPBOARD_SERVICE)).setPrimaryClip(data);
            }catch(RuntimeException unavailable){
                Toast.makeText(host,"Copy failed. Select the text and copy it manually.",Toast.LENGTH_LONG).show();return;
            }
            if(!launch)return;
            // Preserve the current conversation. Never put a draft in a URL.
            try{
                host.startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
                    .setPackage("com.openai.chatgpt").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED));
            }catch(RuntimeException unavailable){
                try{host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://chatgpt.com/")));}
                catch(RuntimeException e){Toast.makeText(host,"Open ChatGPT on your device.",Toast.LENGTH_LONG).show();}
            }
        });
    }
}
