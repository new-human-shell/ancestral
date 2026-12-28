package org.rootenterprise.ancestral;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Single read-only URI granted by the app to the Android package installer. */
public final class UpdateFile extends ContentProvider {
    static final Uri URI = Uri.parse("content://org.rootenterprise.ancestral.update/ancestral.apk");
    static File path(Context context) { return new File(context.getCacheDir(), "ancestral-update.apk"); }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) {
        return URI.equals(uri) ? "application/vnd.android.package-archive" : null;
    }
    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!URI.equals(uri) || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(path(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) {
        if (!URI.equals(uri)) return null;
        String name = OpenableColumns.DISPLAY_NAME, size = OpenableColumns.SIZE;
        MatrixCursor cursor = new MatrixCursor(projection == null ? new String[]{name, size} : projection);
        MatrixCursor.RowBuilder row = cursor.newRow();
        for (String key : cursor.getColumnNames())
            row.add(name.equals(key) ? "ancestral.apk" : size.equals(key) ? Long.valueOf(path(getContext()).length()) : null);
        return cursor;
    }
    @Override public int delete(Uri uri, String where, String[] args) { throw new UnsupportedOperationException(); }
    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String where, String[] args) { throw new UnsupportedOperationException(); }
}
