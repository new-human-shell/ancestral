package org.rootenterprise.ancestral;

import android.content.Context;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.net.Uri;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.ByteBuffer;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.regex.Pattern;
import javax.net.ssl.HttpsURLConnection;

/** Only the two listed, silent picture tracks are downloaded. The soundtrack
 * stays on the phone and is copied into a separate MP4 without re-encoding. */
enum TubeFilm {
    CHANDELIER("pixel-chandelier", "2vjPBrBU-TM", "sia-chandelier.mp4",
            "chandelier-reanimated.mp4", 231314000L, 11878770,
            "6b143e6cbc93402caffb17f222136d61f61f85a4867f2d8fcda9e9b00c3f9ee9"),
    CHURCH("pixel-church", "PVjiKRfKpPI", "hozier-take-me-to-church.mp4",
            "take-me-to-church-reanimated.mp4", 256423000L, 12437004,
            "98f21162fba658cdc4713afd7f38a6697d806edb329d394455c31d0b23774abb");

    private static final String BASE = "https://ld0.org/ancestral/tubes/v1/";
    private static final Pattern DUPLICATE = Pattern.compile("\\s*\\([0-9]+\\)(?=\\.[^.]+$)");
    final String source, recording, originalName, filename;
    final int bytes;
    private final long durationUs;
    private final String sha256;

    TubeFilm(String source, String recording, String originalName, String filename,
             long durationUs, int bytes, String sha256) {
        this.source = source;
        this.recording = recording;
        this.originalName = originalName;
        this.filename = filename;
        this.durationUs = durationUs;
        this.bytes = bytes;
        this.sha256 = sha256;
    }

    static TubeFilm find(String source) {
        for (TubeFilm film : values()) if (film.source.equals(source)) return film;
        return null;
    }

    // Accept Files' duplicate suffix, but never infer a film from just the song title.
    static TubeFilm named(String name) {
        String normalized = DUPLICATE.matcher(name.toLowerCase(Locale.ROOT)).replaceFirst("");
        if ("chandelier-reanimated.webm".equals(normalized)) return CHANDELIER;
        for (TubeFilm film : values()) if (film.filename.equals(normalized)) return film;
        return null;
    }

    boolean original(String name) {
        return originalName.equals(DUPLICATE.matcher(name.toLowerCase(Locale.ROOT)).replaceFirst("")
                .replace(" - ", "-").replace(' ', '-'));
    }

    void download(TubeEngine engine, File file, TubeEngine.Listener progress) throws Exception {
        HttpsURLConnection c = (HttpsURLConnection)new URL(BASE + filename).openConnection();
        engine.connection = c;
        try {
            engine.check();
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setConnectTimeout(10000);
            c.setReadTimeout(16000);
            c.setRequestProperty("Accept-Encoding", "identity");
            if (c.getResponseCode() != 200 || c.getContentLengthLong() > bytes) throw new IOException();
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            try (InputStream input = c.getInputStream(); FileOutputStream out = new FileOutputStream(file)) {
                byte[] buffer = new byte[65536];
                int total = 0, reported = -1;
                for (int n; (n = input.read(buffer)) != -1;) {
                    engine.check();
                    total += n;
                    if (total > bytes) throw new IOException();
                    digest.update(buffer, 0, n);
                    out.write(buffer, 0, n);
                    int percent = (int)(100L * total / bytes);
                    if (percent >= reported + 2) {
                        progress.update("percent=" + percent);
                        reported = percent;
                    }
                }
                if (total != bytes) throw new IOException();
            }
            int i = 0;
            for (byte b : digest.digest()) {
                if (Character.forDigit((b & 255) >>> 4, 16) != sha256.charAt(i++) ||
                        Character.forDigit(b & 15, 16) != sha256.charAt(i++)) throw new IOException();
            }
        } finally {
            engine.connection = null;
            c.disconnect();
        }
    }

    // The returned extractor is positioned at the first sample of a single
    // matching track. Reject mismatched cuts and empty or protected tracks.
    MediaExtractor open(Context context, Uri uri, File file, boolean audio) throws IOException {
        MediaExtractor data = new MediaExtractor();
        boolean selected = false;
        try {
            if (uri != null) data.setDataSource(context, uri, null);
            else data.setDataSource(file.getAbsolutePath());
            String mime = audio ? MediaFormat.MIMETYPE_AUDIO_AAC : MediaFormat.MIMETYPE_VIDEO_AVC;
            for (int i = 0; i < data.getTrackCount(); i++) {
                MediaFormat format = data.getTrackFormat(i);
                if (!mime.equals(format.getString(MediaFormat.KEY_MIME)) ||
                        !format.containsKey(MediaFormat.KEY_DURATION) ||
                        Math.abs(format.getLong(MediaFormat.KEY_DURATION) - durationUs) > 500000L) continue;
                data.selectTrack(i);
                if (data.getSampleTrackIndex() != i || (data.getSampleFlags() & MediaExtractor.SAMPLE_FLAG_ENCRYPTED) != 0)
                    throw new IOException();
                selected = true;
                return data;
            }
            throw new IOException();
        } finally {
            if (!selected) data.release();
        }
    }

    void mux(TubeEngine engine, MediaExtractor video, MediaExtractor audio, File output) throws IOException {
        MediaMuxer writer = new MediaMuxer(output.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
        try {
            int picture = writer.addTrack(video.getTrackFormat(video.getSampleTrackIndex()));
            int sound = writer.addTrack(audio.getTrackFormat(audio.getSampleTrackIndex()));
            writer.start();
            MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
            ByteBuffer buffer = ByteBuffer.allocateDirect(256 * 1024);
            long lastPicture = -1, lastSound = -1;
            // Interleave in presentation order. The pinned picture tracks have
            // no B frames. Skip any negative-time AAC priming packet.
            while (audio.getSampleTrackIndex() >= 0 || video.getSampleTrackIndex() >= 0) {
                engine.check();
                boolean music = video.getSampleTrackIndex() < 0 ||
                        (audio.getSampleTrackIndex() >= 0 && audio.getSampleTime() <= video.getSampleTime());
                MediaExtractor track = music ? audio : video;
                long time = track.getSampleTime();
                if (time >= 0) {
                    long size = track.getSampleSize();
                    if (size <= 0 || size > 8 * 1024 * 1024 ||
                            (track.getSampleFlags() & MediaExtractor.SAMPLE_FLAG_ENCRYPTED) != 0) throw new IOException();
                    if (buffer.capacity() < size) buffer = ByteBuffer.allocateDirect((int)size);
                    buffer.clear();
                    if (track.readSampleData(buffer, 0) != size) throw new IOException();
                    int flags = (track.getSampleFlags() & MediaExtractor.SAMPLE_FLAG_SYNC) != 0
                            ? MediaCodec.BUFFER_FLAG_KEY_FRAME : 0;
                    info.set(0, (int)size, time, flags);
                    writer.writeSampleData(music ? sound : picture, buffer, info);
                    if (music) lastSound = time;
                    else lastPicture = time;
                }
                track.advance();
            }
            if (lastPicture < durationUs - 500000L || lastSound < durationUs - 500000L) throw new IOException();
            writer.stop();
        } finally {
            writer.release();
        }
    }
}
