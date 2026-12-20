(function () {
  var C = window.Capacitor;
  if (!(C && C.isNativePlatform && C.isNativePlatform())) return;
  var MediaScan = C.registerPlugin("MediaScan");

  async function scanStorage() {
    try {
      var res = await MediaScan.scan();
      tracks.length = 0;
      (res.items || []).forEach(function (it) {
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
      alert("Scan fail: " + (e.message || e));
    }
  }

  document.getElementById("grantStorageBtn").onclick = scanStorage;
  document.getElementById("addFolderBtn").onclick = scanStorage;
})();
