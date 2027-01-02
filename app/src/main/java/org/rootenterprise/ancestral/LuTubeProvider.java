package org.rootenterprise.ancestral;

import android.content.*;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.ProviderInfo;
import android.content.pm.Signature;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.Binder;
import android.os.Build;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/** Only saved catalog entries, filename cleanup counts and read-only descriptors
 * cross the boundary. MediaStore and SAF grants stay with the writer. */
public final class LuTubeProvider extends ContentProvider {
    private static final String STANDALONE = "org.ld0.lutube";
    private static final String ANCESTRAL = "org.rootenterprise.ancestral";
    private static final String STANDALONE_SIGNER = "9cf4b78127c2a090e44c71df50461c918c58f05ebf3772a6400550630833243a";
    private static final String ANCESTRAL_SIGNER = "e48dd44809dbb89185f923e283a41052b1b0f845094620c1c003a215538ba511";
    private static final String SUFFIX = ".lutube.library";

    static String peer(Context c) {
        return STANDALONE.equals(c.getPackageName()) ? ANCESTRAL : STANDALONE;
    }

    private static Uri videos(String pkg) {
        return Uri.parse("content://" + pkg + SUFFIX + "/videos");
    }

    static Uri peerVideos(Context c) { return videos(peer(c)); }
    static Uri remote(Context c, String id) { return Uri.withAppendedPath(peerVideos(c), id); }

    static boolean isLibrary(Uri uri) {
        String authority = uri.getAuthority();
        return authority != null && authority.endsWith(SUFFIX);
    }

    // Check the actual current signer, UID and provider owner in both directions.
    // Reject a shared UID or a different package claiming our peer's authority.
    private static boolean trusted(Context c, int callerUid) {
        if (Build.VERSION.SDK_INT < 29) return false;
        String name = peer(c);
        String expected = STANDALONE.equals(name) ? STANDALONE_SIGNER : ANCESTRAL_SIGNER;
        try {
            PackageManager pm = c.getPackageManager();
            ProviderInfo provider = pm.resolveContentProvider(name + SUFFIX, 0);
            if (provider == null || !name.equals(provider.packageName)
                    || !LuTubeProvider.class.getName().equals(provider.name)
                    || !provider.enabled || !provider.exported) return false;
            PackageInfo pkg = pm.getPackageInfo(name, PackageManager.GET_SIGNING_CERTIFICATES);
            if (pkg.signingInfo == null || !pkg.applicationInfo.enabled) return false;
            int uid = pkg.applicationInfo.uid;
            if (uid != provider.applicationInfo.uid || (callerUid != -1 && uid != callerUid)) return false;
            String[] names = pm.getPackagesForUid(uid);
            if (names == null || names.length != 1 || !name.equals(names[0])) return false;
            Signature[] signers = pkg.signingInfo.getApkContentsSigners();
            if (signers == null || signers.length != 1) return false;
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(signers[0].toByteArray());
            for (int i = 0; i < digest.length; i++)
                if ((digest[i] & 255) != Integer.parseInt(expected.substring(2*i, 2*i+2), 16)) return false;
            return true;
        } catch (PackageManager.NameNotFoundException | NoSuchAlgorithmException | RuntimeException absent) {
            return false;
        }
    }

    private void requirePeer() {
        Context c = getContext();
        if (!peer(c).equals(getCallingPackage()) || !trusted(c, Binder.getCallingUid()))
            throw new SecurityException("Not the paired LuTube app");
    }

    @Override public boolean onCreate() { return true; }

    @Override public Bundle call(String method, String arg, Bundle extras) {
        requirePeer();
        if (arg != null || extras != null || !("countNames".equals(method) || "cleanNames".equals(method)))
            throw new IllegalArgumentException("Unsupported library operation");
        long identity = Binder.clearCallingIdentity();
        try {
            Bundle result = LuTubeNames.local(getContext(), "cleanNames".equals(method));
            if (result.getInt("renamed") > 0) LuTubeService.namesChanged();
            return result;
        } finally { Binder.restoreCallingIdentity(identity); }
    }

    static Bundle names(Context c, boolean clean) {
        if (!trusted(c, -1)) return null;
        try {
            return c.getContentResolver().call(peerVideos(c), clean ? "cleanNames" : "countNames", null, null);
        } catch (RuntimeException unavailable) { return null; }
    }

