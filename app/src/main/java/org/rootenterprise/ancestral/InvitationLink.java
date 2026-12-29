package org.rootenterprise.ancestral;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** The app only previews recognized invitations. Keep the original text for
 * optional private details that the sender left out of the public URL. */
final class InvitationLink {
    static final int MAX_LENGTH = 1024;
    private static final String ROLE = "(?:jason|mei|ramya|luna)";
    private static final String TICKET = "[0-9a-f]{32}";
    private static final Pattern FRAGMENT = Pattern.compile(
            "#(?:play=" + TICKET + "[.][0-9]{6}|join=" + TICKET + "|approve=" + TICKET + "\\." + TICKET
            + "|porch=" + TICKET + "\\.[0-9a-f]{64}\\.(" + ROLE + ")\\.(" + ROLE + ")"
            + "|story=" + ROLE + "|code=[0-9]{6})");
    private static final Pattern MARKER = Pattern.compile("#(?:play|join|approve|porch|story|code)=");
    private static final Pattern OFFLINE = Pattern.compile(
            "(?m)^Ancestral (?:Luna v1(?: \\+[1-9][0-9]{6,14})?|Story v1 " + ROLE + ")$");

    private InvitationLink() {}

    private static boolean matches(String raw, boolean shared) {
        int hash = raw.indexOf('#');
        if (hash < 0) return false;
        // Compare the encoded prefix verbatim. Reject user info, ports, path
        // aliases, queries and fragments attached to unrelated hosts.
        String base = raw.substring(0, hash);
        boolean live = base.equals("https://ld0.org/ancestral/invite/")
                || base.equals("https://thedynamiclinker.com/ancestral/invite/");
        boolean legacy = base.isEmpty() || base.equals("https://ld0.org/yhwh/ios/ancestral/")
                || base.equals("https://thedynamiclinker.com/yhwh/ios/ancestral/");
        if (!live && !(shared && legacy)) return false;
        Matcher fragment = FRAGMENT.matcher(raw.substring(hash));
        return fragment.matches() && (fragment.group(1) == null || !fragment.group(1).equals(fragment.group(2)));
    }

    static boolean acceptsView(String url) {
        return url != null && url.length() <= MAX_LENGTH && matches(url, false);
    }

    static boolean acceptsShare(String text) {
        if (text == null || text.length() > MAX_LENGTH) return false;
        boolean found = false;
        for (String word : text.split("\\s+")) {
            if (!MARKER.matcher(word).find()) continue;
            if (found || !matches(word, true)) return false;
            found = true;
        }
        return found || OFFLINE.matcher(text.trim()).find();
    }
}
