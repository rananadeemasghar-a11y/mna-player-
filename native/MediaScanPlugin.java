package com.mna.player;

import android.Manifest;
import android.content.ContentUris;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(name = "MediaScan", permissions = {
  @Permission(strings = {Manifest.permission.READ_EXTERNAL_STORAGE}, alias = "storage"),
  @Permission(strings = {"android.permission.READ_MEDIA_AUDIO", "android.permission.READ_MEDIA_VIDEO"}, alias = "media")
})
public class MediaScanPlugin extends Plugin {

  private String alias() {
    return Build.VERSION.SDK_INT >= 33 ? "media" : "storage";
  }

  @PluginMethod
  public void scan(PluginCall call) {
    if (getPermissionState(alias()) != PermissionState.GRANTED) {
      requestPermissionForAlias(alias(), call, "afterPerm");
      return;
    }
    doScan(call);
  }

  @PermissionCallback
  private void afterPerm(PluginCall call) {
    if (getPermissionState(alias()) == PermissionState.GRANTED) doScan(call);
    else call.reject("Permission denied");
  }

  private void doScan(PluginCall call) {
    try {
      JSArray out = new JSArray();
      query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, false, MediaStore.Audio.Media.DURATION + ">=30000", out);
      query(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, true, null, out);
      JSObject r = new JSObject();
      r.put("items", out);
      call.resolve(r);
    } catch (Exception e) {
      call.reject(String.valueOf(e.getMessage()));
    }
  }

  private void query(Uri base, boolean video, String sel, JSArray out) {
    String[] proj = {
      MediaStore.MediaColumns._ID,
      MediaStore.MediaColumns.DISPLAY_NAME,
      MediaStore.MediaColumns.DATA
    };
    Cursor c = getContext().getContentResolver().query(
      base, proj, sel, null, MediaStore.MediaColumns.DISPLAY_NAME + " ASC");
    if (c == null) return;
    try {
      while (c.moveToNext()) {
        long id = c.getLong(0);
        String name = c.getString(1);
        String path = c.getString(2);
        String folder = "Storage";
        if (path != null) {
          int i = path.lastIndexOf('/');
          if (i > 0) {
            String dir = path.substring(0, i);
            folder = dir.substring(dir.lastIndexOf('/') + 1);
          }
        }
        JSObject o = new JSObject();
        o.put("name", name);
        o.put("folder", folder);
        o.put("video", video);
        o.put("uri", ContentUris.withAppendedId(base, id).toString());
        out.put(o);
      }
    } finally {
      c.close();
    }
  }
}
