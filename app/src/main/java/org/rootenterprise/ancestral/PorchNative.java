package org.rootenterprise.ancestral;

import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PersistableBundle;
import android.webkit.JavascriptInterface;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.CookieHandler;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/** The local game can post to one endpoint. Invitations leave through the system chooser. */
final class PorchNative {
    private static final String URL_STRING="https://thedynamiclinker.com/yhwh/ios/ancestral/api/together";
    private static final String FAILURE="{\"error\":\"No signal. Try again.\"}";
    private final MainActivity host;
    private final WebView view;
    private final ExecutorService workers=new ThreadPoolExecutor(0,4,30,TimeUnit.SECONDS,new SynchronousQueue<Runnable>());
    private final ScheduledExecutorService timeout=Executors.newSingleThreadScheduledExecutor();

    PorchNative(MainActivity host, WebView view) { this.host=host;this.view=view; }

    // LocalAssets only serves the signed package in this WebView. No backup,
    // imported game or restored family document contains these credentials.
    private static final String LOGIN="ancestral.player.v1";
    private static synchronized SecretKey loginKey(boolean create) throws Exception {
        KeyStore store=KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        if(store.containsAlias(LOGIN))return (SecretKey)store.getKey(LOGIN,null);
        if(!create)throw new java.security.KeyStoreException();
        KeyGenerator gen=KeyGenerator.getInstance("AES","AndroidKeyStore");
        gen.init(new KeyGenParameterSpec.Builder(LOGIN,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
        return gen.generateKey();
    }

    @JavascriptInterface public synchronized String playerRead(String name) {
        if(!"pending".equals(name)&&!"session".equals(name)&&!"legacy".equals(name))return null;
        return readPlayer(host,name);
    }

    static String readPlayer(Context context,String name) {
        try {
            String raw=context.getSharedPreferences(LOGIN,Context.MODE_PRIVATE).getString(name,null);
            if(raw==null)return "";
            String[] parts=raw.split("[.]");
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE,loginKey(false),new GCMParameterSpec(128,Base64.decode(parts[0],Base64.NO_WRAP)));
            c.updateAAD(name.getBytes(StandardCharsets.UTF_8));
            return new String(c.doFinal(Base64.decode(parts[1],Base64.NO_WRAP)),StandardCharsets.UTF_8);
        } catch(Exception unavailable) { return null; }
    }

    @JavascriptInterface public synchronized boolean playerWrite(String name,String raw) {
        if((!"pending".equals(name)&&!"session".equals(name)&&!"legacy".equals(name))||raw==null||raw.length()>8192)return false;
        try {
            android.content.SharedPreferences.Editor edit=host.getSharedPreferences(LOGIN,Context.MODE_PRIVATE).edit();
            if(raw.isEmpty())return savedIdentity(name,edit.remove(name).commit());
            if(!new JSONObject(raw).optString("key").matches("[a-f0-9]{64}"))return false;
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE,loginKey(true));
            c.updateAAD(name.getBytes(StandardCharsets.UTF_8));
            String saved=Base64.encodeToString(c.getIV(),Base64.NO_WRAP)+"."+
                Base64.encodeToString(c.doFinal(raw.getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP);
            return savedIdentity(name,edit.putString(name,saved).commit());
        } catch(Exception unavailable) { return false; }
    }

    private boolean savedIdentity(String slot,boolean saved){
        if(saved&&!"pending".equals(slot))host.runOnUiThread(()->{
            WhatAlerts.identityChanged(host);
            EmailAlerts.identityChanged(host);
        });
        return saved;
    }

    // The text sender remembers a vault slot, never a second copy of a login.
    static String whatKey(Context context,String role,String fingerprint) {
        for(String name:new String[]{"session","legacy"})try {
            String raw=readPlayer(context,name);
            if(raw==null)return null;
            if(raw.isEmpty())continue;
            JSONObject person=new JSONObject(raw);
            String key=person.getString("key");
            if(!role.equals(person.optString("session".equals(name)?"role":"as"))||
                    person.optBoolean("paused")||!key.matches("[a-f0-9]{64}"))return null;
            byte[] digest=java.security.MessageDigest.getInstance("SHA-256").digest(key.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex=new StringBuilder();
            for(byte b:digest)hex.append(Character.forDigit((b>>4)&15,16)).append(Character.forDigit(b&15,16));
            return fingerprint.contentEquals(hex)?key:null;
        }catch(Exception unavailable){return null;}
        return null;
    }

    static String organizerKey(Context context,String slot) {
        if(!"legacy".equals(slot)&&!"session".equals(slot))return null;
        try {
            JSONObject player=new JSONObject(readPlayer(context,slot));
            String key=player.getString("key");
            return "jason".equals(player.optString("legacy".equals(slot)?"as":"role"))
                &&key.matches("[a-f0-9]{64}")?key:null;
        } catch(Exception unavailable) { return null; }
    }

    @JavascriptInterface public boolean signInTexts(String key,boolean enabled) {
        String slot=null;
        if(enabled){
            if(key==null||!key.matches("[0-9a-f]{64}"))return false;
            for(String candidate:new String[]{"session","legacy"}){
                if(key.equals(organizerKey(host,candidate))){slot=candidate;break;}
            }
            if(slot==null)return false;
        }
        final String selected=slot;
        host.runOnUiThread(()->{if(active())SignInTexts.configure(host,selected);});
        return true;
    }
    @JavascriptInterface public boolean signInTextsEnabled(){return SignInTexts.enabled(host);}
    @JavascriptInterface public boolean signInTextsAsked(){return SignInTexts.asked(host);}
    void textsChanged(boolean enabled) {
        host.runOnUiThread(()->{
            if(active())view.evaluateJavascript("window.signInTextsChanged?.("+enabled+")",null);
        });
    }

    void close() {
        workers.shutdownNow();
        timeout.shutdownNow();
    }

    private boolean active() {
        return !workers.isShutdown()&&!host.isDestroyed()&&!host.isFinishing()&&LocalAssets.HOME.equals(view.getUrl());
    }

    @JavascriptInterface public void openWhatLink(String url) {
        if(url==null||url.length()>2048)return;
        final Uri target;
        try{
            URI parsed=new URI(url);
            if(!"https".equalsIgnoreCase(parsed.getScheme())||parsed.getHost()==null
                    ||parsed.getRawUserInfo()!=null||parsed.getRawAuthority().endsWith(":")
                    ||(parsed.getPort()!=-1&&parsed.getPort()!=443))return;
            target=Uri.parse(parsed.toASCIIString()).normalizeScheme();
            if(!parsed.getHost().equalsIgnoreCase(target.getHost())||target.getUserInfo()!=null
                    ||target.getPort()!=parsed.getPort())return;
        }catch(URISyntaxException|IllegalArgumentException invalid){return;}
        host.runOnUiThread(()->{
            if(!active()||!view.hasWindowFocus())return;
            view.evaluateJavascript("navigator.userActivation && navigator.userActivation.isActive",gesture->{
                if(!active()||!view.hasWindowFocus()||!"true".equals(gesture))return;
                try{host.startActivity(new Intent(Intent.ACTION_VIEW,target).addCategory(Intent.CATEGORY_BROWSABLE));}
                catch(RuntimeException unavailable){Toast.makeText(host,"Could not open the link.",Toast.LENGTH_SHORT).show();}
            });
        });
    }

    private void reply(String id,int code,String packet) {
        String json=JSONObject.quote(packet).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
        host.runOnUiThread(()->{
            if(active())view.evaluateJavascript("window.porchResult?.("+JSONObject.quote(id)+","+code+",JSON.parse("+json+"))",null);
        });
    }

    @JavascriptInterface public void request(String id,String raw) {
        if(id==null||!id.matches("[a-fA-F0-9]{16}"))return;
        host.runOnUiThread(()->{
            if(!active())return;
            try{workers.execute(()->post(id,raw));}
            catch(RejectedExecutionException busy){reply(id,0,FAILURE);}
        });
    }

    static HttpsURLConnection connection(int length) throws java.io.IOException {
        // The application does not install a global cookie handler. Fail closed
        // if another module ever adds one, without changing its global policy.
        if(CookieHandler.getDefault()!=null)throw new IllegalStateException();
        HttpsURLConnection c=(HttpsURLConnection)new URL(URL_STRING).openConnection();
        c.setInstanceFollowRedirects(false);
        c.setUseCaches(false);
        c.setConnectTimeout(12000);
        c.setReadTimeout(12000);
        c.setRequestMethod("POST");
        c.setDoOutput(true);
        c.setFixedLengthStreamingMode(length);
        c.setRequestProperty("Accept","application/json");
        c.setRequestProperty("Content-Type","application/json");
        c.setRequestProperty("Cache-Control","no-store");
        return c;
    }

    private void post(String id,String raw) {
        AtomicBoolean done=new AtomicBoolean();
        HttpsURLConnection c=null;
        ScheduledFuture<?> expiry=null;
        try {
            if(raw==null||raw.length()>180224)throw new IllegalArgumentException();
            byte[] body=raw.getBytes(StandardCharsets.UTF_8);
            JSONObject packet=new JSONObject(raw);
            if(body.length>180224 || (body.length>6144 && !"what-send".equals(packet.optString("op"))))throw new IllegalArgumentException();
            c=connection(body.length);
            // Individual socket timeouts do not bound a stalled response in total.
            final HttpsURLConnection pending=c;
            expiry=timeout.schedule(()->{
                if(done.compareAndSet(false,true)){
                    reply(id,0,FAILURE);
                    pending.disconnect();
                }
            },12,TimeUnit.SECONDS);
            try(OutputStream out=c.getOutputStream()){out.write(body);}
            int status=c.getResponseCode();
            String result=FAILURE;
            try(InputStream in=status>=400?c.getErrorStream():c.getInputStream()){
                if(in!=null){
                    ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                    byte[] buf=new byte[4096];
                    for(int n;(n=in.read(buf))!=-1;){
                        if(bytes.size()+n>262144)throw new java.io.IOException();
                        bytes.write(buf,0,n);
                    }
                    String json=new String(bytes.toByteArray(),StandardCharsets.UTF_8);
                    result=new JSONObject(json).toString();
                }
            }
            if(done.compareAndSet(false,true))reply(id,status,result);
        } catch(Exception unavailable) {
            if(done.compareAndSet(false,true))reply(id,0,FAILURE);
        } finally {
            if(expiry!=null)expiry.cancel(false);
            if(c!=null)c.disconnect();
        }
    }

    // Keep the complete, opaque Checkout fragment. Validate the original
    // authority and path before passing the URL to a different URI parser.
    static boolean checkoutURL(String raw) {
        if(raw==null || raw.length()>8192 || !raw.matches("[!-~]+"))return false;
        try {
            URI u=new URI(raw);
            return "https".equals(u.getScheme()) &&
                "checkout.stripe.com".equals(u.getRawAuthority()) &&
                "checkout.stripe.com".equals(u.getHost()) &&
                u.getRawUserInfo()==null && u.getPort()==-1 &&
                u.getRawPath().matches("/c/pay/[A-Za-z0-9_-]+");
        } catch(URISyntaxException invalid) { return false; }
    }

    @JavascriptInterface public void checkout(String raw) {
        host.runOnUiThread(()->{
            if(!active() || !view.hasWindowFocus())return;
            if(!checkoutURL(raw)){
                Toast.makeText(host,"Invalid checkout link.",Toast.LENGTH_SHORT).show();
                return;
            }
            try {
                host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(raw))
                    .addCategory(Intent.CATEGORY_BROWSABLE));
            } catch(RuntimeException unavailable) {
                Toast.makeText(host,"Could not open the browser for checkout.",Toast.LENGTH_LONG).show();
            }
        });
    }

