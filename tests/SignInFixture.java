package org.rootenterprise.ancestral;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.Log;
import android.view.MotionEvent;
import android.webkit.WebView;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.StringReader;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.MessageDigest;
import java.security.Signature;
import java.security.interfaces.RSAPublicKey;
import java.util.Arrays;
import org.json.JSONArray;
import org.json.JSONObject;
import static org.rootenterprise.ancestral.PlanProtocol.*;

/** Compiled into the disposable emulator copy only. All identities are synthetic. */
public final class SignInFixture {
    private final WebView web;
    SignInFixture(WebView web) { this.web = web; }

    // An untouched Android WebView can display the game without owning
    // input focus. Drive a real field tap in the disposable emulator app.
    @android.webkit.JavascriptInterface public void tapField(double x, double y) {
        if (!(x > 0 && x < 1 && y > 0 && y < 1)) return;
        web.post(() -> {
            web.requestFocusFromTouch();
            long down = SystemClock.uptimeMillis();
            float px = (float)(x * web.getWidth()), py = (float)(y * web.getHeight());
            for (int action : new int[]{MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP}) {
                MotionEvent tap = MotionEvent.obtain(down, SystemClock.uptimeMillis(), action, px, py, 0);
                tap.setSource(android.view.InputDevice.SOURCE_TOUCHSCREEN);
                web.dispatchTouchEvent(tap);
                tap.recycle();
            }
        });
    }

