(function () {
  var C = window.Capacitor;
  if (!(C && C.isNativePlatform && C.isNativePlatform())) return;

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

  async function scanStorage() {
    var MediaScan = getPlugin();
    if (!MediaScan) {
      alert("Plugin nahi mila. Plugins: " + Object.keys(C.Plugins || {}).join(", "));
      return;
    }
    try {
      var res = await MediaScan.scan();
      var items = res.items || [];
      if (!items.length) {
        alert("Koi gaana ya video nahi mila");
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
      alert("Scan fail: " + (e && e.message ? e.message : JSON.stringify(e)));
    }
  }

  document.getElementById("grantStorageBtn").onclick = scanStorage;
  document.getElementById("addFolderBtn").onclick = scanStorage;
})();
