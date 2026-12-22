const film = document.querySelector("#film");
const chapters = document.querySelectorAll(".chapter");
function updateChapter() {
  const active = film.currentTime >= 9 ? 9 : 0;
  for (const chapter of chapters) {
    if (Number(chapter.dataset.second) === active) chapter.setAttribute("aria-current", "true");
    else chapter.removeAttribute("aria-current");
  }
}
for (const chapter of chapters) {
  chapter.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || film.error) return;
    event.preventDefault();
    film.currentTime = Number(chapter.dataset.second);
    film.play().catch(() => film.focus());
    updateChapter();
  });
}
film.addEventListener("timeupdate", updateChapter);
updateChapter();

const copy = document.querySelector("#copy");
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector('link[rel="canonical"]').href);
      copy.textContent = "Link copied";
    } catch {
      copy.textContent = "Copy the address bar link";
    }
    setTimeout(() => { copy.textContent = "Copy link"; }, 2800);
  });
}
