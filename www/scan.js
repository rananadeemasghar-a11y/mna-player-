(function () {
  var C = window.Capacitor;
  if (!(C && C.isNativePlatform && C.isNativePlatform())) return;

  // ---- Look fix: full screen + folders ek patti mein ----
  var st = document.createElement("style");
  st.textContent =
    "body{padding:0!important}" +
    ".phone-shell{max-width:100vw!important;width:100vw!important;height:100vh!important;height:100dvh!important;border-radius:0!important;border:none!important;box-shadow:none!important}" +
    ".folder-poster-grid{grid-template-columns:none!important;grid-auto-flow:column!important;grid-auto-columns:160px!important;overflow-x:auto!important;overflow-y:hidden!important;max-height:none!important;scrollbar-width:none}" +
    ".folder-poster-grid::-webkit-scrollbar{display:none}" +
    ".folder-poster{min-height:104px}";
  document.head.appendChild(st);

  function getPlugin() {
    if (C.Plugins && C.Plugins.MediaScan) return C.Plugins.MediaScan;
    if (typeof C.registerPlugin === "function") return C.registerPlugin("MediaScan");
    return null;
  }

  function toUrl(uri) {
    if (uri.indexOf("content://") === 0) {
      return window.location.origin + "/_capacitor_content_/" + uri.substring(10);
    }
    return C.convertFileSrc ? C.convertFileSrc(uri) : uri;
  }

  async function scanStorage(silent) {
    var MediaScan = getPlugin();
    if (!MediaScan) {
      if (!silent) alert("Plugin nahi mila");
      return;
    }
    try {
      var res = await MediaScan.scan();
      var items = res.items || [];
      if (!items.length) {
        if (!silent) alert("Koi gaana ya video nahi mila");
        return;
      }
      tracks.length = 0;
      items.forEach(function (it) {
        tracks.push({
          title: it.name.replace(/\.[^/.]+$/, ""),
          folder: it.folder,
          artist: it.folder + " • " + (it.video ? "Video" : "Audio"),
          isVideo: it.video,
          url: toUrl(it.uri),
          favorite: false,
          lyrics: ""
        });
      });
      var folders = Array.from(new Set(tracks.map(function (t) { return t.folder; })));
      selectedFolder = folders[0] || null;
      goScreen("screenPlaylist");
      renderLibrary();
      syncLabels();
    } catch (e) {
      if (!silent) alert("Scan fail: " + (e && e.message ? e.message : JSON.stringify(e)));
    }
  }

  document.getElementById("grantStorageBtn").onclick = function () { scanStorage(false); };
  document.getElementById("addFolderBtn").onclick = function () { scanStorage(false); };

  // ---- App khulte hi khud scan ----
  scanStorage(true);
})();
