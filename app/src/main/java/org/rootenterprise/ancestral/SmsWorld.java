package org.rootenterprise.ancestral;

/** One Android thread, scanned in date and row-ID order, oldest first.
 * Carrier SMS has no In-Reply-To header. An incoming run belongs to the last
 * successful sender app. Drafts and failed submissions cannot start that run.
 * The caller derives "ours" from the provider's creator, never the message text.
 */
final class SmsWorld {
    long latest, latestNew, latestJoined;
    private boolean replying;

    void add(long id, int type, boolean ours) {
        boolean incoming = type == 1;
        if (type == 2) replying = ours;
        latest = id;
        // The default SMS app also writes received rows. Its creator on an
        // incoming row says nothing about who sent the preceding message.
        if (incoming ? replying : ours) latestNew = id;
        if (incoming || ours) latestJoined = id;
    }

    boolean visible(String world) {
        return "old".equals(world) || ("new".equals(world) && latest == latestNew)
                || ("joined".equals(world) && latest == latestJoined);
    }
}
