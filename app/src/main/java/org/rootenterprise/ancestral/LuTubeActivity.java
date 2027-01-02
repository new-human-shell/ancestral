package org.rootenterprise.ancestral;

import android.app.Activity;
import android.content.*;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.database.ContentObserver;
import android.database.Cursor;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;
import android.speech.tts.TextToSpeech;
import android.view.*;
import android.webkit.*;
import android.widget.*;

import org.json.JSONObject;
import org.json.JSONArray;

import java.io.*;
import java.util.Collections;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** The launcher and the phone in Ancestral open this same activity.
 * The bridge exists only in the network-disabled, packaged shelf WebView. */
public final class LuTubeActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/lutube/index.html";
    private static final int FOLDER = 92, IMPORT = 93, PICK_VOICES = 94;
    private static final String JSON = "application/json";
    private ValueCallback<Uri[]> voicePicker;
    private PackageInfo installed;
    private String importID;
    private FrameLayout root;
    private WebView shelf, stream;
    private VideoView video;
    private FrameLayout cinema;
    private TextToSpeech speech;
    private String utterance;
    private LuTubeFamilyVoice speaker;
    private boolean voiceReady;
    private int resumeAt;
    private final ExecutorService audioWorker = Executors.newSingleThreadExecutor();
    private java.util.concurrent.Future<?> measuring;
    private Runnable audioDeadline;
    private final Runnable refresh = this::sendState;
    private final Runnable refreshNames = () -> names(false);
    private boolean cleaning;
    private final ExecutorService searchWorker = Executors.newSingleThreadExecutor();
    private final java.util.Set<String> thumbnailIDs = java.util.concurrent.ConcurrentHashMap.newKeySet();
    private JSONArray searchRows = new JSONArray();
    private final java.util.Set<String> foundChannels = new java.util.HashSet<>();
    private String reviewedChannel = "";
    private int searchSerial;
    private LuTubeEngine searchEngine;
    private final ExecutorService validation = Executors.newSingleThreadExecutor();
    private boolean visible, observing, watchingPackages;
    private int generation;
    private final ContentObserver peerChanges = new ContentObserver(new Handler(Looper.getMainLooper())) {
        @Override public void onChange(boolean selfChange) { reconcile(); }
    };
    private final BroadcastReceiver packages = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent event) {
            if (!visible || event.getData() == null
                    || !LuTubeProvider.peer(c).equals(event.getData().getSchemeSpecificPart())) return;
            LuTubeService.replacePeer(Collections.emptyMap());
            observePeer();
            reconcile();
            names(false);
        }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        try { installed = getPackageManager().getPackageInfo(getPackageName(), 0); }
        catch (PackageManager.NameNotFoundException ignored) {}
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(39,32,82));
        root.setFitsSystemWindows(true);
        setContentView(root);
        shelf = view();
        root.addView(shelf);
        shelf.getSettings().setDomStorageEnabled(true);
        // Only the packaged shelf can pick a file. The online player keeps its default client.
        shelf.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result,
                                                       FileChooserParams params) {
                if (view != shelf || !localShelf() || voicePicker != null || params.isCaptureEnabled()
                        || params.getMode() != FileChooserParams.MODE_OPEN) return false;
                String[] types = params.getAcceptTypes();
                if (types == null || types.length == 0) return false;
                for (String type : types) {
                    if (!(JSON.equals(type) || ".json".equals(type) || "application/json,.json".equals(type)))
                        return false;
                }
                voicePicker = result;
                view.evaluateJavascript("!!document.querySelector('input[type=file][data-family-pack]')", allowed -> {
                    if (voicePicker != result) return;
                    if (!localShelf() || !"true".equals(allowed)) { finishVoicePicker(null); return; }
                    try {
                        startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                                .addCategory(Intent.CATEGORY_OPENABLE).setType(JSON)
                                .putExtra(Intent.EXTRA_LOCAL_ONLY, true).putExtra(Intent.EXTRA_ALLOW_MULTIPLE, false)
                                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), PICK_VOICES);
                    } catch (ActivityNotFoundException | SecurityException missing) {
                        finishVoicePicker(null);
                        message("File picker unavailable.");
                    }
                });
                return true;
            }
        });
        // Requests for the local HTTPS origin go through the interceptor,
        // including in airplane mode. Deny every request outside the bundle.
        shelf.setBackgroundColor(Color.rgb(39,32,82));
        shelf.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) { return true; }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if ("GET".equals(request.getMethod()) && !request.isForMainFrame() &&
                    url.matches("https://appassets[.]androidplatform[.]net/lutube/thumb-[A-Za-z0-9_-]{11}[.]jpg")) {
                    String id=url.substring(url.length()-15,url.length()-4);
                    if (thumbnailIDs.contains(id) || LuTubeService.playable(LuTubeActivity.this, id)) {
                        try { return new WebResourceResponse("image/jpeg", null, thumbnail(id)); }
                        catch (Exception ignored) {}
                    }
                }
                if ("GET".equals(request.getMethod()) && (request.isForMainFrame() ? HOME.equals(url)
                        : url.matches("https://appassets[.]androidplatform[.]net/lutube/[A-Za-z0-9_-]+[.](js|css|woff|png|webp|svg|json)"))) {
                    String file = url.substring(url.lastIndexOf('/') + 1);
                    String type;
                    switch (file.substring(file.lastIndexOf('.') + 1)) {
                        case "js": type = "application/javascript"; break;
                        case "css": type = "text/css"; break;
                        case "woff": type = "font/woff"; break;
                        case "png": type = "image/png"; break;
                        case "webp": type = "image/webp"; break;
                        case "svg": type = "image/svg+xml"; break;
                        case "json": type = "application/json"; break;
                        default: type = "text/html";
                    }
                    try {
                        return new WebResourceResponse(type, type.startsWith("image/") || type.startsWith("font/")
                            ? null : "UTF-8", getAssets().open("lutube/" + file));
                    } catch (IOException ignored) {}
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                    null, new ByteArrayInputStream(new byte[0]));
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (HOME.equals(url)) { sendState(); openQueue(); }
            }
        });
        // The offline shelf also plays a friend prompt automatically after a video.
        shelf.getSettings().setMediaPlaybackRequiresUserGesture(false);
        shelf.addJavascriptInterface(new Bridge(), "LuTubeNative");
        shelf.loadUrl(HOME);
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        openQueue();
    }

    private void openQueue() {
        if (getIntent().getBooleanExtra("queue", false) && shelf != null && HOME.equals(shelf.getUrl())) {
            getIntent().removeExtra("queue");
            shelf.evaluateJavascript("window.luOpenQueue&&window.luOpenQueue()", null);
        }
    }

    // Only search results and parent-added videos use this route. The catalog uses local sheets.
    private static final java.util.concurrent.Semaphore thumbnailSlots = new java.util.concurrent.Semaphore(3, true);

    private InputStream thumbnail(String id) throws Exception {
        File dir = new File(getCacheDir(), "lutube-thumbnails");
        dir.mkdirs();
        File file = new File(dir, id + "-v2.jpg");
        if (file.isFile()) return new FileInputStream(file);
        File legacy = new File(dir, id + ".jpg");
        boolean cached = legacy.isFile();
        if (cached) {
            android.net.ConnectivityManager network = getSystemService(android.net.ConnectivityManager.class);
            if (network == null || network.getActiveNetwork() == null) return new FileInputStream(legacy);
        }
        if (!thumbnailSlots.tryAcquire(cached ? 2 : 5, java.util.concurrent.TimeUnit.SECONDS)) {
            if (file.isFile()) return new FileInputStream(file);
            if (cached) return new FileInputStream(legacy);
            throw new IOException("Busy fetching thumbnails");
        }
        try {
            if (file.isFile()) return new FileInputStream(file);
            byte[] bytes = fetchThumbnail(id, "maxresdefault");
            if (bytes == null) {
                // A missing HD image is common on older videos. Remember the fallback once.
                if (cached) return new FileInputStream(legacy.renameTo(file) ? file : legacy);
                bytes = fetchThumbnail(id, "mqdefault");
                if (bytes == null) throw new IOException("No thumbnail");
            }
            File tmp = File.createTempFile("thumb-", ".tmp", dir);
            try {
                try (OutputStream stream = new FileOutputStream(tmp)) { stream.write(bytes); }
                if (tmp.renameTo(file) && cached) legacy.delete();
            } finally { tmp.delete(); }
            return new ByteArrayInputStream(bytes);
        } catch (IOException unavailable) {
            if (file.isFile()) return new FileInputStream(file);
            if (cached) return new FileInputStream(legacy);
            throw unavailable;
        } finally { thumbnailSlots.release(); }
    }

    private byte[] fetchThumbnail(String id, String size) throws IOException {
        javax.net.ssl.HttpsURLConnection conn = (javax.net.ssl.HttpsURLConnection)
            new java.net.URL("https://i.ytimg.com/vi/" + id + "/" + size + ".jpg").openConnection();
        conn.setInstanceFollowRedirects(false);
        conn.setConnectTimeout(3000); conn.setReadTimeout(3000);
        long deadline = SystemClock.elapsedRealtime() + 6000;
        try {
            int status = conn.getResponseCode();
            if (status == 404) return null;
            if (status != 200) throw new IOException("No thumbnail");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            try (InputStream in=conn.getInputStream()) {
                byte[] buffer=new byte[8192]; int n;
                while ((n=in.read(buffer))!=-1) {
                    if (SystemClock.elapsedRealtime() > deadline) throw new IOException("Thumbnail timed out");
                    if (out.size()+n>512*1024) return null;
                    out.write(buffer,0,n);
                }
            }
            byte[] bytes=out.toByteArray();
            if (bytes.length < 4 || (bytes[0]&255)!=255 || (bytes[1]&255)!=216) return null;
            if ((bytes[bytes.length-2]&255)!=255 || (bytes[bytes.length-1]&255)!=217)
                throw new EOFException("Truncated thumbnail");
            android.graphics.BitmapFactory.Options bounds = new android.graphics.BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.length, bounds);
            if (bounds.outWidth < 320 || bounds.outHeight < 180 || bounds.outWidth > 1920 || bounds.outHeight > 1080)
                return null;
            return bytes;
        } finally { conn.disconnect(); }
    }

    private void search(String text, boolean channel) {
        text=text.trim();
        if (text.isEmpty() || text.length()>160 || (channel && !foundChannels.contains(text))) return;
        if (android.os.Build.VERSION.SDK_INT<29 || !java.util.Arrays.asList(android.os.Build.SUPPORTED_ABIS).contains("arm64-v8a")) {
            message("Search needs a 64-bit ARM Android device."); return;
        }
        final String query=text;
        final int serial=++searchSerial;
        if (searchEngine!=null) searchEngine.cancel();
        searchRows=new JSONArray(); reviewedChannel="";
        if (!channel) foundChannels.clear();
        LuTubeEngine engine=new LuTubeEngine(this,"search-"+java.util.UUID.randomUUID());
        searchEngine=engine;
        searchWorker.execute(()->{
            JSONArray rows; String error="";
            try { rows=engine.search(query,channel); }
            catch(Exception e) { rows=new JSONArray(); error="Search unavailable. Check the connection and try again."; }
            final JSONArray result=rows; final String problem=error;
            runOnUiThread(()->{
                if (serial!=searchSerial || isDestroyed() || shelf==null) return;
                searchRows=result;
                reviewedChannel=channel?query:"";
                for(int i=0;i<result.length();i++) {
                    JSONObject row=result.optJSONObject(i);
                    thumbnailIDs.add(row.optString("id"));
                    if (!channel && row.has("channelId")) foundChannels.add(row.optString("channelId"));
                }
                shelf.evaluateJavascript("window.luSearchResults&&window.luSearchResults(JSON.parse("+
                    JSONObject.quote(result.toString())+"),"+channel+","+JSONObject.quote(problem)+")",null);
            });
        });
    }

    private void approve(String id, boolean channel, boolean download) {
        JSONArray rows=new JSONArray();
        if (channel) {
            if (!id.equals(reviewedChannel) || id.isEmpty()) return;
            rows=searchRows;
        } else {
            for(int i=0;i<searchRows.length();i++) {
                JSONObject row=searchRows.optJSONObject(i);
                if (id.equals(row.optString("id"))) { rows.put(row); break; }
            }
        }
        LuTubeService.approve(this, rows, !channel);
        if (download) for (int i=0;i<rows.length();i++) LuTubeService.enqueue(this,rows.optJSONObject(i).optString("id"));
        sendState();
    }

    private WebView view() {
        WebView web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.getSettings().setSupportMultipleWindows(true);
        web.setWebChromeClient(new WebChromeClient());
        web.setOnLongClickListener(v -> true);
        return web;
    }

    private final class Bridge {
        @JavascriptInterface public void postMessage(String data) {
            if (data == null || data.length() > 2048) return;
            try {
                JSONObject payload = new JSONObject(data);
                runOnUiThread(() -> handle(payload));
            } catch (Exception ignored) {}
        }
    }

    private void updateApp() {
        if (!visible || !hasWindowFocus() || cinema != null) return;
        if (!"org.ld0.lutube".equals(getPackageName())) {
            if (getCallingActivity() != null) {
                setResult(RESULT_FIRST_USER);
                finish();
            } else {
                Toast.makeText(this, "Open Ancestral to update this copy.", Toast.LENGTH_LONG).show();
            }
            return;
        }
        // The packaged catalog can request a check, never supply a URL or a build.
        if (installed != null) {
            long code = Build.VERSION.SDK_INT >= 28 ? installed.getLongVersionCode() : installed.versionCode;
            Uri url = Uri.parse("https://ld0.org/yhwh/android/mobile/update/lutube/" + code);
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, url).addCategory(Intent.CATEGORY_BROWSABLE));
                return;
            } catch (ActivityNotFoundException | SecurityException ignored) {}
        }
        Toast.makeText(this, "Couldn’t check for updates. Make sure a browser is enabled.", Toast.LENGTH_LONG).show();
    }

    private void handle(JSONObject payload) {
        if (isFinishing() || isDestroyed() || shelf == null || !HOME.equals(shelf.getUrl())) return;
        String action = payload.optString("action");
        String id = payload.optString("id");
        switch (action) {
            case "state": sendState(); return;
            case "update": updateApp(); return;
            case "maxVolume":
                if (setMaxVolume(this, payload.optString("text")) && speech != null) speech.stop();
                sendState();
                return;
            case "cleanNames": names(true); return;
            case "search": search(payload.optString("text"),false); return;
            case "channel": search(payload.optString("text"),true); return;
            case "approve": approve(id,false,"save".equals(payload.optString("text"))); return;
            case "approveChannel": approve(payload.optString("text"),true,false); return;
            case "approveChannelSave": approve(payload.optString("text"),true,true); return;
            case "preferences":
                String preference=payload.optString("text");
                if (preference.length()<300) LuTubeService.prefs(this).edit().putString("uiPreferences",preference).apply();
                return;
            case "close": finish(); return;
            case "stopSpeech":
                utterance = null;
                if (speech != null) speech.stop();
                return;
            case "speak":
                String person = payload.optString("speaker");
                speaker = person.isEmpty() ? null : LuTubeFamilyVoice.forTag("abc"
                        + Character.toUpperCase(person.charAt(0)) + person.substring(1));
                speak(payload.optString("text"));
                return;
            case "folder":
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION |
                            Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION), FOLDER);
                } catch (ActivityNotFoundException unavailable) { message("Folder picker unavailable."); }
                return;
            case "reset":
                LuTubeService.prefs(this).edit().remove("folder").remove("folderName").apply();
                sendState();
                return;
        }
        if (!LuTubeService.playable(this, id)) return;
        if ("import".equals(action)) {
            if (importID != null || LuTubeService.saved(this,id) != null) return;
            importID = id;
            try {
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("video/mp4")
                    .addCategory(Intent.CATEGORY_OPENABLE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), IMPORT);
            } catch (ActivityNotFoundException unavailable) {
                importID = null;
                message("File picker unavailable.");
            }
            return;
        }
        if ("download".equals(action)) LuTubeService.enqueue(this, id);
        else if (cinema == null && ("play".equals(action) || "stream".equals(action))) {
            Uri local = LuTubeService.saved(this, id);
            if (local != null && LuTubeProvider.isLibrary(local)) {
                // Recheck the installed provider and its current signing identity
                // before opening a handle retained by the visible shelf.
                validation.execute(() -> {
                    boolean readable = LuTubeProvider.available(this, id);
                    runOnUiThread(() -> {
                        if (!visible || cinema != null || isDestroyed()) return;
                        Uri own = LuTubeService.own(this, id);
                        if (own != null) play(id, own);
                        else if (readable) play(id, local);
                        else {
                            LuTubeService.forgetPeer(id);
                            message("This copy isn’t available anymore. Try saving it here.");
                        }
                    });
                });
            } else if (local != null) play(id, local);
            else if ("stream".equals(action)) watch(id);
            else { message("Save this video before going offline."); sendState(); }
        }
    }

    private static int clampVolume(int percent) { return Math.max(0, Math.min(100, percent)); }

    static int maxVolume(Context c) {
        return clampVolume(LuTubeService.prefs(c).getInt("maxVolume", 100));
    }

    // Signal a decrease so an in-progress utterance at the old gain stops.
    static boolean setMaxVolume(Context c, String text) {
        final int percent;
        try { percent = clampVolume(Integer.parseInt(text)); }
        catch (NumberFormatException invalid) { return false; }
        int previous = maxVolume(c);
        if (percent != previous) LuTubeService.prefs(c).edit().putInt("maxVolume", percent).apply();
        return percent < previous;
    }

    static float volumeGain(int percent) { return clampVolume(percent) / 100f; }

    static boolean normalizationEnabled(Context c) {
        try {
            String json = LuTubeService.prefs(c).getString("uiPreferences", "{}");
            return Boolean.TRUE.equals(new JSONObject(json).opt("normalizeVolume"));
        } catch (org.json.JSONException invalid) {
            return false;
        }
    }

    static float playbackGain(int percent, float multiplier) {
        float scale = multiplier >= 0 && multiplier <= 1 ? multiplier : 1f;
        return scale * volumeGain(percent);
    }

    private void sendState() {
        if (shelf == null || isDestroyed()) return;
        JSONObject state = LuTubeService.snapshot(this);
        try {
            state.put("maxVolume", maxVolume(this));
            if (installed != null) state.put("appVersion", installed.versionName);
        }
        catch (org.json.JSONException impossible) { throw new AssertionError(impossible); }
        shelf.evaluateJavascript("window.luState&&window.luState(" + state + ")", null);
    }

    private void message(String text) {
        if (shelf != null && HOME.equals(shelf.getUrl()))
            shelf.evaluateJavascript("window.luError&&window.luError(" + JSONObject.quote(text) + ")", null);
        else Toast.makeText(this, text, Toast.LENGTH_SHORT).show();
    }

    private boolean localShelf() {
        return !isDestroyed() && !isFinishing() && cinema == null && shelf != null && HOME.equals(shelf.getUrl());
    }

    private void finishVoicePicker(Uri[] files) {
        ValueCallback<Uri[]> callback = voicePicker;
        voicePicker = null;
        if (callback != null) callback.onReceiveValue(files);
    }

    private Uri[] voicePack(Intent data) {
        try {
            Uri uri = data.getData();
            ClipData clip = data.getClipData();
            if (clip != null) {
                if (clip.getItemCount() != 1) return null;
                Uri only = clip.getItemAt(0).getUri();
                if (uri != null && !uri.equals(only)) return null;
                uri = only;
            }
            if (uri == null || !"content".equals(uri.getScheme()) || uri.getAuthority() == null
                    || checkUriPermission(uri, android.os.Process.myPid(), android.os.Process.myUid(),
                        Intent.FLAG_GRANT_READ_URI_PERMISSION) != PackageManager.PERMISSION_GRANTED
                    || !JSON.equalsIgnoreCase(getContentResolver().getType(uri))) return null;
            try (Cursor row = getContentResolver().query(uri, new String[]{OpenableColumns.SIZE}, null, null, null)) {
                if (row == null || !row.moveToFirst() || row.isNull(0)) return null;
                long bytes = row.getLong(0);
                return bytes > 0 && bytes <= 3 * 1024 * 1024 ? new Uri[]{uri} : null;
            }
        } catch (RuntimeException unavailable) { return null; }
    }

    @Override protected void onActivityResult(int request, int result, Intent intent) {
        super.onActivityResult(request, result, intent);
        if (request == PICK_VOICES) {
            ValueCallback<Uri[]> callback = voicePicker;
            if (callback == null) return;
            if (result != RESULT_OK || intent == null || !localShelf()) {
                finishVoicePicker(null);
                return;
            }
            validation.execute(() -> {
                Uri[] files = voicePack(intent);
                runOnUiThread(() -> {
                    if (voicePicker != callback) return;
                    boolean local = localShelf();
                    finishVoicePicker(local ? files : null);
                    if (local && files == null) message("Choose one local JSON voice pack up to 3 MiB.");
                });
            });
            return;
        }
        if (request == IMPORT) {
            String id = importID;
            importID = null;
            Uri video = intent == null ? null : intent.getData();
            if (result == RESULT_OK && id != null && video != null && "content".equals(video.getScheme()))
                LuTubeService.enqueue(this, id, video);
            return;
        }
        if (request != FOLDER || result != RESULT_OK || intent == null || intent.getData() == null) return;
        try {
            Uri tree = intent.getData();
            if (!"content".equals(tree.getScheme()) || !DocumentsContract.isTreeUri(tree))
                throw new IllegalArgumentException();
            getContentResolver().takePersistableUriPermission(tree,
                Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            LuTubeService.prefs(this).edit().putString("folder", tree.toString())
                .putString("folderName", DocumentsContract.getTreeDocumentId(tree)).apply();
            sendState();
        } catch (RuntimeException denied) { message("Choose a writable folder on this device."); }
    }

    private void speak(String text) {
        if (text == null || text.isEmpty() || text.length() > 350 || cinema != null) return;
        int percent = maxVolume(this);
        if (percent == 0) { utterance = null; return; }
        utterance = text;
        if (speech == null) {
            speech = new TextToSpeech(this, status -> root.post(() -> {
                if (speech == null || status != TextToSpeech.SUCCESS || isDestroyed()) return;
                speech.setLanguage(Locale.US);
                voiceReady = true;
                if (utterance != null) speak(utterance);
            }));
        } else if (voiceReady) {
            boolean selected = false;
            try { selected = speaker != null && speaker.select(speech); }
            catch (RuntimeException ignored) { /* Some TTS engines cannot list voices. */ }
            if (!selected) speech.setLanguage(Locale.US);
            speech.setPitch(speaker == null ? 1f : speaker.pitch);
            speech.setSpeechRate(speaker == null ? 1f : speaker.rate);
            Bundle params = new Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, volumeGain(percent));
            speech.speak(text, TextToSpeech.QUEUE_FLUSH, params, "LuTube");
            utterance = null;
        }
    }

    private void prepare() {
        utterance = null;
        if (speech != null) speech.stop();
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        shelf.setVisibility(View.GONE);
        cinema = new FrameLayout(this);
        cinema.setBackgroundColor(Color.BLACK);
        root.addView(cinema);
    }

    private void play(String id, Uri uri) {
        prepare();
        resumeAt = 0;
        VideoView movie = video = new VideoView(this);
        cinema.addView(movie, new FrameLayout.LayoutParams(-1, -1, Gravity.CENTER));
        MediaController controls = new MediaController(this);
        controls.setAnchorView(movie);
        movie.setMediaController(controls);
        Button back = new Button(this);
        back.setText("‹  Back");
        back.setAllCaps(false);
        back.setOnClickListener(v -> end(true));
        cinema.addView(back, new FrameLayout.LayoutParams(-2, -2, Gravity.TOP | Gravity.START));
        movie.setOnCompletionListener(player -> { if (video == movie) end(true); });
        movie.setOnErrorListener((player, what, extra) -> {
            if (video == movie) {
                missing(id, uri);
                end(false);
                message("Couldn’t play this copy. Try saving it again.");
            }
            return true;
        });
        if (maxVolume(this) == 0 || !normalizationEnabled(this)) {
            openMovie(movie, uri, 1f);
            return;
        }
        // Only attach the source after measurement, so seeking and the built-in
        // controller cannot start a loud intro before we have applied the limit.
        ProgressBar loading = new ProgressBar(this);
        loading.setContentDescription("Checking video volume");
        cinema.addView(loading, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));
        audioDeadline = () -> finishMeasurement(movie, uri, loading, 1f);
        root.postDelayed(audioDeadline, 2200);
        Context app = getApplicationContext();
        measuring = audioWorker.submit(() -> {
            float factor = LuTubeLoudness.measure(app, uri);
            runOnUiThread(() -> finishMeasurement(movie, uri, loading, factor));
        });
    }

    private void cancelMeasurement() {
        if (audioDeadline != null) root.removeCallbacks(audioDeadline);
        if (measuring != null) measuring.cancel(true);
        measuring = null;
        audioDeadline = null;
    }

    private void finishMeasurement(VideoView movie, Uri uri, ProgressBar loading, float factor) {
        if (video != movie || audioDeadline == null || isDestroyed() || isFinishing()) return;
        cancelMeasurement();
        cinema.removeView(loading);
        openMovie(movie, uri, factor);
    }

    private void openMovie(VideoView movie, Uri uri, float factor) {
        movie.setOnPreparedListener(player -> {
            if (video == movie) {
                float gain = playbackGain(maxVolume(this), factor);
                player.setVolume(gain, gain);
                if (resumeAt > 0) movie.seekTo(resumeAt);
                if (visible) movie.start();
            }
        });
        movie.setVideoURI(uri);
    }

    private void missing(String id, Uri uri) {
        if (LuTubeProvider.isLibrary(uri)) {
            LuTubeService.forgetPeer(id);
        } else if (!LuTubeNames.moving(uri) && uri.equals(LuTubeService.own(this, id))) {
            LuTubeService.prefs(this).edit().remove("saved:" + id).apply();
            LuTubeProvider.notifyPeer(this);
            LuTubeService.fail(id, "Can’t open the saved file. Check its folder or save it again.");
        }
    }

    private void observePeer() {
        if (observing) getContentResolver().unregisterContentObserver(peerChanges);
        observing = false;
        try {
            getContentResolver().registerContentObserver(LuTubeProvider.peerVideos(this), true, peerChanges);
            observing = true;
        } catch (RuntimeException absent) { /* Older or missing companion app. */ }
    }

    // New downloads already have clean names. Count only on entry, package
    // changes or remote cleanup, never on progress or other state updates.
    private void names(boolean clean) {
        if (!visible || cleaning || (clean && LuTubeService.legacyNames <= 0)) return;
        cleaning = clean;
        LuTubeService.legacyNames = -1;
        if (clean) sendState();
        validation.execute(() -> {
            Bundle result = LuTubeNames.run(this, clean);
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                if (clean) cleaning = false;
                int failures = result.getInt("failed");
                LuTubeService.legacyNames = clean ? failures : result.getInt("matched");
                if (!visible) return;
                sendState();
                if (clean) {
                    int count = result.getInt("renamed");
                    String summary = "Renamed " + count + (count == 1 ? " video" : " videos")
                        + (result.getBoolean("localOnly") ? " in this app." : ".");
                    if (failures > 0) summary += " Couldn’t rename " + failures + ". Check folder access.";
                    message(summary);
                }
            });
        });
    }

    private void reconcile() {
        if (!visible) return;
        int token = ++generation;
        validation.execute(() -> {
            Map<String,JSONObject> saved = LuTubeProvider.scan(this);
            runOnUiThread(() -> {
                if (visible && generation == token && !isDestroyed()) LuTubeService.replacePeer(saved);
            });
        });
    }

    private void validate() {
        // Probe only files already written by this app, off the UI thread.
        Map<String,?> prefs = LuTubeService.prefs(this).getAll();
        validation.execute(() -> {
            for (Map.Entry<String,?> row : prefs.entrySet()) {
                if (Thread.currentThread().isInterrupted()) return;
                if (!row.getKey().startsWith("saved:")) continue;
                String id = row.getKey().substring(6);
                Uri uri = LuTubeService.own(this, id);
                if (uri == null || !LuTubeService.catalog(this).containsKey(id)) continue;
                try (ParcelFileDescriptor file = getContentResolver().openFileDescriptor(uri, "r")) {
                    if (file == null || file.getStatSize() == 0) throw new FileNotFoundException();
                } catch (IOException | RuntimeException unavailable) {
                    runOnUiThread(() -> { if (!isDestroyed()) missing(id, uri); });
                }
            }
        });
    }

    private void watch(String id) {
        String page;
        try {
            page = LuTubeService.asset(this, "player.html").replace("__VIDEO_ID__", id)
                .replace("__MAX_VOLUME__", Integer.toString(maxVolume(this)));
        }
        catch (IOException absent) { message("The online player isn’t available."); return; }
        prepare();
        WebView player = stream = view();
        cinema.addView(player);
        player.setBackgroundColor(Color.BLACK);
        player.getSettings().setMediaPlaybackRequiresUserGesture(false);
        player.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (request.isForMainFrame()) {
                    if (stream == view && ("lutube://end".equals(u.toString()) || "lutube://error".equals(u.toString()))) {
                        boolean success = "end".equals(u.getHost());
                        view.post(() -> {
                            if (stream != view) return;
                            end(success);
                            if (!success) message("Can’t play online. Try saving this video.");
                        });
                    }
                    return true;
                }
                return !("https".equals(u.getScheme()) && "www.youtube-nocookie.com".equals(u.getEncodedAuthority())
                    && ("/embed/" + id).equals(u.getPath()));
            }
        });
        // Separate origin, no Android bridge or popup handler. The packaged
        // wrapper only exposes the play/seek/back controls for this ID.
        player.loadDataWithBaseURL("https://" + getPackageName().toLowerCase(Locale.ROOT) + "/",
            page, "text/html", "UTF-8", null);
    }

    private void end(boolean completed) {
        if (cinema == null) return;
        cancelMeasurement();
        if (video != null) {
            VideoView old = video;
            video = null;
            old.stopPlayback();
        }
        if (stream != null) {
            cinema.removeView(stream);
            stream.destroy();
            stream = null;
        }
        root.removeView(cinema);
        cinema = null;
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        shelf.setVisibility(View.VISIBLE);
        if (completed) shelf.evaluateJavascript("window.luEnd&&window.luEnd()", null);
    }

    @Override public void onBackPressed() {
        if (cinema != null) end(true);
        else if (shelf != null) shelf.evaluateJavascript(
            "!!(window.luBack&&window.luBack())",
            closed -> { if (!"true".equals(closed)) finish(); });
        else finish();
    }

    @Override protected void onResume() {
        super.onResume();
        visible = true;
        LuTubeService.observer = refresh;
        LuTubeService.namesObserver = refreshNames;
        LuTubeService.legacyNames = -1;
        LuTubeService.replacePeer(Collections.emptyMap());
        IntentFilter filter = new IntentFilter();
        filter.addAction(Intent.ACTION_PACKAGE_ADDED);
        filter.addAction(Intent.ACTION_PACKAGE_REMOVED);
        filter.addAction(Intent.ACTION_PACKAGE_CHANGED);
        filter.addDataScheme("package");
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(packages, filter, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(packages, filter);
        watchingPackages = true;
        observePeer();
        reconcile();
        LuTubeService.resume(this);
        sendState();
        validate();
        names(false);
        if (shelf != null) shelf.onResume();
        if (stream != null) stream.onResume();
    }

    @Override protected void onPause() {
        visible = false;
        generation++;
        if (watchingPackages) unregisterReceiver(packages);
        if (observing) getContentResolver().unregisterContentObserver(peerChanges);
        observing = watchingPackages = false;
        if (LuTubeService.observer == refresh) LuTubeService.observer = null;
        if (LuTubeService.namesObserver == refreshNames) LuTubeService.namesObserver = null;
        if (shelf != null) shelf.onPause();
        if (stream != null) {
            stream.evaluateJavascript("if (window.YT && player && player.pauseVideo) player.pauseVideo()", null);
            stream.onPause();
        }
        if (video != null) {
            resumeAt = video.getCurrentPosition();
            video.pause();
        }
        utterance = null;
        if (speech != null) speech.stop();
        super.onPause();
    }

    @Override protected void onDestroy() {
        finishVoicePicker(null);
        if(searchEngine!=null) searchEngine.cancel();
        searchWorker.shutdownNow();
        validation.shutdownNow();
        end(false);
        audioWorker.shutdownNow();
        if (shelf != null) {
            root.removeView(shelf);
            shelf.removeJavascriptInterface("LuTubeNative");
            shelf.destroy();
            shelf = null;
        }
        if (speech != null) { speech.shutdown(); speech = null; }
        super.onDestroy();
    }
}
