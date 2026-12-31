package org.rootenterprise.ancestral;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import org.json.JSONObject;

/** A handoff can keep a device key and change roles. A new login can do the
 * opposite. Both identities must match before reusing any private mail. */
final class EmailScope {
    static String resolve(String role,String session,String legacy) throws Exception {
        // A null from the vault means locked storage, never an empty session.
        if(session==null)return "";
        boolean joined=!session.isEmpty();
        if(!joined&&(legacy==null||legacy.isEmpty()))return "";
        JSONObject user=new JSONObject(joined?session:legacy);
        if(joined&&!"home".equals(user.optString("group")))return "";
        if(!role.equals(user.optString(joined?"role":"as")))return "";
        String key=user.optString("key");
        if(!key.matches("[a-f0-9]{64}"))return "";
        byte[] digest=MessageDigest.getInstance("SHA-256").digest(key.getBytes(StandardCharsets.UTF_8));
        StringBuilder scope=new StringBuilder(joined?"session.":"legacy.").append(role).append('.');
        for(byte b:digest)scope.append(Integer.toHexString((b&255)|256).substring(1));
        return scope.toString();
    }
}
