package org.rootenterprise.ancestral;

import android.content.Context;
import android.media.AudioFormat;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.system.Os;
import android.system.StructStat;
import android.util.LruCache;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.Arrays;

/** Offline, per-video attenuation. No audio capture, effects on other apps or file writes. */
final class LuTubeLoudness {
    private static final long SECOND = 1_000_000L;
    private static final LruCache<String, Float> gains = new LruCache<>(128);
    private LuTubeLoudness() {}

    // Use the louder sustained parts, ignoring pauses and isolated peaks. This is an
    // RMS estimate, not a calibrated sound-pressure or integrated LUFS measurement.
    static final class Meter {
        private static final double GATE = Math.pow(10, -55.0 / 20);
        private static final double TARGET = Math.pow(10, -24.0 / 20);
        private final double[] levels = new double[64];
        private int blocks, count, blockSize, remaining;
        private double energy;

        void window(int rate, int channels, long lengthUs) {
            if (rate < 1000 || rate > 384000 || channels < 1 || channels > 32)
                throw new IllegalArgumentException("Unsupported audio layout");
            blockSize = rate / 10 * channels;
            remaining = (int)(rate * lengthUs / SECOND) * channels;
            count = 0;
            energy = 0;
        }

        void accept(ByteBuffer bytes, boolean floats) {
            bytes.order(ByteOrder.nativeOrder());
            while (remaining > 0 && bytes.remaining() >= (floats ? 4 : 2)) {
                double sample = floats ? bytes.getFloat() : bytes.getShort() / 32768.0;
                energy += sample * sample;
                remaining--;
                if (++count == blockSize) finishBlock();
            }
        }

        boolean full() { return remaining <= 0; }

        void finishBlock() {
            if (count > 0 && (count >= blockSize / 2 || blocks == 0)) {
                double rms = Math.sqrt(energy / count);
                if (rms >= GATE && blocks < levels.length) levels[blocks++] = rms;
            }
            count = 0;
            energy = 0;
        }

        float multiplier() {
            if (blocks == 0) return 1f;
            Arrays.sort(levels, 0, blocks);
            double reference = levels[(int)Math.ceil(blocks * 0.9) - 1];
            return (float)Math.min(1.0, TARGET / reference);
        }
    }

    static float measure(Context context, Uri uri) {
        long deadline = SystemClock.elapsedRealtime() + 2200;
        try (ParcelFileDescriptor file = context.getContentResolver().openFileDescriptor(uri, "r")) {
            if (file == null) return 1f;
            StructStat stat = Os.fstat(file.getFileDescriptor());
            String key = uri + "|" + stat.st_dev + ":" + stat.st_ino + ":" + stat.st_size + ":" + stat.st_mtime;
            Float known = gains.get(key);
            if (known != null && stat.st_size > 0 && stat.st_mtime > 0) return known;
            MediaExtractor source = new MediaExtractor();
            try {
                source.setDataSource(file.getFileDescriptor());
                for (int i = 0; i < source.getTrackCount(); i++) {
                    MediaFormat track = source.getTrackFormat(i);
                    String mime = track.getString(MediaFormat.KEY_MIME);
                    if (mime == null || !mime.startsWith("audio/")) continue;
                    source.selectTrack(i);
                    long duration = track.containsKey(MediaFormat.KEY_DURATION)
                            ? track.getLong(MediaFormat.KEY_DURATION) : SECOND;
                    if (duration <= 0) return 1f;
                    Meter meter = new Meter();
                    int windows = duration <= 5 * SECOND ? 1 : 5;
                    long length = windows == 1 ? duration : SECOND;
                    MediaCodec decoder = MediaCodec.createDecoderByType(mime);
                    try {
                        decoder.configure(track, null, null, 0);
                        decoder.start();
                        for (int j = 0; j < windows; j++) {
                            if (j != 0) {
                                source.seekTo((duration - length) / 4 * j, MediaExtractor.SEEK_TO_CLOSEST_SYNC);
                                decoder.flush();
                            }
                            decode(source, decoder, meter, length, deadline);
                        }
                    } finally {
                        decoder.release();
                    }
                    float result = meter.multiplier();
                    if (stat.st_size > 0 && stat.st_mtime > 0) gains.put(key, result);
                    return result;
                }
            } finally {
                source.release();
            }
        } catch (Exception unavailable) {
            // Optional metering failures must not mark an otherwise playable copy missing.
        }
        return 1f;
    }

    private static void decode(MediaExtractor source, MediaCodec decoder, Meter meter,
                               long length, long deadline) throws IOException {
        MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
        boolean ended = false, started = false, floats = false;
        // Some MP4s carry a negative timestamp for the AAC encoder's priming packet.
        // Only a missing track index is end of input.
        while (source.getSampleTrackIndex() >= 0 && source.getSampleTime() < 0) {
            if (Thread.currentThread().isInterrupted() || SystemClock.elapsedRealtime() >= deadline)
                throw new IOException("Metering cancelled or timed out");
            if (!source.advance()) return;
        }
        if (source.getSampleTrackIndex() < 0) return;
        long start = source.getSampleTime();
        while (!Thread.currentThread().isInterrupted() && SystemClock.elapsedRealtime() < deadline) {
            if (!ended) {
                int index = decoder.dequeueInputBuffer(2000);
                if (index >= 0) {
                    ByteBuffer input = decoder.getInputBuffer(index);
                    if (input == null) throw new IOException("Missing audio input");
                    long pts = source.getSampleTime();
                    int size = source.getSampleTrackIndex() < 0 || pts - start >= length
                            ? -1 : source.readSampleData(input, 0);
                    if (size < 0) {
                        decoder.queueInputBuffer(index, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                        ended = true;
                    } else {
                        decoder.queueInputBuffer(index, 0, size, pts, 0);
                        source.advance();
                    }
                }
            }
            int index = decoder.dequeueOutputBuffer(info, 2000);
            if (index < 0) continue;
            try {
                if (info.size > 0 && (info.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0) {
                    if (!started) {
                        MediaFormat format = decoder.getOutputFormat(index);
                        int encoding = format.containsKey("pcm-encoding")
                                ? format.getInteger("pcm-encoding") : AudioFormat.ENCODING_PCM_16BIT;
                        floats = encoding == AudioFormat.ENCODING_PCM_FLOAT;
                        if (!floats && encoding != AudioFormat.ENCODING_PCM_16BIT)
                            throw new IOException("Unsupported PCM");
                        meter.window(format.getInteger(MediaFormat.KEY_SAMPLE_RATE),
                                format.getInteger(MediaFormat.KEY_CHANNEL_COUNT), length);
                        started = true;
                    }
                    ByteBuffer pcm = decoder.getOutputBuffer(index);
                    if (pcm == null) throw new IOException("Missing audio output");
                    meter.accept(pcm, floats);
                }
            } finally {
                decoder.releaseOutputBuffer(index, false);
            }
            if ((started && meter.full()) || (info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
                meter.finishBlock();
                return;
            }
        }
        throw new IOException("Metering cancelled or timed out");
    }
}
