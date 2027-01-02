package org.rootenterprise.ancestral;

import android.app.Activity;
import android.content.*;
import android.database.ContentObserver;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.provider.DocumentsContract;
import android.speech.tts.TextToSpeech;
import android.view.*;
import android.webkit.*;
import android.widget.*;

import org.json.JSONObject;

import java.io.*;
import java.util.Collections;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** The launcher and the phone in Ancestral open this same activity.
 * The bridge exists only in the network-disabled, packaged shelf WebView. */
public final class LuTubeActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/lutube/index.html";
    private static final int FOLDER = 92, IMPORT = 93;
    private String importID;
    private FrameLayout root;
    private WebView shelf, stream;
    private VideoView video;
    private FrameLayout cinema;
    private TextToSpeech speech;
    private String utterance;
    private boolean voiceReady;
    private int resumeAt;
    private final Runnable refresh = this::sendState;
    private final Runnable refreshNames = () -> names(false);
    private boolean cleaning;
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
            LuTubeService.replacePeer(c, Collections.emptySet());
            observePeer();
            reconcile();
            names(false);
        }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(39,32,82));
        root.setFitsSystemWindows(true);
        setContentView(root);
        shelf = view();
        root.addView(shelf);
        shelf.getSettings().setDomStorageEnabled(true);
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
                if (HOME.equals(url)) sendState();
            }
        });
        shelf.addJavascriptInterface(new Bridge(), "LuTubeNative");
        shelf.loadUrl(HOME);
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

    private void handle(JSONObject payload) {
        if (isFinishing() || isDestroyed() || shelf == null || !HOME.equals(shelf.getUrl())) return;
        String action = payload.optString("action");
        String id = payload.optString("id");
        switch (action) {
            case "state": sendState(); return;
            case "cleanNames": names(true); return;
            case "close": finish(); return;
            case "speak": speak(payload.optString("text")); return;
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
        if (!LuTubeService.catalog(this).containsKey(id)) return;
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

    private void sendState() {
        if (shelf != null && !isDestroyed())
            shelf.evaluateJavascript("window.luState&&window.luState(" + LuTubeService.snapshot(this) + ")", null);
    }

    private void message(String text) {
        if (shelf != null && HOME.equals(shelf.getUrl()))
            shelf.evaluateJavascript("window.luError&&window.luError(" + JSONObject.quote(text) + ")", null);
        else Toast.makeText(this, text, Toast.LENGTH_SHORT).show();
    }

    @Override protected void onActivityResult(int request, int result, Intent intent) {
        super.onActivityResult(request, result, intent);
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
        utterance = text;
        if (speech == null) {
            speech = new TextToSpeech(this, status -> root.post(() -> {
                if (speech == null || status != TextToSpeech.SUCCESS || isDestroyed()) return;
                speech.setLanguage(Locale.US);
                voiceReady = true;
                if (utterance != null) speak(utterance);
            }));
        } else if (voiceReady) {
            speech.speak(text, TextToSpeech.QUEUE_FLUSH, null, "LuTube");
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
        movie.setOnPreparedListener(player -> {
            if (video == movie) {
                if (resumeAt > 0) movie.seekTo(resumeAt);
                movie.start();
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
            Set<String> ids = LuTubeProvider.scan(this);
            runOnUiThread(() -> {
                if (visible && generation == token && !isDestroyed()) LuTubeService.replacePeer(this, ids);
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
        try { page = LuTubeService.asset(this, "player.html").replace("__VIDEO_ID__", id); }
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
        LuTubeService.replacePeer(this, Collections.emptySet());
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
        validation.shutdownNow();
        end(false);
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
