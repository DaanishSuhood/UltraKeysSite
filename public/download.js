// Points the download buttons straight at the latest release's files. Without this, or if GitHub can't be reached,
// they open the release page. Never write a version number into the page.
(function () {
  const KEY = "release:UltraKeys", KEEP = 30 * 60 * 1000; // GitHub allows 60 unsigned requests an hour

  async function latest() {
    try {
      const kept = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (kept && Date.now() - kept.at < KEEP) return kept.release;
    } catch {}
    const reply = await fetch("https://api.github.com/repos/DaanishSuhood/UltraKeys/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!reply.ok) throw new Error("HTTP " + reply.status);
    const json = await reply.json();
    const release = {
      version: String(json.tag_name || "").replace(/^v/i, ""),
      date: json.published_at,
      assets: (json.assets || []).map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size })),
    };
    try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), release })); } catch {}
    return release;
  }

  latest().then((release) => {
    document.querySelectorAll("a[data-asset]").forEach((link) => {
      const asset = release.assets.find((a) => new RegExp(link.dataset.asset, "i").test(a.name));
      if (!asset) return; // the release page it already points to will do
      link.href = asset.url;
      link.title = asset.name + ", " + (asset.size / 1048576).toFixed(1) + " MB";
    });
    if (!release.version) return;
    const day = release.date
      ? ", " + new Date(release.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
      : "";
    document.querySelectorAll(".release").forEach((line) => {
      line.textContent = "Version " + release.version + day + ". For Windows 10 and 11, 64-bit.";
    });
  }).catch(() => {});
})();
