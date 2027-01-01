package org.rootenterprise.ancestral;

import java.io.BufferedInputStream;
import java.io.FileInputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** One WebView request owns a freshly opened file descriptor. Seek rather than
 * reading up to the requested position, and stop at the inclusive range end. */
final class TubeRange extends FilterInputStream {
    private static final Pattern BYTES = Pattern.compile("bytes=([0-9]*)-([0-9]*)", Pattern.CASE_INSENSITIVE);
    final long start, end, length;
    private final long webViewSkip;
    private long remaining;

    TubeRange(FileInputStream data, long size, String range) throws IOException {
        super(data);
        long first = 0, last = size - 1;
        boolean suffix = false;
        if (range != null) {
            Matcher m = BYTES.matcher(range.trim());
            if (!m.matches()) throw new IllegalArgumentException();
            suffix = m.group(1).isEmpty();
            if (suffix) first = Math.max(0, size - Long.parseLong(m.group(2)));
            else {
                first = Long.parseLong(m.group(1));
                if (!m.group(2).isEmpty()) last = Math.min(last, Long.parseLong(m.group(2)));
            }
        }
        if (first > last) throw new IllegalArgumentException();
        start = first;
        end = last;
        webViewSkip = suffix ? 0 : first;
        remaining = length = last - first + 1;
        data.getChannel().position(first);
    }

    // Chromium's InputStreamReader validates Range against available() and
    // skips the absolute start even on a 206. The descriptor already points
    // there. Account for that prefix without reading it or seeking twice.
    // A suffix is relative to the returned length, so needs no prefix.
    InputStream forWebView() {
        return new BufferedInputStream(this, 128 * 1024) {
            private long prefix = webViewSkip;

            @Override public synchronized int available() throws IOException {
                if (prefix == 0) return super.available();
                long size = prefix + length;
                // WebView treats zero as unknown when the offset cannot fit.
                return size > Integer.MAX_VALUE ? 0 : (int)size;
            }

            @Override public synchronized long skip(long count) throws IOException {
                if (count <= 0) return 0;
                if (prefix == 0) return super.skip(count);
                long skipped = Math.min(count, prefix);
                prefix -= skipped;
                return skipped;
            }

            // A reader that consumes the 206 directly must get the same data.
            @Override public synchronized int read() throws IOException {
                prefix = 0;
                return super.read();
            }

            @Override public synchronized int read(byte[] bytes, int offset, int count) throws IOException {
                if (count > 0) prefix = 0;
                return super.read(bytes, offset, count);
            }
        };
    }

    @Override public int read() throws IOException {
        if (remaining == 0) return -1;
        int value = in.read();
        if (value != -1) remaining--;
        return value;
    }

    @Override public int read(byte[] data, int offset, int count) throws IOException {
        if (count == 0) return 0;
        if (remaining == 0) return -1;
        int n = in.read(data, offset, (int)Math.min(remaining, count));
        if (n > 0) remaining -= n;
        return n;
    }

    @Override public long skip(long count) throws IOException {
        if (count <= 0) return 0;
        long skipped = in.skip(Math.min(remaining, count));
        remaining -= skipped;
        return skipped;
    }

    @Override public int available() throws IOException {
        return (int)Math.min(remaining, in.available());
    }
}
