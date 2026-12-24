package org.rootenterprise.ancestral;

import android.app.Activity;
import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.provider.ContactsContract;
import android.provider.Telephony;
import android.telephony.PhoneNumberUtils;
import android.telephony.SmsManager;
import org.json.JSONArray;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private WebView web;
    private FolderStream folders;
    private ChatAssistant assistant;
    private SnippetFiles snippets;
    private SharedPreferences prefs;
    // An Activity may be recreated while a previous WebView is finishing a call.
    // Serialize all family reads and writes across bridges in this process.
    private static final Object FAMILY_LOCK = new Object();
    private static final String STATE = "state", AGENT_UNDO = "agentUndo";
    private String pendingBackup;
    private static final int EXPORT = 12, IMPORT = 13, CONTACT = 14, SMS_PERMISSION = 15, MAX = 2_000_000;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences("homestead", MODE_PRIVATE);
        if (state != null) pendingBackup = state.getString("pendingBackup");
        getWindow().setStatusBarColor(Color.rgb(54,69,49));
        getWindow().setNavigationBarColor(Color.rgb(54,69,49));
        getWindow().getDecorView().setSystemUiVisibility(0);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(243,220,162));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowFileAccessFromFileURLs(false);
        web.getSettings().setAllowUniversalAccessFromFileURLs(false);
        web.getSettings().setBlockNetworkLoads(true);
        web.getSettings().setGeolocationEnabled(false);
        web.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new LocalAssets(getAssets()));
        web.addJavascriptInterface(new LocalStore(), "AncestralNative");
        assistant = ChatAssistant.attach(this, web);
        web.addJavascriptInterface(assistant, "Plan");
        folders=new FolderStream(this,web);
        web.addJavascriptInterface(folders,"FolderStream");
        snippets = new SnippetFiles(this,web,"Ancestral");
        web.addJavascriptInterface(snippets,"Snippets");
        setContentView(web);
        web.loadUrl(LocalAssets.HOME);
    }

    private final class LocalStore {
        @JavascriptInterface public String smsAccess() {
            JSONObject result = new JSONObject();
            try {
                result.put("read", checkSelfPermission(Manifest.permission.READ_SMS) == PackageManager.PERMISSION_GRANTED);
                result.put("send", checkSelfPermission(Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED);
            } catch (Exception ignored) {}
            return result.toString();
        }
        @JavascriptInterface public void requestSms() {
            runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.READ_SMS, Manifest.permission.SEND_SMS}, SMS_PERMISSION));
        }
        @JavascriptInterface public String thread(String phone) {
            JSONArray messages = new JSONArray();
            if (phone == null || phone.trim().isEmpty() || checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) return "[]";
            String[] projection = {"_id","address","body","date","type"};
            try (Cursor c = getContentResolver().query(Telephony.Sms.CONTENT_URI, projection, "type IN (1,2,4,5,6)", null, "date DESC")) {
                if (c != null) while (c.moveToNext() && messages.length() < 250) {
                    String addr=c.getString(1);
                    if (addr != null && PhoneNumberUtils.compare(phone,addr)) {
                        JSONObject m=new JSONObject();
                        m.put("id",c.getString(0));m.put("body",c.getString(2));m.put("time",c.getLong(3));m.put("type",c.getInt(4));
                        messages.put(m);
                    }
                }
            } catch(Exception ignored) {}
            return messages.toString();
        }
        @JavascriptInterface public String sendSms(String phone, String body) {
            if (phone==null || phone.isEmpty() || body==null || body.trim().isEmpty() || body.length()>6000) return "Invalid SMS";
            if (checkSelfPermission(Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED) return "Android has not granted SMS sending";
            try {
                SmsManager manager=SmsManager.getDefault();
                java.util.ArrayList<String> parts=manager.divideMessage(body);
                if (parts.size()==1) manager.sendTextMessage(phone,null,body,null,null);
                else manager.sendMultipartTextMessage(phone,null,parts,null,null);
                return "Submitted to Android";
            } catch(Exception e) { return "Unable to send; check SIM and SMS access"; }
        }
        @JavascriptInterface public void openSms(String phone, String body) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SENDTO, Uri.fromParts("smsto", phone==null ? "" : phone, null));
                i.putExtra("sms_body", body==null ? "" : body);
                try { startActivity(i); } catch(Exception e) { toast("No SMS app available"); }
            });
        }
        @JavascriptInterface public void openWebsite() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://thedynamiclinker.com/"))); }
                catch(Exception e) { toast("No web browser available"); }
            });
        }
        @JavascriptInterface public void openGithub(String url) {
            if (url == null || !url.matches("https://github\\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")) return;
            Uri target = Uri.parse(url);
            if (!"https".equals(target.getScheme()) || !"github.com".equals(target.getHost())) return;
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW,target)); }
                catch(Exception e) { toast("No web browser available"); }
            });
        }
        @JavascriptInterface public void pickContact() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_PICK, ContactsContract.CommonDataKinds.Phone.CONTENT_URI);
                try { startActivityForResult(i, CONTACT); } catch(Exception e) { toast("No contacts app available"); }
            });
        }
        @JavascriptInterface public String load() {
            synchronized (FAMILY_LOCK) { return prefs.getString(STATE, ""); }
        }
        private boolean valid(String json, boolean family) {
            if (json == null || json.isEmpty() || json.length() > MAX) return false;
            try {
                JSONObject doc = new JSONObject(json);
                return !family || (doc.optInt("version")==1 && doc.optJSONObject("profile")!=null
                        && doc.optJSONArray("members")!=null && doc.optJSONArray("projects")!=null);
            } catch (Exception invalid) { return false; }
        }
        // One synchronous SharedPreferences transaction for the current document
        // and its undo point. null removes a key. An empty undo string represents
        // a brand new family with no previously saved document.
        private boolean writeFamily(String next, String previous) {
            String current = prefs.getString(STATE, null);
            String undo = prefs.getString(AGENT_UNDO, null);
            try {
                if (prefs.edit().putString(STATE,next).putString(AGENT_UNDO,previous).commit()) return true;
            } catch (RuntimeException ignored) {}
            // On a failed disk write Android may already have changed its in-memory
            // map. Roll back both entries before other bridge calls can see them.
            try { prefs.edit().putString(STATE,current).putString(AGENT_UNDO,undo).commit(); }
            catch (RuntimeException ignored) {}
            return false;
        }
        @JavascriptInterface public boolean save(String json) {
            if (!valid(json,false)) return false;
            synchronized (FAMILY_LOCK) {
                // A later manual edit or backup restore supersedes the undo point.
                return json.equals(load()) || writeFamily(json,null);
            }
        }
        @JavascriptInterface public boolean saveAgent(String expectedRaw, String nextJson) {
            if (!valid(nextJson,true) || nextJson.equals(expectedRaw)) return false;
            synchronized (FAMILY_LOCK) {
                if (!load().equals(expectedRaw)) return false;
                if (!expectedRaw.isEmpty() && !valid(expectedRaw,true)) return false;
                return writeFamily(nextJson,expectedRaw);
            }
        }
        @JavascriptInterface public boolean canUndoAgent() {
            synchronized (FAMILY_LOCK) { return prefs.contains(AGENT_UNDO); }
        }
        @JavascriptInterface public boolean undoAgent(String expectedRaw) {
            synchronized (FAMILY_LOCK) {
                if (!load().equals(expectedRaw)) return false;
                String prior = prefs.getString(AGENT_UNDO,null);
                if (prior == null || (!prior.isEmpty() && !valid(prior,true))) return false;
                return writeFamily(prior.isEmpty() ? null : prior,null);
            }
        }
        @JavascriptInterface public void exportBackup(String json) {
            if (json == null || json.length() > MAX) return;
            runOnUiThread(() -> {
                pendingBackup = json;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, "ancestral-backup.json");
                try { startActivityForResult(i, EXPORT); } catch (Exception e) { toast("Could not open the file picker"); }
            });
        }
        @JavascriptInterface public void importBackup() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try { startActivityForResult(i, IMPORT); } catch (Exception e) { toast("Could not open the file picker"); }
            });
        }
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (pendingBackup != null) out.putString("pendingBackup", pendingBackup);
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if(folders!=null)folders.result(request,result,data);
        if (snippets.result(request,result,data)) return;
        if (result != RESULT_OK || data == null || data.getData() == null) {
            if (request == EXPORT) pendingBackup = null;
            return;
        }
        try {
            if (request == CONTACT) {
                try (Cursor c = getContentResolver().query(data.getData(), new String[]{ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME, ContactsContract.CommonDataKinds.Phone.NUMBER}, null, null, null)) {
                    if(c!=null && c.moveToFirst()) {
                        JSONObject contact=new JSONObject(); contact.put("name",c.getString(0)); contact.put("phone",c.getString(1));
                        web.evaluateJavascript("window.receiveContact("+JSONObject.quote(contact.toString())+")",null);
                    }
                }
            } else if (request == EXPORT && pendingBackup != null) {
                try (OutputStream sink = getContentResolver().openOutputStream(data.getData(), "wt")) {
                    if (sink == null) throw new Exception();
                    sink.write(pendingBackup.getBytes(StandardCharsets.UTF_8));
                }
                pendingBackup = null;
                toast("Backup saved");
            } else if (request == IMPORT) {
                try (InputStream in = getContentResolver().openInputStream(data.getData())) {
                    if (in == null) throw new Exception();
                    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                    byte[] b = new byte[8192];
                    int n;
                    while ((n = in.read(b)) != -1) {
                        if (bytes.size()+n > MAX) throw new Exception();
                        bytes.write(b,0,n);
                    }
                    String json = new String(bytes.toByteArray(), StandardCharsets.UTF_8);
                    web.evaluateJavascript("window.receiveBackup(" + JSONObject.quote(json) + ")", null);
                }
            }
        } catch (Exception e) { toast("Could not read or write that backup"); }
    }

    @Override public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request,permissions,results);
        if(request==SMS_PERMISSION) web.evaluateJavascript("window.smsChanged && window.smsChanged()",null);
    }
    @Override protected void onResume() {
        super.onResume();
        if(assistant!=null)assistant.onResume(this);
        if(web!=null) web.evaluateJavascript("window.smsChanged && window.smsChanged()",null);
    }
    @Override protected void onPause() {
        if(assistant!=null) assistant.onPause(this);
        super.onPause();
    }
    @Override protected void onDestroy() {
        if(assistant!=null) assistant.detach(this);
        if(web!=null){
            web.removeJavascriptInterface("AncestralNative");
            web.removeJavascriptInterface("Plan");
            web.removeJavascriptInterface("FolderStream");
            if(folders!=null)folders.close();
            web.removeJavascriptInterface("Snippets");
            if(web.getParent() instanceof ViewGroup) ((ViewGroup)web.getParent()).removeView(web);
            web.destroy();
            web=null;
        }
        super.onDestroy();
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("Boolean((window.Workshop && typeof window.Workshop.back==='function' && window.Workshop.back())"
                + " || (typeof window.handleBack==='function' && window.handleBack()))", result -> {
            if (!"true".equals(result)) super.onBackPressed();
        });
    }
}