    @android.webkit.JavascriptInterface public void report(String stage){
        if(stage!=null && stage.matches("(failed|passed)-[a-z-]{1,32}")) Log.i(TAG,stage);
    }
    private static final String TAG="AncestralAuthTest";
    private static final String CLIENT="fixture-issued-client";
    private static final String ACCESS="fixture-access";
    private static final String CODE="fixture-code";
    private static volatile Uri attempt;
    private static int voiceAttempts;
    private static JSONArray keys;
    private static void check(boolean ok){if(!ok)throw new IllegalStateException("Invalid fixture state");}
    private static String param(Uri uri,String key){
        String v=uri.getQueryParameter(key);
        check(v!=null&&!v.isEmpty());
        return v;
    }
    static void open(Activity activity,String url){
        Uri auth=Uri.parse(url);
        check(url.startsWith(ISSUER+"/api/accounts/authorize?"));
        check("S256".equals(param(auth,"code_challenge_method")));
        check("dynamic_agent_client".equals(param(auth,"client_id")));
        check(granted(param(auth,"scope")));
        check("Ancestral".equals(param(auth,"agent_name_hint")));
        check(API.equals(param(auth,"resource")));
        param(auth,"nonce");param(auth,"ext_agent_host_id");
        Uri dest=Uri.parse(param(auth,"redirect_uri"));
        check("http".equals(dest.getScheme()) && "127.0.0.1".equals(dest.getHost())
                && "/auth/callback".equals(dest.getPath()) && dest.getPort()>0);
        attempt=auth;
        activity.startActivity(new Intent(Settings.ACTION_SETTINGS));
        Log.i(TAG,"settings-open");
        new Thread(()->{
            // Give Android time to freeze a process that lacks a foreground service.
            SystemClock.sleep(19000);
            try(Socket socket=new Socket("127.0.0.1",dest.getPort())){
                socket.setSoTimeout(15000);
                String query=form("state",param(auth,"state"),"code",CODE,"client_id",CLIENT);
                socket.getOutputStream().write(bytes("GET /auth/callback?"+query+" HTTP/1.1\r\nHost: 127.0.0.1:"+
                    dest.getPort()+"\r\nConnection: close\r\n\r\n"));
                String status=new BufferedReader(new InputStreamReader(socket.getInputStream(),StandardCharsets.US_ASCII)).readLine();
                check(status!=null&&(status.contains(" 200 ")||status.contains(" 303 ")||status.contains(" 302 ")));
                Log.i(TAG,"loopback-ok");
            }catch(Exception ignored){Log.e(TAG,"loopback-failed");}
        },"Fixture-callback").start();
    }
    private static String idToken(boolean login) throws Exception {
        KeyPairGenerator generator=KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        KeyPair pair=generator.generateKeyPair();
        RSAPublicKey pub=(RSAPublicKey)pair.getPublic();
        byte[] modulus=pub.getModulus().toByteArray();
        if(modulus[0]==0)modulus=Arrays.copyOfRange(modulus,1,modulus.length);
        keys=new JSONArray().put(new JSONObject().put("kid","fixture").put("kty","RSA")
            .put("alg","RS256").put("use","sig").put("n",url64(modulus))
            .put("e",url64(pub.getPublicExponent().toByteArray())));
        long now=System.currentTimeMillis()/1000;
        JSONObject header=new JSONObject().put("alg","RS256").put("kid","fixture").put("typ","JWT");
        JSONObject claims=new JSONObject().put("iss",ISSUER).put("aud",CLIENT).put("iat",now).put("exp",now+3600)
            .put("sub","fixture-user").put("email","fixture@example.invalid");
        if(login)claims.put("nonce",param(attempt,"nonce"));
        String payload=url64(bytes(header.toString()))+"."+url64(bytes(claims.toString()));
        Signature signer=Signature.getInstance("SHA256withRSA");
        signer.initSign(pair.getPrivate());signer.update(bytes(payload));
        return payload+"."+url64(signer.sign());
    }
    static String request(String endpoint,String access,String body,boolean events,JSONObject receipt)throws Exception {
        if(endpoint.equals(TOKEN)){
            Uri grant=Uri.parse("https://fixture.invalid/?"+body);
            check(CLIENT.equals(param(grant,"client_id")) && API.equals(param(grant,"resource")));
            if("refresh_token".equals(param(grant,"grant_type"))){
                check("fixture-refresh".equals(param(grant,"refresh_token")));
                Log.i(TAG,"renew-ok");
                // No new scope or nonce on this rotation.
                return new JSONObject().put("token_type","Bearer").put("expires_in",3600)
                    .put("id_token",idToken(false)).put("access_token",ACCESS).put("refresh_token","rotated").toString();
            }
            check("authorization_code".equals(param(grant,"grant_type")));
            check(CODE.equals(param(grant,"code")));
            check(param(attempt,"redirect_uri").equals(param(grant,"redirect_uri")));
            byte[] hash=MessageDigest.getInstance("SHA-256").digest(bytes(param(grant,"code_verifier")));
            check(param(attempt,"code_challenge").equals(url64(hash)));
            Log.i(TAG,"grant-ok");
            // Force one refresh as soon as the web app requests the catalog.
            return new JSONObject().put("token_type","Bearer").put("expires_in",30).put("scope",SCOPE)
                .put("id_token",idToken(true)).put("access_token","short-lived").put("refresh_token","fixture-refresh").toString();
        }
        if(endpoint.equals(ISSUER+"/.well-known/jwks.json")){
            check(keys!=null);
            Log.i(TAG,"identity-issued");
            return new JSONObject().put("keys",keys).toString();
        }
        check(ACCESS.equals(access));
        if(endpoint.equals(API+"/models")){
            JSONObject model=new JSONObject().put("slug","fixture-text").put("display_name","Text model")
                .put("visibility","list").put("input_modalities",new JSONArray().put("text"));
            Log.i(TAG,attempt==null?"reopened-session":"initial-session");
            return new JSONObject().put("models",new JSONArray().put(model)).toString();
        }
        check(events&&endpoint.equals(API+"/responses"));
        JSONObject req=new JSONObject(body);
        check("fixture-text".equals(req.getString("model")) && req.getBoolean("stream") && !req.getBoolean("store"));
        String input=req.getJSONArray("input").getJSONObject(0).getString("content");
        if(receipt!=null){
            check(input.matches("ANCESTRAL-[0-9a-f]{8}"));
            check(body.equals(checkBody("fixture-text",input)));
            String delta=new JSONObject().put("type","response.output_text.delta").put("delta",input).toString();
            JSONObject response=new JSONObject().put("status","completed")
                    .put("usage",new JSONObject().put("total_tokens",19));
            String end=new JSONObject().put("type","response.completed").put("response",response).toString();
            Log.i(TAG,"check-ok");
            return PlanProtocol.events(new BufferedReader(new StringReader(
                "data: "+delta+"\n\ndata: "+end+"\n\n")),receipt);
        }
        if(req.getString("instructions").contains("personName") && req.getString("instructions").contains("farm greetings")){
            // Drop the first connection. The bridge must submit just one retry.
            if(++voiceAttempts==1){
                VoiceRequestTest.main(new String[0]);
                Log.i(TAG,"voice-interrupted");
                throw new java.io.IOException("fixture connection lost");
            }
            check(voiceAttempts==2);
            JSONObject context=new JSONObject(input);
            check(context.length()==9 && context.getString("personId").equals("voice-resident"));
            String guidance=context.getString("guidance");
            check(context.getString("personName").equals("Fern") && guidance.startsWith("Calls me Sprout and loves gardening."));
            check(guidance.length()>150000 && guidance.endsWith("She ends with “晚安”."));
            check(!input.contains("private fixture note") && !input.contains("+10005550101"));
            JSONArray lines=new JSONArray();
            for(int i=1;i<=12;i++)lines.put("Sprout, shall we look in garden bed "+i+"?");
            String response=new JSONObject().put("version",1).put("personId","voice-resident")
                .put("personName","Fern").put("lines",lines).toString();
            String delta=new JSONObject().put("type","response.output_text.delta").put("delta",response).toString();
            Log.i(TAG,"voice-ok");
            return PlanProtocol.events(new BufferedReader(new StringReader(
                "data: "+delta+"\n\ndata: {\"type\":\"response.completed\"}\n\n")));
        }
        check(input.contains("Add a visit tracker"));
        check(!body.contains("fixture@example.invalid") && !body.contains("fixture-access"));
        JSONObject block=new JSONObject().put("type","stepper").put("key","visits").put("label","Visits").put("start",4);
        JSONObject result=new JSONObject().put("title","Test title").put("place","home").put("blocks",new JSONArray().put(block));
        String data=new JSONObject().put("type","response.output_text.delta").put("delta",result.toString()).toString();
        Log.i(TAG,"extend-ok");
        return PlanProtocol.events(new BufferedReader(new StringReader(
            "data: "+data+"\n\ndata: {\"type\":\"response.completed\"}\n\n")));
    }
}
