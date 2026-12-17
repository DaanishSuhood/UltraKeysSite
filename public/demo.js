// Pause and play for the moving picture. A picture can't be stopped, so this swaps in its still; playing starts it again.
// Visitors who ask for less motion get the still first (the <source>s in index.html), and can play it.
(function () {
  const demo = document.getElementById("demo"), button = document.getElementById("pause");
  const img = demo.querySelector("img"), files = [...demo.querySelectorAll("source")];
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const swap = (path) => path.replace(/(-still)?\.webp$/, playing ? ".webp" : "-still.webp");
  const name = () => { button.textContent = playing ? "Pause" : "Play"; };
  button.addEventListener("click", () => {
    playing = !playing;
    for (const f of files) f.srcset = swap(f.getAttribute("srcset"));
    img.src = swap(img.getAttribute("src"));
    name();
  });
  name();
  button.hidden = false;
})();
