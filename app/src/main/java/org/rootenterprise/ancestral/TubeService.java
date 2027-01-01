package org.rootenterprise.ancestral;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.MediaExtractor;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

import org.json.JSONObject;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.CancellationException;

/** A single transfer belongs to the app, not to an open player or WebView. */
public final class TubeService extends Service {
    private static final String CHANNEL = "tubes-downloads";
    private static final String CANCEL = "org.rootenterprise.ancestral.TUBES_CANCEL";
    private static final int ID = 1952;
    private static final Object WORKSPACE = new Object();
    private static int sequence;
    private static Transfer active;
    private static Map<String, Object> status = snapshot(null, "", -1, false, false, false);
    private final Handler main = new Handler(Looper.getMainLooper());
    private NotificationManager manager;
    private Transfer running;

    private static final class Transfer {
        final int id = ++sequence;
        final TubeEngine engine;
        final TubeFilm film;
        final String source, format, name, folder;
        boolean complete;
        String failure = "Couldn’t start YTDL. Check your free space and try again.";

        Transfer(Context context, String source, String format, String name, String folder) {
            engine = new TubeEngine(context);
            film = TubeFilm.find(source);
            this.source = source;
            this.format = format;
            this.name = name;
            this.folder = folder;
        }
    }

    private static Map<String, Object> snapshot(Transfer t, String message, int percent,
            boolean busy, boolean done, boolean error) {
        Map<String, Object> result = new HashMap<>();
        result.put("busy", busy);
        result.put("source", t == null ? "" : t.source);
        result.put("name", t == null ? "" : t.name);
        result.put("percent", percent);
        result.put("message", message);
        result.put("done", done);
        result.put("error", error);
        return result;
    }

    static synchronized JSONObject state() { return new JSONObject(status); }

    static synchronized void start(Context context, String source, String format, String name, String folder) {
        if (active != null) throw new IllegalStateException("Finish or cancel the current download first.");
        TubeFilm film = TubeFilm.find(source);
        if (film == null && !TubeMovies.validSource(source))
            throw new IllegalArgumentException("Choose a recording.");
        if (!"mp3".equals(format) && !"mp4".equals(format))
            throw new IllegalArgumentException("Choose MP3 or MP4.");
        if (name == null || !name.endsWith("." + format) || name.startsWith(".") ||
                name.getBytes(StandardCharsets.UTF_8).length > 220 ||
                name.matches("(?s).*[\\p{Cntrl}/\\\\:*?\"<>|\\u202A-\\u202E\\u2066-\\u2069].*"))
            throw new IllegalArgumentException("Choose a different file name.");
        if (folder == null) throw new IllegalArgumentException("Choose a folder.");
        if (film != null) {
            if (!"mp4".equals(format) || !film.filename.equals(name) || !"movies".equals(folder))
                throw new IllegalArgumentException("Save the animated video in Movies/Ancestral.");
            if (Build.VERSION.SDK_INT < 29)
                throw new IllegalStateException("Video downloads need Android 10 or later.");
        } else {
            if (TubeFilm.named(name) != null)
                throw new IllegalArgumentException("This name is reserved for an animated video.");
            String reason = TubeEngine.unavailable(context);
            if (!reason.isEmpty()) throw new IllegalStateException(reason);
        }
        active = new Transfer(context, source, format, name, folder);
        status = snapshot(active, "Preparing download…", -1, true, false, false);
        try {
            Intent request = new Intent(context, TubeService.class).putExtra("id", active.id);
            if (context.startForegroundService(request) == null) throw new IllegalStateException();
        } catch (RuntimeException denied) {
            String message = "Open Ancestral and retry the download.";
            status = snapshot(active, message, -1, false, false, true);
            active = null;
            throw new IllegalStateException(message, denied);
        }
    }