    private ParcelFileDescriptor openOwn(String id) throws FileNotFoundException {
        Context c = getContext();
        Uri source = LuTubeService.own(c, id);
        if (source == null || isLibrary(source)) throw new FileNotFoundException();
        ParcelFileDescriptor file = c.getContentResolver().openFileDescriptor(source, "r");
        if (file == null) throw new FileNotFoundException();
        if (file.getStatSize() == 0) {
            try { file.close(); } catch (IOException ignored) {}
            throw new FileNotFoundException();
        }
        return file;
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        requirePeer();
        String id = uri.getLastPathSegment();
        if (!"r".equals(mode) || id == null || !id.matches("[A-Za-z0-9_-]{11}")
                || !Uri.withAppendedPath(videos(getContext().getPackageName()), id).equals(uri))
            throw new FileNotFoundException();
        long identity = Binder.clearCallingIdentity();
        try {
            if (!LuTubeService.catalog(getContext()).containsKey(id)) throw new FileNotFoundException();
            return openOwn(id);
        } catch (RuntimeException unavailable) {
            throw new FileNotFoundException();
        } finally { Binder.restoreCallingIdentity(identity); }
    }

    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) {
        requirePeer();
        Context c = getContext();
        if (!videos(c.getPackageName()).equals(uri) || selection != null || args != null || sort != null
                || (projection != null && (projection.length != 1 || !"id".equals(projection[0]))))
            throw new IllegalArgumentException("Expected the LuTube catalog");
        // Older paired apps explicitly request just the ID column.
        MatrixCursor result = new MatrixCursor(projection != null ? projection :
            new String[]{"id", "title", "channel", "individual"});
        long identity = Binder.clearCallingIdentity();
        try {
            Map<String,JSONObject> extras = new LinkedHashMap<>();
            JSONArray approved = LuTubeService.additions(c);
            for (int i = 0; i < approved.length(); i++) {
                JSONObject row = approved.optJSONObject(i);
                if (row != null) extras.put(row.optString("id"), row);
            }
            for (String id : LuTubeService.catalog(c).keySet()) {
                if (LuTubeService.own(c, id) == null) continue;
                try (ParcelFileDescriptor file = openOwn(id)) {
                    JSONObject row = extras.get(id);
                    if (projection != null) result.addRow(new Object[]{id});
                    else if (row == null) result.addRow(new Object[]{id, null, null, null});
                    else result.addRow(new Object[]{id, row.optString("title"), row.optString("channel"),
                        row.optBoolean("individual", true) ? 1 : 0});
                } catch (IOException | RuntimeException unavailable) { /* Missing file or revoked grant. */ }
            }
            return result;
        } finally { Binder.restoreCallingIdentity(identity); }
    }

    @Override public String getType(Uri uri) { return null; }
    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String where, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String where, String[] args) {
        throw new UnsupportedOperationException();
    }

    // Only use these from worker threads. Absence, an older app, a stopped
    // provider or a failed identity check is an empty remote shelf.
    static Map<String,JSONObject> scan(Context c) {
        if (!trusted(c, -1)) return Collections.emptyMap();
        Map<String,JSONObject> saved = new LinkedHashMap<>();
        Map<String,String> local = LuTubeService.catalog(c);
        try (Cursor cursor = c.getContentResolver().query(peerVideos(c), null, null, null, null)) {
            if (cursor != null) while (cursor.moveToNext()) {
                String id = cursor.getString(0);
                if (local.containsKey(id)) saved.put(id, null);
                else if (cursor.getColumnCount() == 4 && !cursor.isNull(1)
                        && id != null && id.matches("[A-Za-z0-9_-]{11}")) {
                    String title = cursor.getString(1), channel = cursor.getString(2);
                    if (title.isEmpty() || title.length() > 300 || channel == null || channel.length() > 200) continue;
                    saved.put(id, new JSONObject().put("id", id).put("title", title)
                        .put("channel", channel).put("individual", cursor.getInt(3) != 0));
                }
            }
            return saved;
        } catch (RuntimeException | org.json.JSONException unavailable) { return Collections.emptyMap(); }
    }

    static boolean available(Context c, String id) {
        if (!LuTubeService.playable(c, id) || !trusted(c, -1)) return false;
        try (ParcelFileDescriptor file = c.getContentResolver().openFileDescriptor(remote(c, id), "r")) {
            return file != null && file.getStatSize() != 0;
        } catch (IOException | RuntimeException unavailable) { return false; }
    }

    static void notifyPeer(Context c) {
        try { c.getContentResolver().notifyChange(videos(c.getPackageName()), null, false); }
        catch (RuntimeException ignored) { /* The peer also reconciles on resume. */ }
    }
}
