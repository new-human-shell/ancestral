package org.rootenterprise.ancestral;

import android.Manifest;
import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.ImageDecoder;
import android.util.Base64;
import android.view.ViewGroup;
import android.webkit.WebChromeClient;
import android.webkit.WebViewClient;
import android.view.Gravity;
import android.view.View;
import android.widget.FrameLayout;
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
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Locale;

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
        closeRecord();
        foreground=false;
        if(current!=null&&!current.waiting)current.finish("");
    }
    void destroy(){
        releaseRecord();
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
    private void fromTap(Runnable action){
        host.runOnUiThread(()->{
            if(!active()||!foreground)return;
            view.evaluateJavascript("navigator.userActivation && navigator.userActivation.isActive",gesture->{
                if(!active()||!foreground)return;
                if(!"true".equals(gesture)){notice("Tap the button to open it.");return;}
                action.run();
            });
        });
    }
    // Open a reviewed draft. Never accept a caller-supplied URL or mail headers.
    @JavascriptInterface public void compose(String kind,String text,String address){
        fromTap(()->openDraft(kind,text,address));
    }
    private void notice(String message){Toast.makeText(host,message,Toast.LENGTH_LONG).show();}
    private void openDraft(String kind,String text,String address){
        try{
            if("dots".equals(kind)){
                host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://chatgpt.com/dots")));return;
            }
            if(text==null||text.isEmpty()||text.length()>200000){notice("Check the draft length.");return;}
            if("share".equals(kind)){
                Intent plain=new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,text);
                host.startActivity(Intent.createChooser(plain,"Share draft"));return;
            }
            if("work".equals(kind)){
                if(text.length()>8000){notice("Use Share for a long draft.");return;}
                String link="https://chatgpt.com/?prompt="+Uri.encode(text)+"&surface=work";
                if(link.length()>8000){notice("Use Share for a long draft.");return;}
                host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(link)));return;
            }
            if("email".equals(kind)){
                if(text.length()>64000){notice("Use Share for a long draft.");return;}
                if(address==null||address.length()>106||address.contains("..")||
                    !address.matches("[a-z0-9-](?:[a-z0-9.-]{0,28}[a-z0-9-])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)?dotmail\\.com")){
                    notice("Check your Dot email address.");return;
                }
                Uri draft=Uri.parse("mailto:"+address+"?subject=Ancestral%20release&body="+Uri.encode(text));
                host.startActivity(new Intent(Intent.ACTION_SENDTO,draft));return;
            }
            notice("Choose how to open this draft.");
        }catch(RuntimeException unavailable){
            notice("email".equals(kind)?"Could not open email. Try Share.":"Could not open the draft. Try Copy.");
        }
    }
    private static final int COVER=1853;
    private static final String MOVIE="https://raw.githubusercontent.com/new-human-shell/yhwh-el/521d2a00725f71b4e46d2e853aa1070aee309704/share/yhwh/assets/songs/spread-sheet-music.mp4";
    // The game owns the Library controls. The isolated player has no game,
    // file or account bridges, and only covers the slot measured by the page.
    private Record record;
    private static boolean validRecord(String source,int offset){
        return source!=null && ("astounding".equals(source)||source.matches("[A-Za-z0-9_-]{11}"))
                && offset>=0 && offset<=86400;
    }
    @JavascriptInterface public void playRecord(String source,int offset){
        if(!validRecord(source,offset))return;
        host.runOnUiThread(()->{
            if(!active()||!foreground)return;
            releaseRecord();
            Record next=new Record(source,offset);
            record=next;
            // The initial frame can arrive before the asynchronous gesture check.
            view.evaluateJavascript("navigator.userActivation && navigator.userActivation.isActive",gesture->{
                if(record!=next||!active()||!foreground)return;
                if(!"true".equals(gesture)){closeRecord();notice("Tap a song to play it.");return;}
                next.approved=true;
                next.place();
            });
        });
    }
    @JavascriptInterface public void recordFrame(double x,double y,double width,double height){
        host.runOnUiThread(()->{
            if(record==null||!foreground||!active())return;
            record.x=x;record.y=y;record.width=width;record.height=height;
            record.place();
        });
    }
    @JavascriptInterface public void stopRecord(){host.runOnUiThread(this::releaseRecord);}
    @JavascriptInterface public void openEclipse(){
        fromTap(()->{
            try{host.startActivity(new Intent(Intent.ACTION_VIEW,
                Uri.parse("https://en.wikipedia.org/wiki/Solar_eclipse_of_August_21,_2017")));}
            catch(RuntimeException unavailable){notice("Could not open Wikipedia.");}
        });
    }
    @JavascriptInterface public void openFaceLink(String kind){
        final String destination;
        if("github".equals(kind))destination="https://github.com/notarealdeveloper";
        else if("root".equals(kind))destination="https://ld0.org/";
        else return;
        fromTap(()->{
            try{host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(destination)));}
            catch(RuntimeException unavailable){notice("Could not open the profile link.");}
        });
    }
    @JavascriptInterface public void openRecord(String source,int offset){
        if(!validRecord(source,offset))return;
        fromTap(()->{
            String url="astounding".equals(source)?MOVIE:"https://www.youtube.com/watch?v="+source+"&t="+offset+"s";
            try{host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));closeRecord();}
            catch(RuntimeException unavailable){notice("Could not open the original recording.");}
        });
    }
    private void releaseRecord(){
        Record old=record;
        record=null;
        if(old!=null)old.release();
    }
    boolean closeVisibleRecord(){
        return record!=null && record.width>0 && record.height>0 && closeRecord();
    }
    boolean closeRecord(){
        if(record==null)return false;
        releaseRecord();
        if(active())view.evaluateJavascript("window.dispatchEvent(new Event('record-closed'))",null);
        return true;
    }
    private final class Record {
        final String source;
        final int offset;
        final View.OnLayoutChangeListener resize=(v,l,t,r,b,ol,ot,or,ob)->place();
        boolean approved;
        double x,y,width,height;
        WebView video;

        Record(String source,int offset){
            this.source=source;
            this.offset=offset;
            view.addOnLayoutChangeListener(resize);
        }
        void place(){
            if(record!=this||!approved)return;
            int w=view.getWidth(),h=view.getHeight();
            if(!(x>=0 && y>=0 && width>0 && height>0 && x+width<=1.001 && y+height<=1.001
                    && w>0 && h>0 && view.getParent() instanceof FrameLayout)){
                if(video!=null)video.setVisibility(View.INVISIBLE);
                return;
            }
            FrameLayout parent=(FrameLayout)view.getParent();
            int left=(int)Math.round(x*w),top=(int)Math.round(y*h);
            int right=Math.min(w,(int)Math.round((x+width)*w));
            int bottom=Math.min(h,(int)Math.round((y+height)*h));
            FrameLayout.LayoutParams box=new FrameLayout.LayoutParams(Math.max(1,right-left),
                    Math.max(1,bottom-top),Gravity.TOP|Gravity.LEFT);
            box.leftMargin=view.getLeft()-parent.getPaddingLeft()+left;
            box.topMargin=view.getTop()-parent.getPaddingTop()+top;
            if(video!=null){
                video.setLayoutParams(box);
                video.setVisibility(View.VISIBLE);
                return;
            }
            boolean movie="astounding".equals(source);
            String identity="https://"+host.getPackageName().toLowerCase(Locale.ROOT)+"/";
            video=new WebView(host);
            video.setBackgroundColor(Color.BLACK);
            video.getSettings().setJavaScriptEnabled(!movie);
            video.getSettings().setAllowFileAccess(false);
            video.getSettings().setAllowContentAccess(false);
            video.getSettings().setMediaPlaybackRequiresUserGesture(false);
            video.setWebChromeClient(new WebChromeClient());
            video.setWebViewClient(new WebViewClient());
            parent.addView(video,box);
            if(movie){
                video.loadDataWithBaseURL(identity,"<meta name=viewport content='width=device-width'><body style='margin:0;background:black'><video playsinline controls autoplay style='width:100%;height:100%' src='"+MOVIE+"'></video>","text/html","UTF-8",null);
            }else{
                video.loadUrl("https://www.youtube-nocookie.com/embed/"+source+"?playsinline=1&autoplay=1&start="+offset,
                        Collections.singletonMap("Referer",identity));
            }
        }
        void release(){
            view.removeOnLayoutChangeListener(resize);
            if(video==null)return;
            video.stopLoading();
            if(video.getParent() instanceof ViewGroup)((ViewGroup)video.getParent()).removeView(video);
            video.destroy();
            video=null;
        }
    }
    @JavascriptInterface public void chooseCover(){
        fromTap(()->{
            try{host.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE),COVER);}
            catch(RuntimeException unavailable){notice("No photo picker is available.");}
        });
    }
    boolean activityResult(int request,int result,Intent data){
        if(request!=COVER)return false;
        if(result!=Activity.RESULT_OK||data==null||data.getData()==null)return true;
        Uri uri=data.getData();
        if(!"content".equals(uri.getScheme())){notice("Choose a photo from your library.");return true;}
        new Thread(()->{
            try{
                Bitmap image;
                if(Build.VERSION.SDK_INT>=28){
                    image=ImageDecoder.decodeBitmap(ImageDecoder.createSource(host.getContentResolver(),uri),(decoder,info,src)->{
                        int w=info.getSize().getWidth(),h=info.getSize().getHeight();
                        decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
                        decoder.setTargetSampleSize(Math.max(1,Math.max(w,h)/512));
                    });
                }else{
                    BitmapFactory.Options opts=new BitmapFactory.Options();opts.inJustDecodeBounds=true;
                    try(InputStream in=host.getContentResolver().openInputStream(uri)){BitmapFactory.decodeStream(in,null,opts);}
                    opts.inJustDecodeBounds=false;opts.inSampleSize=1;
                    while(Math.max(opts.outWidth,opts.outHeight)/opts.inSampleSize>768)opts.inSampleSize*=2;
                    try(InputStream in=host.getContentResolver().openInputStream(uri)){image=BitmapFactory.decodeStream(in,null,opts);}
                }
                ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                if(image==null||!image.compress(Bitmap.CompressFormat.JPEG,90,bytes))throw new IllegalArgumentException();
                image.recycle();
                String preview=Base64.encodeToString(bytes.toByteArray(),Base64.NO_WRAP);
                host.runOnUiThread(()->{
                    if(active())view.evaluateJavascript("window.dispatchEvent(new CustomEvent('record-cover',{detail:'data:image/jpeg;base64,"+preview+"'}))",null);
                });
            }catch(Exception|OutOfMemoryError broken){host.runOnUiThread(()->notice("Could not read this photo."));}
        },"Ancestral cover").start();
        return true;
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
            // The clipboard fallback opens the current conversation without a query.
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
