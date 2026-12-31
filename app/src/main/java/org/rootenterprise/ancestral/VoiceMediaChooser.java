package org.rootenterprise.ancestral;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.webkit.PermissionRequest;
import android.webkit.WebView;

/** Audio only, from a mic tap in the foreground bundled chat. No grants for
 * subframes, another origin, camera, or a request that outlives its chat. */
final class VoiceMediaChooser extends MediaChooser {
    private static final int MIC=1944;
    private final Activity host;
    private final WebView web;
    private PermissionRequest pending;
    private boolean resumed,asking;

    VoiceMediaChooser(Activity activity,WebView page){
        super(activity,page);
        host=activity;
        web=page;
    }
    private boolean local(){
        return !host.isDestroyed()&&!host.isFinishing()&&LocalAssets.HOME.equals(web.getUrl());
    }
    private boolean allowed(){
        return host.checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED;
    }
    @Override public void onPermissionRequest(PermissionRequest request){
        String[] resources=request.getResources();
        String origin=String.valueOf(request.getOrigin());
        if(!resumed||!host.hasWindowFocus()||!local()||pending!=null||asking||
                !("https://appassets.androidplatform.net".equals(origin)||"https://appassets.androidplatform.net/".equals(origin))||
                resources.length!=1||!PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resources[0])){
            request.deny();return;
        }
        pending=request;verify(request,true);
    }
    private void verify(PermissionRequest request,boolean prompt){
        if(!resumed||!local()){deny();return;}
        web.evaluateJavascript("window.FarmWhatVoice?.waiting()===true",answer->{
            if(request!=pending)return;
            if(!resumed||!local()||!"true".equals(answer)){deny();return;}
            if(allowed()){
                pending=null;
                request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            }else if(prompt&&!asking){
                asking=true;
                try{host.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},MIC);}
                catch(RuntimeException unavailable){asking=false;deny();}
            }else deny();
        });
    }
    @Override public void onPermissionRequestCanceled(PermissionRequest request){
        if(request==pending)pending=null;
    }
    private void deny(){
        PermissionRequest request=pending;
        pending=null;
        if(request!=null)request.deny();
    }
    boolean permission(int request){
        if(request!=MIC)return false;
        asking=false;
        if(!allowed())deny();
        else if(resumed&&pending!=null)verify(pending,false);
        return true;
    }
    void resume(){
        resumed=true;
        if(!asking&&pending!=null)verify(pending,false);
    }
    void pause(){
        resumed=false;
        if(asking)return;
        deny();
        if(local())web.evaluateJavascript("window.FarmWhatVoice?.cancel()",null);
    }
    @Override void close(){deny();super.close();}
}
