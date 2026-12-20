(function () {
  var C = window.Capacitor;
  var native = !!(C && C.isNativePlatform && C.isNativePlatform());
  alert("scan.js chala. Native app: " + native);
  if (!native) return;

  var MediaScan;
  try {
    MediaScan = C.registerPlugin("MediaScan");
  } catch (e) {
    alert("Plugin error: " + e.message);
    return;
  }

  async function scanStorage() {
    try {
      var res = await MediaScan.scan();
      var items = res.items || [];
      alert("Mile: " + items.length + " files");
      tracks.length = 0;
      items.forEach(function (it) {
        tracks.push({
          title: it.name.replace(/\.[^/.]+$/, ""),
          folder: it.folder,
          artist: it.folder + " • " + (it.video ? "Video" : "Audio"),
          isVideo: it.video,
          url: C.convertFileSrc(it.uri),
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
