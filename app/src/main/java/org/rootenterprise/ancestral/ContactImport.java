package org.rootenterprise.ancestral;

import android.app.Activity;
import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.ThumbnailUtils;
import android.net.Uri;
import android.provider.ContactsContract;
import android.provider.ContactsContract.Data;
import android.provider.ContactsContract.CommonDataKinds.Email;
import android.provider.ContactsContract.CommonDataKinds.Phone;
import android.util.Base64;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;
import java.util.LinkedHashMap;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/** Foreground, one-shot read into a local preview. No contacts are sent or modified. */
final class ContactImport {
    static final int FILE = 1461, BOOK = 1462;
    private final Activity host;
    private final WebView web;
    private String token;
    ContactImport(Activity host, WebView web) { this.host = host; this.web = web; }

    void start(String key, boolean file) {
        if (key == null || key.length() > 80 || !LocalAssets.HOME.equals(web.getUrl())) return;
        token = key;
        try {
            if (file) {
                Intent open = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
                host.startActivityForResult(open.setType("*/*"), FILE);
            } else if (host.checkSelfPermission(Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED) {
                load(null);
            } else {
                host.requestPermissions(new String[]{Manifest.permission.READ_CONTACTS}, BOOK);
            }
        } catch (Exception e) { finish(key, "null", "Choose a file or add a name by hand."); }
    }
    void permission() {
        if (host.checkSelfPermission(Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED) load(null);
        else finish(token, "null", "Contacts are off. You can still add a name or choose a file.");
    }
    void result(int result, Intent data) {
        Uri uri = data == null ? null : data.getData();
        if (result == Activity.RESULT_OK && uri != null && "content".equals(uri.getScheme())) load(uri);
        else finish(token, "null", "");
    }
    private void finish(String key, String json, String error) {
        if (key == null || !key.equals(token)) return;
        token = null;
        if (host.isDestroyed() || !LocalAssets.HOME.equals(web.getUrl())) return;
        web.evaluateJavascript("window.FarmContactImport?.receive(" + JSONObject.quote(key) + "," +
                json + "," + JSONObject.quote(error) + ")", null);
    }
    private void load(Uri file) {
        final String key = token;
        if (key == null) return;
        new Thread(() -> {
            try {
                String json = file == null ? phoneBook() : read(file);
                host.runOnUiThread(() -> finish(key, json, ""));
            } catch (Exception e) {
                host.runOnUiThread(() -> finish(key, "null", "Couldn’t read those contacts. Try a smaller .vcf or .csv file."));
            }
        }, "ancestral-contacts").start();
    }
    private String phoneBook() throws Exception {
        LinkedHashMap<Long,JSONObject> groups = new LinkedHashMap<>();
        String[] fields = {Data.CONTACT_ID, Data.DISPLAY_NAME, Data.MIMETYPE, Data.DATA1, Data.DATA2,
                Data.PHOTO_THUMBNAIL_URI};
        // Bound photo work and bridge size even for very large directories.
        int photoBudget = 750000;
        try (Cursor c = host.getContentResolver().query(Data.CONTENT_URI, fields,
                Data.MIMETYPE + " IN (?,?)", new String[]{Phone.CONTENT_ITEM_TYPE,Email.CONTENT_ITEM_TYPE},
                Data.IS_SUPER_PRIMARY + " DESC, " + Data.IS_PRIMARY + " DESC")) {
            if (c == null) throw new Exception();
            while (c.moveToNext()) {
                long id = c.getLong(0);
                JSONObject card = groups.get(id);
                if (card == null) {
                    if (groups.size() >= 5000) throw new Exception();
                    card = new JSONObject().put("name",c.getString(1));
                    if (photoBudget > 0 && c.getString(5) != null) {
                        String photo = thumbnail(c.getString(5));
                        if (photo != null) {
                            card.put("photo", photo);
                            photoBudget -= photo.length();
                        }
                    }
                    groups.put(id,card);
                }
                boolean phone = Phone.CONTENT_ITEM_TYPE.equals(c.getString(2));
                String field = phone ? "phone" : "email";
                if (!card.has(field)) card.put(field,c.getString(3));
                if (phone && c.getInt(4) == Phone.TYPE_MOBILE && !card.has("mobile"))
                    card.put("mobile", c.getString(3));
            }
        }
        return new JSONArray(groups.values()).toString();
    }
    private String thumbnail(String value) {
        Uri uri = Uri.parse(value);
        if (!"content".equals(uri.getScheme()) || !ContactsContract.AUTHORITY.equals(uri.getAuthority())) return null;
        try (InputStream in = host.getContentResolver().openInputStream(uri)) {
            Bitmap src = BitmapFactory.decodeStream(in);
            if (src == null) return null;
            Bitmap small = ThumbnailUtils.extractThumbnail(src, 72, 72, ThumbnailUtils.OPTIONS_RECYCLE_INPUT);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            boolean ok = small.compress(Bitmap.CompressFormat.JPEG, 78, out);
            small.recycle();
            return ok ? "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP) : null;
        } catch (Exception denied) { return null; } // The number remains usable.
    }
    private String read(Uri file) throws Exception {
        try (InputStream in = host.getContentResolver().openInputStream(file)) {
            ByteArrayOutputStream data = new ByteArrayOutputStream();
            byte[] buffer = new byte[16384];
            int n;
            while ((n=in.read(buffer))!=-1) {
                if (data.size()+n > 8000000) throw new Exception();
                data.write(buffer,0,n);
            }
            return JSONObject.quote(data.toString("UTF-8"));
        }
    }
}
