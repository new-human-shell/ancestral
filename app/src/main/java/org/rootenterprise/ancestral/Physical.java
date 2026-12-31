package org.rootenterprise.ancestral;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.AlarmClock;
import android.provider.OpenableColumns;
import android.webkit.WebView;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;
import org.json.JSONObject;

/** One explicit user action at a time. No persisted document grants or health polling. */
final class Physical {
    private static final int TODAY = 24811, FILE = 24812;
    private static final String HEALTH = "com.thedynamiclinker.yhwh.health.mobile";
    private static final String CERT = "84d701e4a2c03b2dce1496a2733ba51f662e91d8601574cc72e4a9b8e1461467";
    private final Activity host;
    private final WebView web;
    private final DeviceTools tools;
    private String pending;
    private int awaiting;
    Physical(Activity host,WebView web,DeviceTools tools) {
        this.host=host; this.web=web; this.tools=tools;
    }
    static void reply(WebView web,String id,JSONObject result) {
        if (web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
        web.evaluateJavascript("window.FarmPhysical?.reply("+JSONObject.quote(id)+",JSON.parse("+
                JSONObject.quote(result.toString())+"))",null);
    }
    private void error(String id,String why) {
        try { reply(web,id,new JSONObject().put("error",why)); } catch (Exception ignored) {}
    }
    static boolean signedPackage(PackageManager pm,String name,String expected) {
        try {
            Signature[] signers=Build.VERSION.SDK_INT>=28
                ? pm.getPackageInfo(name,PackageManager.GET_SIGNING_CERTIFICATES).signingInfo.getApkContentsSigners()
                : pm.getPackageInfo(name,PackageManager.GET_SIGNATURES).signatures;
            if (signers==null || signers.length!=1) return false;
            StringBuilder hex=new StringBuilder();
            for (byte b: MessageDigest.getInstance("SHA-256").digest(signers[0].toByteArray()))
                hex.append(String.format(Locale.ROOT,"%02x",b&255));
            return expected.contentEquals(hex);
        } catch (Exception unavailable) {return false;}
    }
    void open(String id,String kind,String json) {
        if (id==null || !id.matches("[a-z0-9]{6,40}") || !LocalAssets.HOME.equals(web.getUrl())) return;
        if (pending!=null) {error(id,"Finish the open request first.");return;}
        try {
            if ("location".equals(kind)) { tools.weather(id);return; }
            if ("alarm".equals(kind)) {
                JSONObject options=new JSONObject(json);
                int minutes=options.getInt("minutes");
                String label=options.optString("label","Ancestral");
                if (minutes<0 || minutes>=1440 || label.length()>128) {error(id,"Check the time and label.");return;}
                host.startActivity(new Intent(AlarmClock.ACTION_SET_ALARM)
                    .putExtra(AlarmClock.EXTRA_HOUR,minutes/60).putExtra(AlarmClock.EXTRA_MINUTES,minutes%60)
                    .putExtra(AlarmClock.EXTRA_MESSAGE,label).putExtra(AlarmClock.EXTRA_SKIP_UI,false));
                reply(web,id,new JSONObject().put("message","Check your alarm in Clock."));
                return;
            }
            Intent request;
            if ("health".equals(kind)) {
                if (!signedPackage(host.getPackageManager(),HEALTH,CERT)) {error(id,"Install signed YHWH Health 2.4 or enter today’s totals here.");return;}
                request=new Intent("org.rootenterprise.ancestral.READ_TODAY")
                    .setClassName(HEALTH,"com.thedynamiclinker.yhwh.health.ShareTodayActivity");
                awaiting=TODAY;
            } else if ("files".equals(kind)) {
                request=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                awaiting=FILE;
            } else { error(id,"Unknown phone action.");return; }
            pending=id;
            host.startActivityForResult(request,awaiting);
        } catch(Exception unavailable) {
            pending=null;awaiting=0;
            error(id,"health".equals(kind)?"Update YHWH Health to 2.4 to share today’s totals.":
                "alarm".equals(kind)?"No Clock app available.":"Couldn’t open this request.");
        }
    }
    boolean result(int request,int result,Intent data) {
        if (pending==null || request!=awaiting) return false;
        String id=pending;
        pending=null;awaiting=0;
        if (result!=Activity.RESULT_OK || data==null) {error(id,"Cancelled. Nothing imported.");return true;}
        try {
            if (request==TODAY) {
                String day=data.getStringExtra("date");
                if (day==null || !day.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}")) {error(id,"Missing date.");return true;}
                int steps=data.getIntExtra("steps",-1),sleep=data.getIntExtra("sleepMinutes",-1);
                JSONObject out=new JSONObject().put("day",day).put("steps",steps<0?JSONObject.NULL:steps)
                    .put("sleepMinutes",sleep<0 || sleep>1440?JSONObject.NULL:sleep)
                    .put("sleepEstimatedIncomplete",data.getBooleanExtra("sleepEstimatedIncomplete",false));
                reply(web,id,out);
            } else {
                Uri uri=data.getData();
                if (uri==null || !"content".equals(uri.getScheme())) {error(id,"Please choose a document.");return true;}
                new Thread(()->preview(id,uri),"document-preview").start();
            }
        } catch (Exception badResult) {error(id,"Couldn’t read this result.");}
        return true;
    }
    private void preview(String id,Uri uri) {
        try {
            ContentResolver resolver=host.getContentResolver();
            String name="Document",type=resolver.getType(uri);
            long size=-1;
            try (Cursor c=resolver.query(uri,new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE},null,null,null)) {
                if (c!=null && c.moveToFirst()) {
                    if (!c.isNull(0)) name=c.getString(0);
                    if (!c.isNull(1)) size=c.getLong(1);
                }
            }
            if (type==null) type="application/octet-stream";
            JSONObject out=new JSONObject().put("name",name).put("type",type).put("size",size<0?JSONObject.NULL:size);
            if (type.startsWith("text/") || name.toLowerCase(Locale.ROOT).matches(".*[.](txt|md|csv|json|log|js|py|sh|tex)")) {
                try(InputStream in=resolver.openInputStream(uri)) {
                    byte[] bytes=new byte[65536];int n=0,count;
                    while(n<bytes.length && (count=in.read(bytes,n,bytes.length-n))>0) n+=count;
                    out.put("text",new String(bytes,0,n,StandardCharsets.UTF_8));
                }
            }
            host.runOnUiThread(()->{if (!host.isDestroyed()) reply(web,id,out);});
        } catch(Exception unavailable) {host.runOnUiThread(()->{if(!host.isDestroyed()) error(id,"Unable to read this document.");});}
    }
}
