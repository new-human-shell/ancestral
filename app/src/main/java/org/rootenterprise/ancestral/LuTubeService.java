package org.rootenterprise.ancestral;

import android.app.*;
import android.content.*;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.*;
import android.provider.DocumentsContract;
import android.provider.MediaStore;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.*;
import java.util.*;
import java.util.concurrent.*;

/** FIFO with three independent workers. Pending IDs and per-job folder
 * choices survive process death. Only committed files get a library entry. */
public final class LuTubeService extends Service {
    private static final int NOTICE = 5912;
    private static final String CHANNEL = "lutube-downloads";
    private static Map<String,String> videos;
    // Ephemeral and separate from the writer's private saved: records. Never
    // persist a peer descriptor or publish it back through the provider.
    // Null values mean the ID is already in our local catalog. Publish a new
    // snapshot on each change so thumbnail and playback workers can read it.
    private static volatile Map<String,JSONObject> peerReady = Collections.emptyMap();
    private static final Map<String,JSONObject> transientState = new HashMap<>();
    static Runnable observer; // main-thread only, detached with the activity
    static Runnable namesObserver;
    static int legacyNames = -1;
    static void namesChanged() {
        new Handler(Looper.getMainLooper()).post(() -> {
            if (namesObserver != null) namesObserver.run();
        });
    }
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService workers = Executors.newFixedThreadPool(3);
    private final Map<String,LuTubeEngine> jobs = new LinkedHashMap<>();
    private PowerManager.WakeLock wake;
    private boolean foreground;
    private final Set<String> shown = new HashSet<>();
    private static final String GROUP = "lutube-queue";
    private long lastNotice;

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("lutube-v1", MODE_PRIVATE);
    }

    static String asset(Context c, String file) throws IOException {
        try (InputStream src = c.getAssets().open("lutube/" + file);
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int n;
            while ((n = src.read(buffer)) != -1) out.write(buffer, 0, n);
            return out.toString("UTF-8");
        }
    }

    static synchronized Map<String,String> catalog(Context c) {
        if (videos == null) {
            Map<String,String> items = new LinkedHashMap<>();
            try {
                JSONArray rows = new JSONArray(asset(c, "catalog.json"));
                for (int i = 0; i < rows.length(); i++) {
                    JSONObject row = rows.getJSONObject(i);
                    String id = row.getString("id");
                    if (!id.matches("[A-Za-z0-9_-]{11}")) throw new IOException("Unrecognized video");
                    items.put(id, row.getString("title"));
                }
                videos = Collections.unmodifiableMap(items);
            } catch (Exception error) { return Collections.emptyMap(); }
        }
        Map<String,String> approved = new LinkedHashMap<>(videos);
        JSONArray extra = additions(c);
        for (int i=0;i<extra.length();i++) {
            JSONObject row=extra.optJSONObject(i);
            if (row != null && row.optString("id").matches("[A-Za-z0-9_-]{11}"))
                approved.putIfAbsent(row.optString("id"),row.optString("title"));
        }
        return approved;
    }

    static JSONArray additions(Context c) {
        try { return new JSONArray(prefs(c).getString("approved", "[]")); }
        catch (Exception ignored) { return new JSONArray(); }
    }

    static void approve(Context c, JSONArray rows, boolean individual) {
        JSONArray extra = additions(c);
        Map<String,String> known = catalog(c);
        for (int i=0;i<rows.length();i++) {
            JSONObject row=rows.optJSONObject(i);
            if (row == null || known.containsKey(row.optString("id")) || extra.length() >= 2000) continue;
            try {
                JSONObject copy=new JSONObject(row.toString());
                copy.put("individual", individual);
                extra.put(copy);
                known.put(copy.getString("id"), copy.getString("title"));
            } catch (Exception ignored) {}
        }
        prefs(c).edit().putString("approved",extra.toString()).apply();
        changed();
    }

    private static JSONObject item(String state, int percent, String error) {
        return item(state, percent, error, false);
    }

    private static JSONObject item(String state, int percent, String error, boolean shared) {
        Map<String,Object> row = new HashMap<>();
        if (shared) row.put("shared", true);
        row.put("status", state);
        row.put("progress", percent);
        if (error != null) row.put("error", error);
        return new JSONObject(row);
    }

    private static List<String> pending(SharedPreferences p) {
        String order = p.getString("pending", "");
        return order.isEmpty() ? new ArrayList<>() : new ArrayList<>(Arrays.asList(order.split(",")));
    }

    static Uri own(Context c, String id) {
        String uri = prefs(c).getString("saved:" + id, "");
        if (!uri.startsWith("content://")) return null;
        Uri local = Uri.parse(uri);
        return LuTubeProvider.isLibrary(local) ? null : local;
    }

    static boolean playable(Context c, String id) {
        return peerReady.containsKey(id) || catalog(c).containsKey(id);
    }

    static Uri saved(Context c, String id) {
        Uri local = catalog(c).containsKey(id) ? own(c, id) : null;
        return local != null || !peerReady.containsKey(id) ? local : LuTubeProvider.remote(c, id);
    }

    static void replacePeer(Map<String,JSONObject> saved) {
        peerReady = saved;
        changed();
    }

    static void forgetPeer(String id) {
        Map<String,JSONObject> saved = new LinkedHashMap<>(peerReady);
        saved.remove(id);
        replacePeer(saved);
    }

    static JSONObject snapshot(Context c) {
        Map<String,JSONObject> rows = new HashMap<>(transientState);
        SharedPreferences p = prefs(c);
        for (String id : pending(p)) if (!rows.containsKey(id)) rows.put(id, item("queued", 0, null));
        Map<String,String> local = catalog(c);
        JSONArray extra = additions(c);
        for (Map.Entry<String,JSONObject> entry : peerReady.entrySet()) {
            String id = entry.getKey();
            if (!local.containsKey(id) && entry.getValue() != null) extra.put(entry.getValue());
            rows.put(id, item("ready", 100, null, true));
        }
        for (String id : local.keySet()) {
            if (own(c, id) != null) rows.put(id, item("ready", 100, null));
        }
        Map<String,Object> result = new HashMap<>();
        result.put("folder", p.getString("folderName", "Movies/LuTube"));
        result.put("embedded", !"org.ld0.lutube".equals(c.getPackageName()));
        result.put("legacyNames", legacyNames);
        result.put("items", new JSONObject(rows));
        result.put("queue", new JSONArray(pending(p)));
        result.put("additions", extra);
        result.put("uiPreferences", p.getString("uiPreferences", ""));
        result.put("searchAvailable", Build.VERSION.SDK_INT >= 29 && Arrays.asList(Build.SUPPORTED_ABIS).contains("arm64-v8a"));
        return new JSONObject(result);
    }

    static void fail(String id, String message) {
        transientState.put(id, item("failed", 0, message));
        changed();
    }

    static void changed() { if (observer != null) observer.run(); }

    static void resume(Context c) {
        if (!pending(prefs(c)).isEmpty()) start(c);
    }

    static void enqueue(Context c, String id) { enqueue(c,id,null); }

    static void enqueue(Context c, String id, Uri local) {
        if (!catalog(c).containsKey(id) || saved(c, id) != null) { changed(); return; }
        if (Build.VERSION.SDK_INT < 29 || !Arrays.asList(Build.SUPPORTED_ABIS).contains("arm64-v8a")) {
            fail(id, "Saving videos needs a 64-bit ARM device running Android 10 or later.");
            return;
        }
        SharedPreferences p = prefs(c);
        List<String> order = pending(p);
        if (order.contains(id)) { changed(); return; }
        order.add(id);
        p.edit().putString("pending", android.text.TextUtils.join(",", order))
            .putString("local:" + id, local == null ? null : local.toString())
            .putString("dest:" + id, p.getString("folder", "")).apply();
        transientState.put(id, item("queued", 0, null));
        changed();
        start(c);
    }

    private static void start(Context c) {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                c.startForegroundService(new Intent(c, LuTubeService.class));
                return;
            }
        } catch (RuntimeException denied) { /* Re-enable retry for waiting items. */ }
        SharedPreferences p = prefs(c);
        List<String> order = pending(p);
        for (String id : new ArrayList<>(order)) {
            JSONObject row = transientState.get(id);
            if (row != null && "downloading".equals(row.optString("status"))) continue;
            order.remove(id);
            fail(id, "Open LuTube and try again.");
        }
        p.edit().putString("pending", android.text.TextUtils.join(",", order)).apply();
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (foreground) {
            schedule();
            return START_NOT_STICKY;
        }
        NotificationManager manager = getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel(CHANNEL, "LuTube", NotificationManager.IMPORTANCE_LOW));
        Notification notice = summary();
        try {
            startForeground(NOTICE, notice);
            foreground = true;
        } catch (RuntimeException denied) {
            for (String id : pending(prefs(this))) fail(id, "Keep LuTube open and try again.");
            prefs(this).edit().remove("pending").apply();
            stopSelf();
            return START_NOT_STICKY;
        }
        if (wake == null) {
            wake = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "LuTube:Save");
            wake.acquire(6L * 60 * 60 * 1000);
        }
        schedule();
        return START_NOT_STICKY;
    }

    private PendingIntent openQueue() {
        return PendingIntent.getActivity(this, NOTICE,
            new Intent(this, LuTubeActivity.class).putExtra("queue", true).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private Notification.Builder notice() {
        return new Notification.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.stat_sys_download).setOnlyAlertOnce(true)
            .setContentIntent(openQueue()).setOngoing(true).setGroup(GROUP)
            .setGroupAlertBehavior(Notification.GROUP_ALERT_SUMMARY);
    }

    private String detail(JSONObject row) {
        if (row == null || !"downloading".equals(row.optString("status"))) return "0% · Waiting";
        int pct = row.optInt("progress");
        long eta = row.optLong("eta", -1);
        String phase = row.optString("phase","Starting");
        if (eta < 0) return pct + "% · " + phase + " · Estimating…";
        String duration = eta < 60 ? eta + "s" : (eta / 60) + "m " + (eta % 60) + "s";
        return pct + "% · " + duration + " left" + ("Downloading".equals(phase) ? "" : " (" + phase + ")");
    }

    private Notification summary() {
        List<String> ids = pending(prefs(this));
        Map<String,String> titles = catalog(this);
        Notification.InboxStyle lines = new Notification.InboxStyle();
        int total = 0;
        for (String id : ids) {
            JSONObject row = transientState.get(id);
            total += row == null ? 0 : row.optInt("progress");
            lines.addLine(titles.get(id) + " — " + detail(row));
        }
        String label = jobs.size() + " saving · " + Math.max(0,ids.size()-jobs.size()) + " waiting";
        return notice().setGroupSummary(true).setContentTitle("LuTube downloads")
            .setContentText(label).setStyle(lines.setSummaryText(label))
            .setProgress(100, ids.isEmpty()?0:total/ids.size(), false).build();
    }

    private void notices(boolean force) {
        if (!foreground) return;
        long now = SystemClock.elapsedRealtime();
        if (!force && now-lastNotice < 800) return;
        lastNotice=now;
        NotificationManager manager = getSystemService(NotificationManager.class);
        List<String> pending = pending(prefs(this));
        for (String id : new HashSet<>(shown)) {
            if (!pending.contains(id)) { manager.cancel(id, NOTICE+1); shown.remove(id); }
        }
        // Android limits the number of groups visible; the in-app list always shows every item.
        for (String id : pending) {
            JSONObject row=transientState.get(id);
            int pct=row==null?0:row.optInt("progress");
            boolean active=row!=null && "downloading".equals(row.optString("status"));
            manager.notify(id, NOTICE+1, notice().setContentTitle(catalog(this).get(id))
                .setContentText(detail(row)).setProgress(100,pct,active && pct==0).build());
            shown.add(id);
        }
        if (!pending.isEmpty()) manager.notify(NOTICE, summary());
    }

    private void schedule() {
        SharedPreferences p = prefs(this);
        for (String id : pending(p)) {
            if (jobs.size() >= 3) break;
            if (jobs.containsKey(id) || !catalog(this).containsKey(id)) continue;
            LuTubeEngine engine = new LuTubeEngine(this, id);
            String destination = p.getString("dest:" + id, "");
            jobs.put(id, engine);
            transientState.put(id, item("downloading", 0, null));
            workers.execute(() -> download(id, engine, destination));
        }
        changed();
        notices(true);
        if (jobs.isEmpty()) {
            foreground = false;
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
        }
    }

    private void update(String id, LuTubeEngine engine, int pct, long eta, String phase) {
        main.post(() -> {
            if (jobs.get(id) != engine) return;
            JSONObject row = item("downloading", pct, null);
            try { row.put("eta", eta); row.put("phase", phase); } catch (Exception ignored) {}
            transientState.put(id, row);
            changed();
            notices(false);
        });
    }

    private void download(String id, LuTubeEngine engine, String folder) {
        // The initial scan may still be running, or another app may have
        // finished while this item was waiting in the queue.
        if (LuTubeProvider.available(this, id)) {
            finishJob(id, engine, null, true);
            return;
        }
        Uri saved = null;
        boolean shared = false;
        try {
            String source = prefs(this).getString("local:" + id, null);
            File media;
            if (source == null) {
                media = engine.download((pct, eta, phase) -> update(id, engine, pct, eta, phase));
            } else {
                // Import is a parent's explicit choice of an existing copy.
                // Copy it now so a cloud file or temporary grant is never called offline.
                engine.problem = "Choose your local MP4 again in Grown-ups.";
                LuTubeEngine.remove(engine.work);
                if (!engine.work.mkdir()) throw new IOException("Cannot prepare storage");
                media = new File(engine.work, "media.mp4");
                try (InputStream input = getContentResolver().openInputStream(Uri.parse(source));
                     OutputStream out = new FileOutputStream(media)) {
                    if (input == null) throw new IOException("Missing file");
                    engine.copy(input, out, Long.MAX_VALUE);
                }
            }
            engine.problem = "This video could not be opened. Try another one.";
            MediaMetadataRetriever check = new MediaMetadataRetriever();
            try {
                check.setDataSource(media.getAbsolutePath());
                if (!"yes".equals(check.extractMetadata(MediaMetadataRetriever.METADATA_KEY_HAS_VIDEO))
                    || !"yes".equals(check.extractMetadata(MediaMetadataRetriever.METADATA_KEY_HAS_AUDIO))
                    || Long.parseLong(check.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)) <= 0)
                    throw new IOException("Unplayable video");
            } finally { check.release(); }
            update(id, engine, 99, -1, "Finishing");
            engine.problem = "Check available space and your save folder, then try again.";
            shared = LuTubeProvider.available(this, id);
            if (!shared) saved = publish(id, media, engine, folder);
        } catch (Exception error) {
            if (String.valueOf(error.getMessage()).contains("ENOSPC"))
                engine.problem = "Free up space, then try again.";
        } finally {
            LuTubeEngine.remove(engine.work);
        }
        finishJob(id, engine, saved, shared);
    }

    private void finishJob(String id, LuTubeEngine engine, Uri uri, boolean shared) {
        main.post(() -> {
            if (jobs.remove(id) != engine) return;
            SharedPreferences p = prefs(this);
            List<String> order = pending(p);
            order.remove(id);
            SharedPreferences.Editor edit = p.edit().putString("pending", android.text.TextUtils.join(",", order))
                .remove("dest:" + id).remove("local:" + id);
            if (shared) {
                Map<String,JSONObject> updated = new LinkedHashMap<>(peerReady);
                updated.put(id, null);
                peerReady = updated;
                transientState.remove(id);
            } else if (uri != null) {
                edit.putString("saved:" + id, uri.toString());
                transientState.remove(id);
            } else transientState.put(id, item("failed", 0, engine.problem));
            edit.apply();
            if (uri != null) LuTubeProvider.notifyPeer(this);
            schedule();
        });
    }

    private Uri publish(String id, File media, LuTubeEngine engine, String folder) throws Exception {
        ContentResolver r = getContentResolver();
        String name = LuTubeNames.fileName(catalog(this).get(id));
        ContentValues values = new ContentValues();
        Uri uri;
        if (folder.isEmpty()) {
            values.put(MediaStore.Video.Media.DISPLAY_NAME, name);
            values.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4");
            values.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/LuTube/");
            values.put(MediaStore.Video.Media.IS_PENDING, 1);
            uri = r.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
        } else {
            uri = LuTubeNames.create(r, Uri.parse(folder), name);
        }
        if (uri == null) throw new IOException("Could not create file");
        boolean committed = false;
        try {
            try (InputStream in = new FileInputStream(media); OutputStream out = r.openOutputStream(uri)) {
                if (out == null) throw new IOException("Cannot write to folder");
                engine.copy(in, out, media.length());
            }
            engine.check();
            if (folder.isEmpty()) {
                values.clear();
                values.put(MediaStore.Video.Media.IS_PENDING, 0);
                if (r.update(uri, values, null, null) != 1) throw new IOException("Unable to publish");
            }
            try (ParcelFileDescriptor verified = r.openFileDescriptor(uri, "r")) {
                if (verified == null || (verified.getStatSize() >= 0 && verified.getStatSize() != media.length()))
                    throw new IOException("Incomplete copy");
            }
            committed = true;
            return uri;
        } finally {
            if (!committed) {
                if (folder.isEmpty()) r.delete(uri, null, null);
                else DocumentsContract.deleteDocument(r, uri);
            }
        }
    }

    @Override public void onTimeout(int startId, int type) {
        // Leave a retry button when the OS limits this data-sync session.
        SharedPreferences p = prefs(this);
        for (String id : pending(p))
            transientState.put(id, item("failed", 0, "Download interrupted. Tap to retry."));
        p.edit().remove("pending").apply();
        changed();
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    @Override public void onDestroy() {
        NotificationManager manager = getSystemService(NotificationManager.class);
        for (String id : shown) manager.cancel(id, NOTICE+1);
        for (LuTubeEngine job : jobs.values()) job.cancel();
        jobs.clear();
        // Re-open resumes interrupted work from the durable queue.
        for (String id : pending(prefs(this)))
            transientState.put(id, item("queued", 0, null));
        changed();
        workers.shutdownNow();
        if (wake != null && wake.isHeld()) wake.release();
        super.onDestroy();
    }
}
