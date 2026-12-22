// Each cover links directly to the MP4, including without JavaScript.
(() => {
  const viewer = document.querySelector("#tool-viewer");
  if (!viewer?.showModal) return;
  const player = viewer.querySelector("video");
  const image = viewer.querySelector("img");
  const original = viewer.querySelector(".viewer-original");
  const links = [...document.querySelectorAll(".demo-cover[data-preview]")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const previewHash = link => "#preview-" + link.dataset.preview;
  let activeLink;

  function setMedia(mode, play) {
    const videoMode = mode === "video";
    for (const button of viewer.querySelectorAll("[data-media]")) {
      button.setAttribute("aria-pressed", String(mode === button.dataset.media));
    }
    player.hidden = !videoMode;
    image.hidden = videoMode;
    original.href = videoMode ? player.src : image.src;
    if (videoMode && play) {
      player.play().catch(() => { /* Keep native controls if autoplay is blocked. */ });
    } else player.pause();
  }

  function openPreview(link, play, mode = "video") {
    activeLink = link;
    const title = link.closest(".demo-card").querySelector("h3").textContent;
    document.querySelector("#viewer-name").textContent = title;
    image.alt = title + " screenshot";
    image.src = link.querySelector("img").src;
    player.poster = image.src;
    player.src = link.href;
    player.setAttribute("aria-label", title + " video demo");
    if (!viewer.open) viewer.showModal();
    setMedia(mode, play);
  }

  function syncTheme() {
    const sakura = document.documentElement.classList.contains("sakura");
    for (const link of links) {
      const poster = link.querySelector("img");
      link.dataset.defaultSrc ||= link.getAttribute("href");
      poster.dataset.defaultSrc ||= poster.getAttribute("src");
      link.href = sakura && link.dataset.sakuraSrc || link.dataset.defaultSrc;
      poster.src = sakura && poster.dataset.sakuraPoster || poster.dataset.defaultSrc;
    }
    if (viewer.open && activeLink) openPreview(activeLink, false, image.hidden ? "video" : "image");
  }

  function syncPreview() {
    const link = links.find(item => previewHash(item) === location.hash);
    if (!link) {
      if (viewer.open) viewer.close();
      return;
    }
    if (!viewer.open) link.scrollIntoView({ block: "center", behavior: "instant" });
    openPreview(link, !reduced.matches);
  }

  for (const link of links) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      history.pushState(null, "", previewHash(link));
      openPreview(link, true);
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
    if (activeLink && location.hash === previewHash(activeLink)) {
      history.replaceState(null, "", "#tools");
      activeLink.focus({ preventScroll: true });
    }
    activeLink = null;
  });
  player.addEventListener("error", () => {
    if (viewer.open && player.hasAttribute("src")) setMedia("image", false);
  });
  document.addEventListener("acwa-theme-change", syncTheme);
  window.addEventListener("hashchange", syncPreview);
  syncTheme();
  syncPreview();
})();
