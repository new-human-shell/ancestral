package org.rootenterprise.ancestral;

import java.io.FileInputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** One WebView request owns a freshly opened file descriptor. Seek rather than
 * reading up to the requested position, and stop at the inclusive range end. */
final class TubeRange extends FilterInputStream {
    private static final Pattern BYTES = Pattern.compile("bytes=([0-9]*)-([0-9]*)", Pattern.CASE_INSENSITIVE);
    final long start, end, length;
    private long remaining;

    TubeRange(FileInputStream data, long size, String range) throws IOException {
        super(data);
        long first = 0, last = size - 1;
        if (range != null) {
            Matcher m = BYTES.matcher(range.trim());
            if (!m.matches()) throw new IllegalArgumentException();
            if (m.group(1).isEmpty()) first = Math.max(0, size - Long.parseLong(m.group(2)));
            else {
                first = Long.parseLong(m.group(1));
                if (!m.group(2).isEmpty()) last = Math.min(last, Long.parseLong(m.group(2)));
            }
        }
        if (first > last) throw new IllegalArgumentException();
        start = first;
        end = last;
        remaining = length = last - first + 1;
        data.getChannel().position(first);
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
