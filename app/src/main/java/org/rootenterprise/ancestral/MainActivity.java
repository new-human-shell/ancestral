package org.rootenterprise.ancestral;

import android.app.Activity;
import android.app.AlertDialog;
import android.Manifest;
import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.database.ContentObserver;
import android.os.Handler;
import android.os.Looper;
import android.os.Build;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.content.pm.ResolveInfo;
import java.util.ArrayList;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicReference;
import android.net.Uri;
import android.provider.ContactsContract;
import android.provider.Settings;
import android.provider.Telephony;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private WebView web;
    private ContactImport contactImport;
    private InviteContacts inviteContacts;
    private Physical phone;
    private org.yhwh.runtime.NativeCapabilities capabilities;
    private MailboxClient mailbox;
    private PorchNative porch;
    private FamilyMailJob.Bridge mailAlerts;
    private boolean mailReady,pendingMail;
    private FoosballJob.Bridge foosballAlerts;
    private String pendingFoosball;
    private AppUpdates updates;
    private FolderStream folders;
    private TubeFiles tubes;
    private ChatAssistant assistant;
    private AccountDrawer accounts;
    private GPTBridge gpt;
    private SnippetFiles snippets;
    private VoiceMediaChooser mediaChooser;
    private EmailClient emailClient;
    private String pendingEmail;
    private SharedPreferences prefs;
    // An Activity may be recreated while a previous WebView is finishing a call.
    // Serialize all family reads and writes across bridges in this process.
    private static final Object FAMILY_LOCK = new Object();
    private static final String STATE = "state", AGENT_UNDO = "agentUndo";
    // A file picker can outlive the Activity. Keep large exports out of the
    // saved-state transaction and retain only a name in our private cache.
    private File pendingBackup;
    private File clipStage;
    private synchronized void clearClip() {
        if (clipStage != null) clipStage.delete();
        clipStage = null;
    }
    private void clearExport() {
        if (pendingBackup != null) pendingBackup.delete();
        pendingBackup = null;
    }
    private final AtomicReference<String> pendingSmsIntent = new AtomicReference<>("null");
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable smsRefresh = this::refreshSms;
    private final ContentObserver smsObserver = new ContentObserver(handler) {
        @Override public void onChange(boolean selfChange) {
            handler.removeCallbacks(smsRefresh);
            handler.postDelayed(smsRefresh, 150);
        }
    };
    private boolean observingSms;
    private volatile boolean resumed;
    private boolean pendingBedtime, bedtimeReady;
    private static final int LUTUBE = 9043;
    private static final int EXPORT = 12, IMPORT = 13, CONTACT = 14, READ_SMS = 15, SEND_SMS = 16, MAX = 2_000_000;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if(state==null)WhatAlerts.tap(this,getIntent());
        prefs = getSharedPreferences("homestead", MODE_PRIVATE);
        if (state != null) {
            String staged = state.getString("exportName", "");
            if (staged.matches("story--?[0-9]+[.]tmp")) pendingBackup = new File(getCacheDir(), staged);
            pendingSmsIntent.set(state.getString("smsIntent", "null"));
            pendingBedtime = state.getBoolean("pendingBedtime");
            pendingMail = state.getBoolean("pendingMail");
            pendingEmail = state.getString("pendingEmail");
            pendingFoosball = state.getString("pendingFoosball");
        } else {
            captureSmsIntent(getIntent());
            captureEmail(getIntent());
            pendingBedtime = BedtimeReceiver.OPEN.equals(getIntent().getAction());
            pendingMail = FamilyMailJob.OPEN.equals(getIntent().getAction());
            pendingFoosball = FoosballJob.openId(this,getIntent());
        }
        getWindow().setStatusBarColor(Color.rgb(54,69,49));
        getWindow().setNavigationBarColor(Color.rgb(54,69,49));
        getWindow().getDecorView().setSystemUiVisibility(0);
        web = new WebView(this);
        contactImport = new ContactImport(this,web);
        inviteContacts = new InviteContacts(this,web);
        web.setBackgroundColor(Color.rgb(243,220,162));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        // Local playback starts after the folder lookup has completed.
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowFileAccessFromFileURLs(false);
        web.getSettings().setAllowUniversalAccessFromFileURLs(false);
        web.getSettings().setBlockNetworkLoads(false); // LocalAssets enforces the endpoint allowlist and CSP.
        web.getSettings().setGeolocationEnabled(false);
        web.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        mediaChooser = new VoiceMediaChooser(this, web);
        web.setWebChromeClient(mediaChooser);
        tubes=new TubeFiles(this,web);
        mediaChooser.videos=tubes::picked;
        // The first resume can precede script loading. Replay the current
        // state when the local page finishes, including after recreation.
        web.setWebViewClient(new LocalAssets(getAssets(), () -> {
            syncPorchVisibility();
            mailReady = true;
            openMailIfReady();
            openEmailIfReady();
            openFoosballIfReady();
        }, index -> AngryBtsMusic.open(getApplicationContext(), index),
           index -> AngryBtsMusic.score(getApplicationContext(), index), tubes.movies::open));
        mailbox = new MailboxClient(getSharedPreferences("ancestral-inbox", MODE_PRIVATE),
                (id, ok, value) -> runOnUiThread(() -> {
                    if (web != null && !isDestroyed() && LocalAssets.HOME.equals(web.getUrl())) {
                        String json = JSONObject.quote(value).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029");
                        web.evaluateJavascript("window.mailResult && window.mailResult(" + JSONObject.quote(id)
                                + "," + ok + ",JSON.parse(" + json + "))", null);
                    }
                }));
        web.addJavascriptInterface(new LocalStore(), "AncestralNative");
        updates=new AppUpdates(this,web);
        web.addJavascriptInterface(updates,"AncestralUpdates");
        porch=new PorchNative(this,web);
        web.addJavascriptInterface(porch,"PorchNative");
        emailClient = new EmailClient(this,web,porch);
        web.addJavascriptInterface(emailClient,"AncestralEmail");
        mailAlerts = new FamilyMailJob.Bridge(this,web);
        web.addJavascriptInterface(mailAlerts,"AncestralMail");
        foosballAlerts = new FoosballJob.Bridge(this,web);
        web.addJavascriptInterface(foosballAlerts,"AncestralFoosball");
        accounts = new AccountDrawer(this,web);
        gpt = new GPTBridge(this,web);
        web.addJavascriptInterface(gpt,"AncestralGPT");
        assistant = ChatAssistant.attach(this, web);
        web.addJavascriptInterface(assistant, "Plan");
        web.addJavascriptInterface(tubes,"TubeFiles");
        folders=new FolderStream(this,web);
        web.addJavascriptInterface(folders,"FolderStream");
        phone = new Physical(this,web,DeviceTools.install(this,web));
        capabilities=org.yhwh.runtime.NativeCapabilities.install(this,web,LocalAssets.HOME);
        snippets = new SnippetFiles(this,web,"Ancestral");
        web.addJavascriptInterface(snippets,"Snippets");
        setContentView(web);
        web.loadUrl(LocalAssets.HOME);
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        WhatAlerts.tap(this,intent);
        captureEmail(intent);
        openEmailIfReady();
        String invite = FoosballJob.openId(this,intent);
        if (invite != null) {
            pendingFoosball = invite;
            openFoosballIfReady();
        }
        if (FamilyMailJob.OPEN.equals(intent.getAction())) {
            pendingMail = true;
            openMailIfReady();
        }
        if (BedtimeReceiver.OPEN.equals(intent.getAction())) {
            pendingBedtime = true;
            showBedtimeIfReady();
        }
        if (captureSmsIntent(intent) && web != null)
            web.evaluateJavascript("window.smsIntentAvailable && window.smsIntentAvailable()", null);
    }

    private void openFoosballIfReady() {
        if (!resumed || !mailReady || web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
        final String invite = pendingFoosball;
        pendingFoosball = null;
        if (FoosballJob.current(this,invite))
            web.evaluateJavascript("window.FarmFoosball?.openInvite("+JSONObject.quote(invite)+")",null);
    }

    private void captureEmail(Intent intent) {
        String action=intent.getAction();
        if(action!=null&&action.startsWith(EmailAlerts.OPEN)&&EmailAlerts.validTap(this,action))
            pendingEmail=action;
    }

    private void openEmailIfReady() {
        if(pendingEmail==null||!resumed||!mailReady||web==null||!LocalAssets.HOME.equals(web.getUrl()))return;
        String action=pendingEmail;
        pendingEmail=null;
        if(EmailAlerts.validTap(this,action))
            web.evaluateJavascript("window.FarmEmail?.openAlert?.()",null);
    }

    private void openMailIfReady() {
        if (pendingMail && mailReady && web != null && LocalAssets.HOME.equals(web.getUrl())) {
            pendingMail = false;
            web.evaluateJavascript("window.FarmMail?.open()",null);
        }
    }

    private void showBedtimeIfReady() {
        if (pendingBedtime && bedtimeReady && web != null && LocalAssets.HOME.equals(web.getUrl())) {
            pendingBedtime = false;
            web.evaluateJavascript("window.showBedtimeTexts?.()",null);
        }
    }

    private void bedtimeCommand(String action, String plan) {
        if (isFinishing() || isDestroyed() || web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
        bedtimeReady = true;
        JSONObject result = BedtimeReceiver.command(this,action,plan);
        web.evaluateJavascript("window.BedtimeAlerts?.update(" + result + ")", null);
        showBedtimeIfReady();
    }

    private boolean captureSmsIntent(Intent intent) {
        if (intent == null || !Intent.ACTION_SENDTO.equals(intent.getAction())) return false;
        try {
            String[] draft = CarrierSms.draft(intent);
            if (draft == null) return false;
            pendingSmsIntent.set(new JSONObject().put("phone", draft[0]).put("body", draft[1]).toString());
            return true;
        } catch (Exception invalid) { return false; }
    }

    // WebView has no speechSynthesis. Bind on the first tap, never on launch.
    private ZooVoice zooVoice;
    private final class ZooVoice extends UtteranceProgressListener {
        private TextToSpeech engine;
        private String pending;
        private boolean ready;
        private String part = "zoo";
        private String mandarin;
        private Locale selected;
        private int request;

        private boolean selectVoice() {
            if ("zoo-zh".equals(part)) return selectLocalVoice(Locale.SIMPLIFIED_CHINESE);
            if (part.startsWith("abc-ko-")) return selectLocalVoice(Locale.KOREA);
            if ("abcPig".equals(part) && selectLocalVoice(Locale.UK)) return true;
            return selectLocalVoice(Locale.US);
        }

        private boolean selectLocalVoice(Locale desired) {
            if (desired.equals(selected)) return true;
            for (Voice voice : engine.getVoices()) {
                Locale lang = voice.getLocale();
                boolean chinese = Locale.SIMPLIFIED_CHINESE.equals(desired) && lang != null
                        && ("zh".equals(lang.getLanguage()) || "cmn".equals(lang.getLanguage()))
                        && ("CN".equals(lang.getCountry()) || "Hans".equals(lang.getScript()));
                if ((!desired.equals(lang) && !chinese) || voice.isNetworkConnectionRequired()
                        || voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                if (engine.setVoice(voice) != TextToSpeech.SUCCESS) continue;
                selected = desired;
                return true;
            }
            return false;
        }

        private void finishLesson(boolean success) {
            if (!part.startsWith("abc-") || !resumed || web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
            // The bridge accepts only a positive decimal request ID here.
            web.evaluateJavascript("window.ABCKorean?.finish(" + part.substring(7) + "," + success + ")", null);
        }

        void say(String line) {
            pending = line;
            try {
                if (engine == null) {
                    // Even a synchronous initialization failure must run after assignment.
                    engine = new TextToSpeech(getApplicationContext(), status -> handler.post(() -> init(status)));
                } else if (ready) {
                    LuTubeFamilyVoice family = LuTubeFamilyVoice.forTag(part);
                    if (family != null) {
                        selected = null; // The next nonfamily line must reselect its own voice.
                        if (!family.select(engine)) { unavailable(); return; }
                        engine.setPitch(family.pitch);
                        engine.setSpeechRate(family.rate);
                    } else {
                        if (!selectVoice()) { unavailable(); return; }
                        engine.setPitch("court".equals(part) ? .88f : part.startsWith("abc") ? 1.08f : 1f);
                        engine.setSpeechRate("court".equals(part) ? 3.1f : part.startsWith("abc") ? .88f : 1f);
                    }
                    if (engine.speak(line, TextToSpeech.QUEUE_FLUSH, null,
                            Integer.toString(++request)) != TextToSpeech.SUCCESS) unavailable();
                }
            } catch (RuntimeException error) { unavailable(); }
        }

        private void init(int status) {
            if (zooVoice != this || !resumed) return;
            try {
                if (status == TextToSpeech.SUCCESS) {
                    engine.setOnUtteranceProgressListener(this);
                    ready = true;
                    if (pending != null) say(pending);
                    return;
                }
            } catch (RuntimeException error) { /* Missing or disconnected engine. */ }
            unavailable();
        }

        @Override public void onStart(String id) {}
        @Override public void onDone(String id) {
            handler.post(() -> {
                if (zooVoice != this || !Integer.toString(request).equals(id)) return;
                if ("zoo".equals(part) && mandarin != null && resumed) {
                    part = "zoo-zh";
                    String next = mandarin;
                    mandarin = null;
                    say(next);
                } else finishLesson(true);
            });
        }
        @Override public void onError(String id) {
            handler.post(() -> { if (Integer.toString(request).equals(id)) unavailable(); });
        }
        private void unavailable() {
            if (zooVoice != this) return;
            finishLesson(false);
            closeZooVoice();
            if (resumed && "zoo".equals(part)) toast("Check your offline US English voice to hear the animals.");
            if (resumed && "zoo-zh".equals(part)) toast("Install an offline Mandarin voice to hear the Chinese name.");
        }
    }

    private void closeZooVoice() {
        if (zooVoice == null) return;
        TextToSpeech engine = zooVoice.engine;
        zooVoice = null;
        if (engine == null) return;
        try { engine.stop(); } catch (RuntimeException ignored) {}
        try { engine.shutdown(); } catch (RuntimeException ignored) {}
    }

    private static final String WOBOT_PACKAGE = "org.ld0.wobot";
    private static final ComponentName WOBOT_PANEL = new ComponentName(WOBOT_PACKAGE,
            "io.github.colonelpanic8.freefall.AncestralActivity");
    // Same signing certificate as the Wobot entry in LD's Android suite catalog.
    private static final String WOBOT_CERT = "d5f73f8508b042007fb47d5a365c29b6238d7eb0858c9df10cdbfb22bd82f220";
    private volatile WobotReader wobotReader;

    private WobotReader reader() {
        if (!resumed || web == null || !LocalAssets.HOME.equals(web.getUrl())) return null;
        if (wobotReader == null) wobotReader = new WobotReader(web);
        return wobotReader;
    }

    private void closeReader() {
        if (wobotReader != null) wobotReader.close();
        wobotReader = null;
    }

    private final class LocalStore {
        @JavascriptInterface public void catHaptic() {
            runOnUiThread(() -> {
                if (!resumed || web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
                web.performHapticFeedback(android.view.HapticFeedbackConstants.KEYBOARD_TAP);
            });
        }
        @JavascriptInterface public void speakQuest(String part, String text) {
            if (part == null || (!"court".equals(part) && !"abc".equals(part) && !"abcPig".equals(part)
                    && LuTubeFamilyVoice.forTag(part) == null
                    && !part.matches("abc-(?:ko|en)-[1-9][0-9]{0,9}"))) return;
            if (part.startsWith("abc") && (text == null || text.length() > 500)) return;
            if (text == null || text.length() > 3000
                    || !text.matches("[^\\p{Cc}\\p{Zl}\\p{Zp}<>]+")) return;
            runOnUiThread(() -> {
                if (!resumed || web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
                if (zooVoice == null) zooVoice = new ZooVoice();
                zooVoice.part = part;
                zooVoice.say(text);
            });
        }
        @JavascriptInterface public void stopQuestVoice() {
            runOnUiThread(() -> {
                if (zooVoice == null || zooVoice.part.startsWith("zoo")) return;
                zooVoice.pending = null;
                ++zooVoice.request;
                if (zooVoice.ready) zooVoice.engine.stop();
            });
        }
        @JavascriptInterface public void speakZoo(String text) {
            if (text == null || text.length() > 140 || text.trim().isEmpty()
                    || !text.matches("[^\\p{Cc}\\p{Zl}\\p{Zp}<>]+")) return;
            runOnUiThread(() -> {
                if (!resumed || web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
                if (zooVoice == null) zooVoice = new ZooVoice();
                zooVoice.part = "zoo";
                String[] pair = text.split(" · ", 2);
                boolean bilingual = pair.length == 2 && pair[1].matches("[\\p{IsHan}]{1,8}");
                zooVoice.mandarin = bilingual ? pair[1] : null;
                zooVoice.say(bilingual ? pair[0] : text);
            });
        }
        @JavascriptInterface public void physical(String id,String kind,String data) {
            runOnUiThread(() -> {
                if (phone != null && resumed) phone.open(id,kind,data);
            });
        }
        @JavascriptInterface public String appPermissions() {
            return DevicePermissions.read(MainActivity.this);
        }
        @JavascriptInterface public void requestAppPermission(String key) {
            runOnUiThread(() -> {
                if (!resumed || web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
                if (!DevicePermissions.request(MainActivity.this,key)) {
                    web.evaluateJavascript("window.FarmSystem?.refresh?.()",null);
                }
            });
        }
        @JavascriptInterface public int gameIcon() {
            return LauncherIcons.current(MainActivity.this);
        }
        @JavascriptInterface public boolean setGameIcon(int index) {
            return !isFinishing() && !isDestroyed() && LauncherIcons.select(MainActivity.this, index);
        }
        @JavascriptInterface public void bedtime(String action, String plan) {
            runOnUiThread(() -> bedtimeCommand(action,plan));
        }
        @JavascriptInterface public String takeSmsIntent() { return pendingSmsIntent.getAndSet("null"); }
        @JavascriptInterface public void markSmsRead(String phone) { CarrierSms.markRead(MainActivity.this, phone); }
        @JavascriptInterface public String smsSenders() { return CarrierSms.senders(MainActivity.this); }
        @JavascriptInterface public String smsThreadPage(String phone, String world, String beforeId, String threadId) {
            return CarrierSms.threadPage(MainActivity.this, phone, world, beforeId, threadId);
        }
        @JavascriptInterface public void markSmsRowsRead(String phone, String ids) {
            CarrierSms.markRowsRead(MainActivity.this, phone, ids);
        }
        @JavascriptInterface public void requestSmsRole() {
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                try { CarrierSms.requestRole(MainActivity.this); }
                catch (RuntimeException unavailable) { toast("Choose your SMS app in Android settings under Default apps."); }
            });
        }
        @JavascriptInterface public void mailRequest(String id, String action, String json) {
            mailbox.request(id, action, json);
        }
        @JavascriptInterface public String smsAccess() {
            JSONObject result = new JSONObject();
            try {
                result.put("roleHeld", CarrierSms.held(MainActivity.this));
                result.put("roleAvailable", CarrierSms.available(MainActivity.this));
                if (result.optBoolean("roleHeld")) result.put("alerts", CarrierSms.alertsAllowed(MainActivity.this));
                result.put("read", checkSelfPermission(Manifest.permission.READ_SMS) == PackageManager.PERMISSION_GRANTED);
                result.put("send", checkSelfPermission(Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED);
            } catch (Exception ignored) {}
            return result.toString();
        }
        @JavascriptInterface public void requestSms(String action) {
            if (!"read".equals(action) && !"send".equals(action)) return;
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                boolean read = "read".equals(action);
                String permission = read ? Manifest.permission.READ_SMS : Manifest.permission.SEND_SMS;
                if (checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED) {
                    refreshSms();
                    return;
                }
                try {
                    requestPermissions(new String[]{permission}, read ? READ_SMS : SEND_SMS);
                } catch (RuntimeException blocked) { smsBlocked(read); }
            });
        }
        @JavascriptInterface public void smsSettings() { runOnUiThread(MainActivity.this::openSmsSettings); }
        @JavascriptInterface public String thread(String phone) {
            return CarrierSms.thread(MainActivity.this, phone);
        }
        @JavascriptInterface public String sendSms(String phone, String body) {
            if(!resumed||isFinishing()||isDestroyed())return "Return to Ancestral to send this text.";
            return CarrierSms.send(MainActivity.this, phone, body, -1);
        }
        @JavascriptInterface public void openSms(String phone, String body) {
            runOnUiThread(() -> {
                if (!openOtherSms(phone, body)) toast("Could not open another SMS app.");
            });
        }
        @JavascriptInterface public void openCamera() {
            runOnUiThread(() -> {
                if (!resumed || web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
                // Hand control to the regular still camera. Its shutter, storage,
                // and permissions stay with that app. No image returns to the game.
                try { startActivity(new Intent(android.provider.MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA)); }
                catch (RuntimeException unavailable) { toast("Could not open Camera. Check that your camera app is enabled."); }
            });
        }
        // This separate JSON array stays in the signed assets on both platforms.
        // Only literal research links may leave the WebView via the browser.
        private boolean btsIdeasSource(String url) {
            if (!url.startsWith("https://") || url.length() > 1024) return false;
            try (InputStream input = getAssets().open("farm-bts-ideas-sources.js")) {
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                byte[] buffer = new byte[4096];
                for (int n; (n = input.read(buffer)) != -1;) bytes.write(buffer, 0, n);
                org.json.JSONArray links = new org.json.JSONArray(bytes.toString("UTF-8"));
                for (int i = 0; i < links.length(); i++) if (url.equals(links.getString(i))) return true;
            } catch (java.io.IOException | org.json.JSONException unavailable) {
                return false;
            }
            return false;
        }
        private boolean phoneDownload(String url) {
            if (url.equals("https://ld0.org/yhwh/ios/ancestral/telepathy/")) return true;
            for (String app : new String[]{"abc-house", "bts-house", "bts-ideas", "go-stroke-yourself"}) {
                if (url.equals("https://ld0.org/" + app + "/")
                        || url.equals("https://ld0.org/yhwh/android/" + app + ".apk")
                        || url.equals("https://ld0.org/yhwh/ios/#" + app)) return true;
            }
            return false;
        }
        @JavascriptInterface public void openBook(String url) {
            if (url == null || (!url.matches("https://www\\.amazon\\.com/dp/(?:B0HNQ23QKT|B0HNTRXTLP|B0HNR3B4MB|B0HVR5ZZS4|B0HVQT2XPZ|0465053734)")
                    && !url.equals("https://history.dog/") && !url.equals("https://history.dog/history-dog.pdf")
                    && !url.matches("https://history\\.dog/order\\?cover=(?:original|charles|mickey|garden|jack|archie)")
                    && !url.equals("https://ld0.org/order?book=samuel")
                    && !phoneDownload(url) && !btsIdeasSource(url))) return;
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
                catch (RuntimeException e) { toast("Could not open the link in a browser."); }
            });
        }
        @JavascriptInterface public void openLuTube() {
            runOnUiThread(() -> startActivityForResult(new Intent(MainActivity.this, LuTubeActivity.class), LUTUBE));
        }
        @JavascriptInterface public void openMaury() {
            runOnUiThread(() -> {
                if (!LocalAssets.HOME.equals(web.getUrl())) return;
                try { startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://titansoftalk.com/maury/"))); }
                catch (RuntimeException e) { toast("No web browser available"); }
            });
        }
        @JavascriptInterface public String wobotState() {
            PackageManager pm = getPackageManager();
            if (!Physical.signedPackage(pm,WOBOT_PACKAGE,WOBOT_CERT)) return "missing";
            try {
                android.content.pm.ActivityInfo info = pm.getActivityInfo(WOBOT_PANEL, 0);
                if (info.enabled && info.exported) return "panel";
            } catch (PackageManager.NameNotFoundException | RuntimeException ignored) {}
            return "legacy";
        }
        @JavascriptInterface public void wobotPanel(String prompt, boolean grug, String panel) {
            if (prompt == null || prompt.length() > 1000 || !("".equals(panel) || "settings".equals(panel))) return;
            runOnUiThread(() -> {
                if (!resumed || web == null || !LocalAssets.HOME.equals(web.getUrl())) return;
                // Recheck on the tap. A draft never goes to a browser or to another
                // handler for this scheme. Wobot asks before using a draft or sharing.
                String state = wobotState();
                if ("missing".equals(state)) {
                    installWobot();
                    return;
                }
                Uri.Builder draft = Uri.parse("wobot://open").buildUpon();
                if (!prompt.isEmpty()) draft.appendQueryParameter("prompt", prompt);
                try {
                    if ("panel".equals(state)) {
                        draft.appendQueryParameter("grug", grug ? "1" : "0");
                        if (!panel.isEmpty()) draft.appendQueryParameter("panel", panel);
                        // Standard launch mode keeps Wobot on Ancestral's back stack.
                        startActivity(new Intent(Intent.ACTION_VIEW, draft.build()).setComponent(WOBOT_PANEL));
                    } else {
                        startActivity(new Intent(Intent.ACTION_VIEW, draft.build()).setPackage(WOBOT_PACKAGE));
                    }
                } catch (android.content.ActivityNotFoundException missing) {
                    installWobot();
                } catch (RuntimeException blocked) { toast("Could not open Wobot. Your draft is still here."); }
            });
        }
        private void installWobot() {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://ld0.org/yhwh/android/mobile/#wobot")));
                toast("Install the signed Wobot app, then return to your draft.");
            } catch (RuntimeException blocked) { toast("Get Wobot at ld0.org/yhwh/android/mobile/"); }
        }
        @JavascriptInterface public void openWobot(String prompt) { wobotPanel(prompt, true, ""); }
        @JavascriptInterface public String wobotVoices(String text) {
            WobotReader current = wobotReader;
            if (current != null) return current.voices();
            // Android binds the TTS service asynchronously. The UI refreshes on wobot-voices.
            runOnUiThread(MainActivity.this::reader);
            return WobotReader.EMPTY;
        }
        @JavascriptInterface public void wobotRead(String id, String text, String voiceID, boolean interruptible) {
            if (id == null || id.isEmpty() || id.length() > 80 || text == null || text.length() > 66000) return;
            runOnUiThread(() -> {
                WobotReader current = reader();
                if (current != null) current.read(id, text, voiceID);
            });
        }
        @JavascriptInterface public void wobotStop(String id) {
            runOnUiThread(() -> { if (wobotReader != null) wobotReader.stop(id); });
        }
        @JavascriptInterface public void openWebsite() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://ld0.org/ancestral/download"))); }
                catch(Exception e) { toast("No web browser available"); }
            });
        }
        @JavascriptInterface public void githubRead(String id,int page,String token) { accounts.read(id,page,token); }
        @JavascriptInterface public void githubSetup() { accounts.setup(); }
        @JavascriptInterface public void dictate(String id) { accounts.dictate(id); }
        @JavascriptInterface public void openGithub(String url) {
            if (url == null || !url.matches("https://github\\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")) return;
            Uri target = Uri.parse(url);
            if (!"https".equals(target.getScheme()) || !"github.com".equals(target.getHost())) return;
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW,target)); }
                catch(Exception e) { toast("No web browser available"); }
            });
        }
        @JavascriptInterface public void importPeople(String token, boolean file) {
            runOnUiThread(() -> contactImport.start(token,file));
        }
        @JavascriptInterface public void inviteContacts(String token, String field, String query, String action) {
            runOnUiThread(() -> {
                if (resumed) inviteContacts.start(token, field, query, action);
            });
        }
        @JavascriptInterface public void pickContact() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_PICK, ContactsContract.CommonDataKinds.Phone.CONTENT_URI);
                try { startActivityForResult(i, CONTACT); }
                catch(Exception e) { pickerBlocked("Enable a contacts app or enter a phone number manually."); }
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
        // Photos, recordings and transcripts export only on request. Stage in small chunks
        // to avoid moving a single multi-megabyte string across WebView.
        @JavascriptInterface public boolean clipPart(String ext, int offset, int size, String raw) {
            synchronized (MainActivity.this) {
                try {
                    if (!("webm".equals(ext) || "mp4".equals(ext) || "png".equals(ext) || "tsv".equals(ext)) || raw == null || raw.length() > 131072 ||
                            offset < 0 || size <= 0 || size > 24 * 1024 * 1024 || isDestroyed()) return false;
                    byte[] bytes = android.util.Base64.decode(raw, android.util.Base64.NO_WRAP);
                    if (bytes.length == 0 || offset > size - bytes.length) return false;
                    if (offset == 0) {
                        clearClip();
                        clipStage = File.createTempFile("story-", ".tmp", getCacheDir());
                    }
                    if (clipStage == null || clipStage.length() != offset) return false;
                    try (OutputStream stream = new FileOutputStream(clipStage, true)) { stream.write(bytes); }
                    if (offset + bytes.length == size) {
                        final File staged = clipStage;
                        clipStage = null;
                        runOnUiThread(() -> {
                            if (pendingBackup != null || !resumed || web == null || !LocalAssets.HOME.equals(web.getUrl())) {
                                staged.delete();
                                if (resumed) toast("Finish the open export first.");
                                return;
                            }
                            pendingBackup = staged;
                            boolean chat = "tsv".equals(ext);
                            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                                .setType(chat ? "text/tab-separated-values" : "png".equals(ext) ? "image/png" : "video/" + ext)
                                .putExtra(Intent.EXTRA_TITLE,(chat ? "What-" : "Ancestral-") + System.currentTimeMillis() + "." + ext);
                            try { startActivityForResult(i, EXPORT); }
                            catch (RuntimeException e) { clearExport(); toast("Could not open the file picker."); }
                        });
                    }
                    return true;
                } catch (Exception e) { clearClip(); return false; }
            }
        }
        @JavascriptInterface public void exportBackup(String json) {
            if (json == null || json.length() > MAX) return;
            runOnUiThread(() -> {
                if (pendingBackup != null) { toast("Finish the open export first."); return; }
                try {
                    byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
                    if (bytes.length > MAX) { toast("Choose fewer pieces for this file."); return; }
                    File cache = getCacheDir();
                    File[] abandoned = cache.listFiles((dir,name) -> name.matches("story--?[0-9]+[.]tmp"));
                    if (abandoned != null) for (File f : abandoned)
                        if (f.lastModified() < System.currentTimeMillis() - 86400000L) f.delete();
                    pendingBackup = File.createTempFile("story-", ".tmp", cache);
                    try (OutputStream stage = new FileOutputStream(pendingBackup)) { stage.write(bytes); }
                } catch (Exception e) {
                    clearExport();
                    toast("Could not prepare that backup. Check available storage.");
                    return;
                }
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, json.startsWith("{\"ancestralGame\":") ? "ancestral-game.json" : json.startsWith("{\n  \"ancestralKeepsakes\":")
                        ? "ancestral-keepsakes.json" : "ancestral-backup.json");
                try { startActivityForResult(i, EXPORT); }
                catch (Exception e) {
                    clearExport();
                    pickerBlocked("Enable Android Files in Settings, then export again.");
                }
            });
        }
        @JavascriptInterface public void importBackup() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try { startActivityForResult(i, IMPORT); }
                catch (Exception unavailable) {
                    try { startActivityForResult(i.setAction(Intent.ACTION_GET_CONTENT), IMPORT); }
                    catch (Exception e) { pickerBlocked("Enable a file picker in Settings, then restore again."); }
                }
            });
        }
    }

    boolean openOtherSms(String phone, String body) {
        try {
            ArrayList<Intent> targets = new ArrayList<>();
            java.util.HashSet<String> seen = new java.util.HashSet<>();
            // Ancestral can itself be the default SMS app. Never route the
            // draft back here. Some external apps only register one scheme.
            seen.add(getPackageName());
            String preferred = Telephony.Sms.getDefaultSmsPackage(this);
            for (String scheme : new String[]{"smsto", "sms"}) {
                Intent text = new Intent(Intent.ACTION_SENDTO, Uri.fromParts(scheme, phone == null ? "" : phone, null));
                text.putExtra("sms_body", body == null ? "" : body);
                for (ResolveInfo app : getPackageManager().queryIntentActivities(text, PackageManager.MATCH_DEFAULT_ONLY)) {
                    String name = app.activityInfo.packageName;
                    if (!app.activityInfo.exported || !seen.add(name)) continue;
                    Intent target = new Intent(text).setClassName(name, app.activityInfo.name);
                    if (name.equals(preferred)) { startActivity(target); return true; }
                    targets.add(target);
                }
            }
            if (targets.isEmpty()) return false;
            Intent first = targets.remove(0);
            if (targets.isEmpty()) startActivity(first);
            else startActivity(Intent.createChooser(first,"Open SMS app")
                    .putExtra(Intent.EXTRA_INITIAL_INTENTS, targets.toArray(new Intent[0])));
            return true;
        } catch (RuntimeException unavailable) { return false; }
    }

    private void watchSms() {
        if (!resumed || observingSms || checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) return;
        try {
            getContentResolver().registerContentObserver(Telephony.Sms.CONTENT_URI, true, smsObserver);
            observingSms = true;
        } catch (RuntimeException ignored) {}
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }

    private void pickerBlocked(String message) {
        if (isFinishing() || isDestroyed()) return;
        new AlertDialog.Builder(this).setTitle("Picker unavailable").setMessage(message)
            .setNegativeButton(android.R.string.cancel, null)
            .setPositiveButton("Apps settings", (dialog, which) -> {
                try { startActivity(new Intent(Settings.ACTION_MANAGE_APPLICATIONS_SETTINGS)); }
                catch (RuntimeException e) { toast("Open Android Settings and choose Apps."); }
            }).show();
    }

    private void openSmsSettings() {
        try {
            startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.fromParts("package", getPackageName(), null)));
        } catch (RuntimeException e) { toast("In Settings, open Apps, Ancestral, Permissions."); }
    }

    private void smsBlocked(boolean read) {
        if (isFinishing() || isDestroyed()) return;
        new AlertDialog.Builder(this)
            .setTitle(read ? "SMS history unavailable" : "Direct SMS sending unavailable")
            .setMessage("Open Permissions in Ancestral settings and allow SMS if available. Android may restrict this for downloaded apps. You can still use your usual SMS app.")
            .setPositiveButton("Open settings", (dialog, which) -> openSmsSettings())
            .setNegativeButton(android.R.string.cancel, null).show();
    }

    private void refreshSms() {
        if (web != null) web.evaluateJavascript("window.smsChanged && window.smsChanged()", null);
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (pendingBackup != null) out.putString("exportName", pendingBackup.getName());
        out.putString("smsIntent", pendingSmsIntent.get());
        out.putBoolean("pendingBedtime",pendingBedtime);
        out.putBoolean("pendingMail",pendingMail);
        out.putString("pendingEmail",pendingEmail);
        out.putString("pendingFoosball",pendingFoosball);
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == LUTUBE) {
            if (result == RESULT_FIRST_USER && web != null && LocalAssets.HOME.equals(web.getUrl()))
                web.evaluateJavascript("window.FarmUpdates?.open()", null);
            return;
        }
        if(tubes!=null&&tubes.result(request,result,data))return;
        if(emailClient!=null&&emailClient.result(request,result,data))return;
        if (mediaChooser != null && mediaChooser.result(request, result, data)) return;
        if (request == InviteContacts.PICK) { inviteContacts.result(result,data); return; }
        if (request == ContactImport.FILE) { contactImport.result(result,data); return; }
        if(gpt!=null&&gpt.activityResult(request,result,data))return;
        if (phone != null && phone.result(request,result,data)) return;
        if(accounts!=null&&accounts.result(request,result,data))return;
        if (request == CarrierSms.ROLE_REQUEST) {
            watchSms();
            refreshSms();
            if (result == RESULT_OK && CarrierSms.held(this) && Build.VERSION.SDK_INT >= 33 &&
                    checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, CarrierSms.NOTICE_REQUEST);
            return;
        }
        if(capabilities!=null&&capabilities.onActivityResult(request,result,data))return;
        if(folders!=null)folders.result(request,result,data);
        if (snippets.result(request,result,data)) return;
        if (result != RESULT_OK || data == null || data.getData() == null) {
            if (request == EXPORT) clearExport();
            if (result == RESULT_OK && request == CONTACT) toast("Enter the phone number manually.");
            return;
        }
        if ((request == CONTACT || request == IMPORT || request == EXPORT)
                && !"content".equals(data.getData().getScheme())) {
            if (request == EXPORT) clearExport();
            toast(request == CONTACT ? "Enter the phone number manually." : "Choose a document in Android Files.");
            return;
        }
        try {
            if (request == CONTACT) {
                try (Cursor c = getContentResolver().query(data.getData(), new String[]{ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME, ContactsContract.CommonDataKinds.Phone.NUMBER, ContactsContract.CommonDataKinds.Phone.PHOTO_THUMBNAIL_URI}, null, null, null)) {
                    if(c!=null && c.moveToFirst() && c.getString(1)!=null && !c.getString(1).trim().isEmpty()) {
                        JSONObject contact=new JSONObject(); contact.put("name",c.getString(0)); contact.put("phone",c.getString(1));
                        // The picker grants access only to the chosen row. A provider
                        // can decline its thumbnail without losing the name or number.
                        if (c.getColumnCount()>2 && c.getString(2)!=null) {
                            Uri thumb=Uri.parse(c.getString(2));
                            if ("content".equals(thumb.getScheme()) && ContactsContract.AUTHORITY.equals(thumb.getAuthority())) {
                                try (InputStream in=getContentResolver().openInputStream(thumb)) {
                                    android.graphics.Bitmap image=android.graphics.BitmapFactory.decodeStream(in);
                                    if (image!=null) {
                                        ByteArrayOutputStream out=new ByteArrayOutputStream();
                                        android.graphics.Bitmap.createScaledBitmap(image,96,96,true)
                                            .compress(android.graphics.Bitmap.CompressFormat.JPEG,90,out);
                                        contact.put("photo","data:image/jpeg;base64,"+android.util.Base64.encodeToString(out.toByteArray(),android.util.Base64.NO_WRAP));
                                    }
                                } catch (Exception ignored) { /* The display fields remain usable. */ }
                            }
                        }
                        web.evaluateJavascript("window.receiveContact("+JSONObject.quote(contact.toString())+")",null);
                    } else toast("Choose a contact with a phone number or enter one manually.");
                }
            } else if (request == EXPORT) {
                if (pendingBackup == null || !pendingBackup.isFile()) {
                    clearExport();
                    toast("That copy expired. Please export again.");
                    return;
                }
                final File file = pendingBackup;
                final Uri destination = data.getData();
                pendingBackup = null;
                new Thread(() -> {
                    try (InputStream source = new FileInputStream(file);
                         OutputStream sink = getContentResolver().openOutputStream(destination, "wt")) {
                        if (sink == null) throw new Exception();
                        byte[] buffer = new byte[32768];
                        int n;
                        while ((n = source.read(buffer)) != -1) sink.write(buffer, 0, n);
                    } catch (Exception e) {
                        runOnUiThread(() -> toast("Could not write this file. Choose another destination."));
                        return;
                    } finally { file.delete(); }
                    runOnUiThread(() -> toast("File saved"));
                },"ancestral-export").start();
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
        } catch (Exception e) {
            if (request == EXPORT) clearExport();
            toast(request == CONTACT ? "Choose a contact again or enter the number manually."
                    : "Could not access that backup. Choose another document in Files.");
        }
    }

    @Override public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request,permissions,results);
        if(mediaChooser!=null&&mediaChooser.permission(request))return;
        if (request == SignInTexts.PERMISSION) { SignInTexts.permissionResult(this); return; }
        if (request == InviteContacts.ALLOW) { inviteContacts.permission(); return; }
        if (request == ContactImport.BOOK) { contactImport.permission(); return; }
        if (request == DevicePermissions.REQUEST || request == READ_SMS || request == SEND_SMS) {
            if (web != null && LocalAssets.HOME.equals(web.getUrl()))
                web.evaluateJavascript("window.FarmSystem?.refresh?.();window.dispatchEvent(new Event('ancestral-permissions'))",null);
            if (request == DevicePermissions.REQUEST) return;
        }
        if(gpt!=null&&gpt.permission(request))return;
        if (request == FoosballJob.PERMISSION) {
            if (foosballAlerts != null) foosballAlerts.permissionResult();
            return;
        }
        if(request==EmailAlerts.PERMISSION){if(emailClient!=null)emailClient.alertPermission();return;}
        if(request==WhatAlerts.PERMISSION){if(mailAlerts!=null)mailAlerts.whatPermission();return;}
        if (request == FamilyMailJob.PERMISSION) {
            if (mailAlerts != null) mailAlerts.permissionResult();
            return;
        }
        if (request == BedtimeReceiver.PERMISSION) {
            bedtimeCommand("sync",null);
            return;
        }
        if(capabilities!=null&&capabilities.onRequestPermissionsResult(request,permissions,results))return;
        if (request != READ_SMS && request != SEND_SMS) return;
        watchSms();
        refreshSms();
        // A permission result must never send a draft. Sending always needs a fresh confirmation.
        boolean read = request == READ_SMS;
        String permission = read ? Manifest.permission.READ_SMS : Manifest.permission.SEND_SMS;
        if (checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED) return;
        if (results.length > 0 && !shouldShowRequestPermissionRationale(permission)) smsBlocked(read);
        else toast("SMS access is off. You can still use your SMS app.");
    }
    private void syncPorchVisibility() {
        if (web == null || isDestroyed() || !LocalAssets.HOME.equals(web.getUrl())) return;
        // Returning from a sign-in link need not fire a WebView visibility
        // event. Recheck the local pending request, never data from an intent.
        web.evaluateJavascript(resumed ? "window.FarmTogether?.foreground?.();if(window.FarmJoin?.waiting?.())window.FarmJoin.resume()"
                : "window.FarmTogether?.background?.()", null);
    }

    @Override protected void onResume() {
        super.onResume();
        resumed=true;
        if(tubes!=null)tubes.resume();
        WhatListener.visible=true;
        if(WhatListener.requested(this))WhatListener.start(this);
        openEmailIfReady();
        if(mediaChooser!=null)mediaChooser.resume();
        SignInTexts.resume(this,porch);
        if(gpt!=null)gpt.resume();
        syncPorchVisibility();
        openFoosballIfReady();
        watchSms();
        // Android notification settings can return without a WebView visibility event.
        if (bedtimeReady) bedtimeCommand("sync",null);
        if (web != null && LocalAssets.HOME.equals(web.getUrl()))
            web.evaluateJavascript("window.FarmIcons?.refresh?.();window.FarmUpdates?.resume?.();window.FarmSystem?.refresh?.();window.FarmWhat?.resume?.()", null);
        if(assistant!=null)assistant.onResume(this);
        refreshSms();
    }
    @Override protected void onPause() {
        if(tubes!=null)tubes.pause();
        closeReader();
        resumed=false;
        WhatListener.visible=false;
        if(mediaChooser!=null)mediaChooser.pause();
        closeZooVoice();
        if(gpt!=null)gpt.pause();
        syncPorchVisibility();
        if (observingSms) {
            getContentResolver().unregisterContentObserver(smsObserver);
            observingSms=false;
        }
        handler.removeCallbacks(smsRefresh);
        if(assistant!=null) assistant.onPause(this);
        super.onPause();
    }
    @Override protected void onDestroy() {
        closeReader();
        closeZooVoice();
        if (mediaChooser != null) mediaChooser.close();
        if (inviteContacts != null) inviteContacts.close();
        if(gpt!=null)gpt.destroy();
        clearClip();
        if(mailbox!=null)mailbox.close();
        if(emailClient!=null)emailClient.close();
        if(porch!=null)porch.close();
        if(updates!=null)updates.close();
        if(capabilities!=null)capabilities.close();
        if(assistant!=null) assistant.detach(this);
        if(web!=null){
            web.removeJavascriptInterface("AncestralNative");
            web.removeJavascriptInterface("PorchNative");
            web.removeJavascriptInterface("AncestralMail");
            web.removeJavascriptInterface("AncestralEmail");
            web.removeJavascriptInterface("AncestralFoosball");
            web.removeJavascriptInterface("AncestralUpdates");
            web.removeJavascriptInterface("Plan");
            web.removeJavascriptInterface("TubeFiles");
            if(tubes!=null)tubes.close();
            web.removeJavascriptInterface("FolderStream");
            web.removeJavascriptInterface("DeviceTools");
            if(folders!=null)folders.close();
            web.removeJavascriptInterface("Snippets");
            if(web.getParent() instanceof ViewGroup) ((ViewGroup)web.getParent()).removeView(web);
            web.destroy();
            web=null;
        }
        super.onDestroy();
    }
    @Override public void onBackPressed() {
        // Give an open download sheet priority over the hidden video.
        if (gpt != null && gpt.closeVisibleRecord()) return;
        web.evaluateJavascript("Boolean(typeof window.handleBack==='function' && window.handleBack())", result -> {
            if (!"true".equals(result)) super.onBackPressed();
        });
    }
}
