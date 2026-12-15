// Shared behavior of every openspec/changes/<name>/overview.html: colors the lines of `pre.diff`
// and renders `pre.mermaid` with Mermaid from a pinned CDN build. Offline, a diagram stays as its
// readable source text.
(function () {
  if (window.changeOverviewLoaded) return;
  window.changeOverviewLoaded = true;

  function colorDiffs() {
    document.querySelectorAll("pre.diff").forEach(function (pre) {
      var lines = pre.textContent.replace(/\n$/, "").split("\n");
      pre.textContent = "";
      lines.forEach(function (line) {
        var span = document.createElement("span");
        if (line.startsWith("+")) span.className = "add";
        else if (line.startsWith("-")) span.className = "del";
        span.textContent = line + "\n";
        pre.appendChild(span);
      });
    });
  }

  function renderDiagrams() {
    if (!document.querySelector("pre.mermaid")) return;
    var script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js";
    script.onload = function () {
      var dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      window.mermaid.initialize({ startOnLoad: false, theme: dark ? "dark" : "neutral" });
      window.mermaid.run({ querySelector: "pre.mermaid" });
    };
    document.head.appendChild(script);
  }

  document.addEventListener("DOMContentLoaded", function () {
    colorDiffs();
    renderDiagrams();
  });
})();
