package org.rootenterprise.ancestral;

import java.nio.charset.StandardCharsets;

/** Headers needed to preserve an M-Notification.ind for a full MMS client. */
final class MmsNotice {
    String location, transaction, sender;
    long size, expires;
    int version = 0x12;
    private final byte[] bytes;
    private int at;

    private MmsNotice(byte[] bytes) { this.bytes = bytes; }

    static MmsNotice parse(byte[] bytes, long now) {
        if (bytes == null || bytes.length < 3 || bytes.length > 65536) return null;
        MmsNotice n = new MmsNotice(bytes);
        if (n.next() != 0x8c || n.next() != 0x82) return null;
        while (n.at < bytes.length) {
            int field = n.next();
            switch (field) {
                case 0x83: n.location = n.text(); break;
                case 0x98: n.transaction = n.text(); break;
                case 0x8d: n.version = n.next() & 0x7f; break;
                case 0x8e: n.size = n.number(); break;
                case 0x89: {
                    int end = n.endOfValue();
                    if (n.at < end && n.next() == 0x80) {
                        if (n.peek() <= 31) { n.endOfValue(); n.number(); }
                        String address = n.text();
                        int suffix = address.indexOf("/TYPE=");
                        n.sender = suffix > 0 ? address.substring(0,suffix) : address;
                    }
                    if (n.at > end) throw new IllegalArgumentException();
                    n.at = end; break;
                }
                case 0x88: {
                    int end = n.endOfValue();
                    int mode = n.next();
                    long seconds = n.number();
                    n.expires = mode == 0x81 ? now + seconds : seconds;
                    if (n.at > end) throw new IllegalArgumentException();
                    n.at = end; break;
                }
                default:
                    if (field < 128) { n.at--; n.text(); } // Named extension header.
                    int first = n.peek();
                    if (first <= 31) n.at = n.endOfValue();
                    else if (first >= 128) n.next();
                    else n.text();
            }
        }
        return n.location == null || n.location.isEmpty() ? null : n;
    }
    private int peek() {
        if (at >= bytes.length) throw new IllegalArgumentException();
        return bytes[at] & 0xff;
    }
    private int next() { int value = peek(); at++; return value; }
    private int endOfValue() {
        int size = next();
        if (size == 31) {
            size = 0;
            int octet;
            do {
                octet = next();
                if (size > 65535 / 128) throw new IllegalArgumentException();
                size = size * 128 + (octet & 127);
            } while ((octet & 128) != 0);
        } else if (size > 31) throw new IllegalArgumentException();
        if (size > bytes.length - at) throw new IllegalArgumentException();
        return at + size;
    }
    private long number() {
        int head = next();
        if (head >= 128) return head & 127;
        if (head < 1 || head > 8) throw new IllegalArgumentException();
        long value = 0;
        for (int i=0; i<head; i++) {
            if (value > Long.MAX_VALUE / 256) throw new IllegalArgumentException();
            value = value * 256 + next();
        }
        return value;
    }
    private String text() {
        if (peek() == 127) next();
        int start = at;
        while (next() != 0) {}
        return new String(bytes, start, at-start-1, StandardCharsets.ISO_8859_1);
    }
}
