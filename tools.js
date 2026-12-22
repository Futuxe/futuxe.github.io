import { mountCore } from "./astral/core.mjs";

const viewer = document.querySelector("#tool-viewer");
const player = viewer.querySelector("video");
const image = viewer.querySelector("img");
const original = viewer.querySelector(".viewer-original");
const links = [...document.querySelectorAll(".tool-video[data-preview]")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const scene = document.querySelector(".astral-scene");
const updateCore = mountCore(scene.querySelector("canvas"), () => 0);
let activeLink = null;

function drawScene() {
  const theme = document.documentElement.classList.contains("sakura") ? "sakura" : "ion";
  updateCore(theme, !reduced.matches && !viewer.open);
  scene.classList.add("ready");
}

function setMedia(mode, play) {
  const videoMode = mode === "video";
  for (const button of viewer.querySelectorAll("[data-media]")) {
    button.setAttribute("aria-pressed", String(mode === button.dataset.media));
  }
  player.hidden = !videoMode;
  image.hidden = videoMode;
  original.href = videoMode ? player.src : image.src;
  if (videoMode && play) player.play().catch(() => { /* Native controls remain available. */ });
  else player.pause();
}

function loadPreview(link, play) {
  activeLink = link;
  const title = link.closest(".tool-card").querySelector("h3").textContent;
  const cover = link.querySelector("video");
  document.querySelector("#viewer-name").textContent = title;
  image.alt = title + " screenshot";
  image.src = cover.poster;
  player.poster = cover.poster;
  player.src = cover.querySelector("source").src;
  player.setAttribute("aria-label", cover.getAttribute("aria-label"));
  if (!viewer.open) viewer.showModal();
  drawScene();
  setMedia("video", play);
}

function previewHash(link) {
  return "#preview-" + link.dataset.preview;
}

// Direct preview links also work on static hosting without a URL rewrite.
function syncPreview() {
  const link = links.find(item => previewHash(item) === location.hash);
  if (!link) {
    if (viewer.open) viewer.close();
    return;
  }
  if (!viewer.open) link.scrollIntoView({ block: "center", behavior: "instant" });
  loadPreview(link, !reduced.matches);
}

for (const link of links) {
  const cover = link.querySelector("video");
  link.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" && !reduced.matches && !viewer.open) {
      cover.play().catch(() => {});
    }
  });
  link.addEventListener("pointerleave", () => cover.pause());
  link.addEventListener("click", event => {
    if (!viewer.showModal || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    cover.pause();
    history.pushState(null, "", previewHash(link));
    loadPreview(link, true);
  });
}
for (const button of viewer.querySelectorAll("[data-media]")) {
  button.addEventListener("click", () => setMedia(button.dataset.media, true));
}
viewer.querySelector(".viewer-close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
});
viewer.addEventListener("close", () => {
  player.pause();
  player.removeAttribute("src");
  player.load();
  if (!activeLink) return;
  if (location.hash === previewHash(activeLink)) {
    history.replaceState(null, "", "#tools");
    activeLink.focus({ preventScroll: true });
  }
  activeLink = null;
  drawScene();
});
player.addEventListener("error", () => {
  if (viewer.open && player.hasAttribute("src")) setMedia("image", false);
});
function syncTheme() {
  for (const link of links) link.href = link.querySelector("source").src;
  if (viewer.open && activeLink) {
    const mode = image.hidden ? "video" : "image";
    loadPreview(activeLink, false);
    setMedia(mode, false);
  } else drawScene();
}
reduced.addEventListener("change", () => {
  if (reduced.matches) links.forEach(link => link.querySelector("video").pause());
  drawScene();
});
document.addEventListener("acwa-theme-change", syncTheme);
window.addEventListener("hashchange", syncPreview);
document.addEventListener("DOMContentLoaded", () => {
  syncTheme();
  if (viewer.showModal) syncPreview();
});