    static synchronized void cancel(Context context) {
        if (active != null) active.engine.cancel();
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        synchronized (TubeService.class) {
            if (active == null) {
                stopSelf(startId);
                return START_NOT_STICKY;
            }
            if (intent == null || intent.getIntExtra("id", 0) != active.id) return START_NOT_STICKY;
            if (CANCEL.equals(intent.getAction())) {
                active.engine.cancel();
                return START_NOT_STICKY;
            }
            if (running != null) return START_NOT_STICKY;
            running = active;
        }
        Transfer t = running;
        try {
            manager = getSystemService(NotificationManager.class);
            manager.createNotificationChannel(new NotificationChannel(CHANNEL, "Tubes downloads",
                    NotificationManager.IMPORTANCE_LOW));
            startForeground(ID, notification(t, true, "Preparing download…", -1),
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
            new Thread(() -> download(t), "Tubes").start();
        } catch (RuntimeException denied) {
            finish(t, "Couldn’t start the download. Try again with Ancestral open.", null, true);
        }
        return START_NOT_STICKY;
    }

    private Notification notification(Transfer t, boolean busy, String message, int percent) {
        int flags = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent open = PendingIntent.getActivity(this, ID,
                new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), flags);
        Notification.Builder builder = new Notification.Builder(this, CHANNEL)
                .setSmallIcon(android.R.drawable.stat_sys_download).setContentTitle("Tubes")
                .setContentIntent(open).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PRIVATE)
                .setContentText(message).setAutoCancel(!busy).setOngoing(busy);
        if (busy) {
            PendingIntent cancel = PendingIntent.getService(this, t.id,
                    new Intent(this, TubeService.class).setAction(CANCEL).putExtra("id", t.id), flags);
            builder.setProgress(100, Math.max(0, percent), percent < 0)
                .addAction(new Notification.Action.Builder(null, "Cancel", cancel).build());
        }
        return builder.build();
    }

    private void update(Transfer t, String message, int percent) {
        main.post(() -> {
            if (running != t) return;
            synchronized (TubeService.class) { status = snapshot(t, message, percent, true, false, false); }
            try { manager.notify(ID, notification(t, true, message, percent)); }
            catch (RuntimeException ignored) { /* The in-app status remains available. */ }
        });
    }

    private void finish(Transfer t, String message, String saved, boolean error) {
        if (running != t) return;
        running = null;
        stopForeground(STOP_FOREGROUND_REMOVE);
        int percent = saved == null ? -1 : 100;
        try { manager.notify(ID + 1, notification(t, false, message, percent)); }
        catch (RuntimeException ignored) {}
        synchronized (TubeService.class) {
            status = snapshot(t, message, percent, false, saved != null, error);
            if (saved != null) status.put("name", saved);
            active = null;
            stopSelf();
        }
    }

    private void readLine(Transfer t, String line) {
        boolean soundtrack = t.film != null && !t.complete;
        if (line.equals("starting")) {
            t.failure = "Couldn’t download this recording. Check the connection and try again.";
            update(t, soundtrack ? "Finding soundtrack…" : "Finding recording…", -1);
        } else if (line.startsWith("percent=")) {
            try {
                float value = Float.parseFloat(line.substring(8).replace("%", "").trim());
                int pct = Math.max(0, Math.min(100, Math.round(value)));
                update(t, "Downloading " + (soundtrack ? "soundtrack" : t.name) + " · " + pct + "%", pct);
            } catch (NumberFormatException ignored) { /* Size unknown. */ }
        } else if (line.startsWith("processing=")) {
            update(t, soundtrack ? "Preparing soundtrack…" :
                    t.format.equals("mp3") ? "Preparing MP3…" : "Finishing video…", -1);
        } else if (line.equals("complete=" + (soundtrack ? "m4a" : t.format))) {
            t.complete = true;
        } else if (line.startsWith("ERROR:")) {
            String error = line.toLowerCase(Locale.ROOT);
            if (error.contains("space left")) t.failure = "Free up some space and try again.";
            else if (error.contains("private") || error.contains("sign in") || error.contains("drm"))
                t.failure = "This video needs access. Choose a public, unprotected video.";
            else if (error.contains("requested format")) t.failure = "This recording isn’t available in that format.";
        }
    }

    private MediaExtractor soundtrack(Transfer t) throws Exception {
        t.failure = "Couldn’t open the soundtrack. Try again.";
        update(t, "Checking for a saved soundtrack…", -1);
        Uri original = new TubeMovies(this).original(t.film);
        t.engine.check();
        if (original != null) {
            t.engine.prepare();
            try {
                MediaExtractor audio = t.film.open(this, original, null, true);
                t.complete = true;
                return audio;
            } catch (IOException | RuntimeException unusable) {
                // The file may have moved, be a different cut or lack AAC.
            }
        }
        String reason = TubeEngine.unavailable(this);
        if (!reason.isEmpty()) {
            t.failure = reason;
            throw new IOException();
        }
        t.failure = "Couldn’t start the soundtrack download. Try again.";
        t.engine.run(t.film.recording, "m4a", line -> readLine(t, line));
        t.engine.check();
        t.failure = "Couldn’t find a matching soundtrack for this animation.";
        if (!t.complete) throw new IOException();
        return t.film.open(this, null, new File(t.engine.work, "media.m4a"), true);
    }

    private void animate(Transfer t, File output) throws Exception {
        MediaExtractor audio = soundtrack(t);
        try {
            t.failure = "Couldn’t download the animation. Check the connection and try again.";
            update(t, "Downloading animation…", 0);
            File picture = new File(t.engine.work, "picture.mp4");
            t.film.download(t.engine, picture, line -> readLine(t, line));
            t.engine.check();
            t.failure = "Couldn’t combine the animation and soundtrack. Check free space and try again.";
            update(t, "Adding soundtrack…", -1);
            MediaExtractor video = t.film.open(this, null, picture, false);
            try {
                t.film.mux(t.engine, video, audio, output);
            } finally {
                video.release();
            }
        } finally {
            audio.release();
        }
    }

    private void download(Transfer t) {
        synchronized (WORKSPACE) {
            try {
                File media = new File(t.engine.work, "media." + t.format);
                if (t.film == null) t.engine.run(t.source, t.format, line -> readLine(t, line));
                else animate(t, media);
                t.engine.check();
                if (!t.complete || !media.isFile() || media.length() == 0) {
                    t.failure = "The download was incomplete. Try another recording.";
                    throw new IOException();
                }
                update(t, "Saving file…", -1);
                t.failure = "Couldn’t save the file. Check free space or choose another folder.";
                String saved = TubeFolders.save(this, media, t.name, t.folder, t.engine, t.source);
                main.post(() -> finish(t, "Saved " + saved, saved, false));
            } catch (Exception error) {
                try {
                    t.engine.check();
                    main.post(() -> finish(t, t.failure, null, true));
                } catch (CancellationException cancelled) {
                    main.post(() -> finish(t, "Download cancelled.", null, false));
                }
            } finally {
                TubeEngine.remove(t.engine.work);
            }
        }
    }

    @Override public void onTimeout(int startId, int type) {
        if (running != null) {
            running.engine.cancel();
            finish(running, "Download timed out. Try again.", null, true);
        } else stopSelf();
    }

    @Override public void onDestroy() {
        if (running != null) {
            running.engine.cancel();
            finish(running, "Download interrupted. Try again.", null, true);
        }
        super.onDestroy();
    }
}