    @JavascriptInterface public void reviewSignIn(String code) {
        if(code==null||!code.matches("[0-9]{8}"))return;
        String requestUrl="https://ld0.org/ancestral/approve/#"+code;
        host.runOnUiThread(()->{
            if(!active()||!view.hasWindowFocus())return;
            try {
                host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(requestUrl))
                    .addCategory(Intent.CATEGORY_BROWSABLE));
            } catch(RuntimeException unavailable) {
                offerDraft("Couldn’t open a browser",null,requestUrl);
            }
        });
    }

    // Rebuild public drafts from the final URL so a verification link or
    // device key can never follow an invitation into an unaddressed draft.
    static String publicDraft(String text) {
        if(text==null||text.length()>512)return null;
        java.util.regex.Matcher request=java.util.regex.Pattern.compile(
            "(?:^|\\s)(https://ld0\\.org/ancestral/approve/#[0-9]{8})\\z").matcher(text);
        if(!request.find())return null;
        String link=request.group(1);
        return "Open Ancestral → Invite → Help sign in, or use this link. Approve only if the numbers match. "+link;
    }

    @JavascriptInterface public void email(String address,String text) {
        host.runOnUiThread(()->{
            if(!active()||!view.hasWindowFocus())return;
            String body="".equals(address)?publicDraft(text):text;
            if(address==null||address.length()>254||(!address.isEmpty()&&
                    !address.matches("[A-Za-z0-9_.+'-]{1,64}@[A-Za-z0-9.-]+[.][A-Za-z]{2,63}"))||
                    body==null||body.isEmpty()||body.length()>512){
                Toast.makeText(host,"Check the address and message.",Toast.LENGTH_SHORT).show();
                return;
            }
            openEmail(address,body);
        });
    }

    private void openEmail(String address,String body) {
        if(!active())return;
        Uri mail=Uri.parse("mailto:"+Uri.encode(address,"@")+"?subject=Ancestral&body="+Uri.encode(body));
        try{host.startActivity(new Intent(Intent.ACTION_SENDTO,mail));}
        catch(RuntimeException unavailable){
            // Some tablet mail clients only register for mailto links.
            try{host.startActivity(new Intent(Intent.ACTION_VIEW,mail));}
            catch(RuntimeException noMail){offerDraft("Couldn’t open email",address.isEmpty()?null:address,body);}
        }
    }

    @JavascriptInterface public void draft(String phone,String text) {
        host.runOnUiThread(()->{
            if(!active()||!view.hasWindowFocus())return;
            String body="".equals(phone)?publicDraft(text):text;
            if(phone==null||(!phone.isEmpty()&&!phone.matches("[+][1-9][0-9]{6,14}"))||
                    body==null||body.isEmpty()||body.length()>512){
                Toast.makeText(host,"Check the phone number and message.",Toast.LENGTH_SHORT).show();
                return;
            }
            // The user reviews and sends in another SMS app, even if
            // Ancestral is currently the default SMS handler.
            if(!host.openOtherSms(phone,body))offerDraft("Couldn’t open Messages",phone,body);
        });
    }

    // A private link must never silently fall through to a generic share
    // sheet. Keep the intended recipient in view and let the sender choose.
    private void offerDraft(String title,String recipient,String text) {
        if(!active()||!view.hasWindowFocus())return;
        AlertDialog.Builder dialog=new AlertDialog.Builder(host).setTitle(title)
            .setMessage(recipient==null||recipient.isEmpty()?"Copy the message and paste it into another app.":
                    "Copy the message and send it privately to "+recipient+".")
            .setPositiveButton("Copy message",(d,which)->copy(text))
            .setNegativeButton("Cancel",null);
        String request=publicDraft(text);
        if(request!=null&&recipient!=null&&(recipient.isEmpty()||recipient.startsWith("+"))){
            dialog.setMessage("Email the request to someone who can approve this device.")
                  .setNeutralButton("Open Mail",(d,which)->view.post(()->openEmail("",request)));
        }
        dialog.show();
    }

    @JavascriptInterface public void share(String message) {
        if(message==null||message.isEmpty()||message.length()>4096)return;
        host.runOnUiThread(()->{
            if(!active())return;
            Intent send=new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,message);
            try{host.startActivity(Intent.createChooser(send,"Share Ancestral"));}
            catch(RuntimeException unavailable){offerDraft("Couldn’t open sharing",null,message);}
        });
    }

    @JavascriptInterface public void copy(String text) {
        if(text==null||text.isEmpty()||text.length()>4096)return;
        host.runOnUiThread(()->{
            if(!active())return;
            try{
                ClipData data=ClipData.newPlainText("Ancestral",text);
                if(Build.VERSION.SDK_INT>=24){
                    PersistableBundle extras=new PersistableBundle();
                    extras.putBoolean("android.content.extra.IS_SENSITIVE",true);
                    data.getDescription().setExtras(extras);
                }
                ((ClipboardManager)host.getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(data);
            }catch(RuntimeException unavailable){Toast.makeText(host,"Could not copy. Try Share.",Toast.LENGTH_SHORT).show();}
        });
    }
}
