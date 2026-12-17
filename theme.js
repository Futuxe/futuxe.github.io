/* Sakura theme controller: toggle, saved preference, drifting petals, small cat. */
(() => {
  const KEY = "acwa-theme";
  const root = document.documentElement;

  try {
    if (localStorage.getItem(KEY) === "sakura") root.classList.add("sakura");
  } catch (error) {
    /* storage can be unavailable in private mode */
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let canvas = null;
  let ctx = null;
  let petals = [];
  let raf = 0;
  let last = 0;
  let cat = null;
  let petCount = 0;
  let bubbleTimer = 0;
  let bounceTimer = 0;

  const CAT_IMAGE = "/assets/sakura-cat.svg";
  const CAT_LINES = ["nya~", "purr...", "mrrp?", "purrr ♥", "ok that tickles!"];
  const HOME_IMAGE = "/assets/homeimg.png";
  const HOME_IMAGE_SAKURA = "/assets/homeimg2.jpg";

  function spawnHeart() {
    if (!cat) return;
    const heart = document.createElement("span");
    heart.className = "sakura-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = Math.random() < 0.6 ? "♥" : "✿";
    heart.style.setProperty("--dx", `${((Math.random() - 0.5) * 8).toFixed(2)}rem`);
    heart.style.setProperty("--rot", `${((Math.random() - 0.5) * 50).toFixed(0)}deg`);
    heart.style.right = `${0.6 + Math.random() * 4.6}rem`;
    heart.style.animationDelay = `${(Math.random() * 0.12).toFixed(2)}s`;
    cat.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove());
    setTimeout(() => heart.remove(), 1500);
  }

  function petCat() {
    if (!cat) return;
    petCount += 1;
    cat.classList.remove("is-petted");
    void cat.offsetWidth;
    cat.classList.add("is-petted", "show-bubble");
    const bubble = cat.querySelector(".sakura-cat-bubble");
    if (bubble) {
      bubble.textContent = CAT_LINES[Math.min(petCount - 1, CAT_LINES.length - 1)];
    }
    const hearts = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < hearts; i += 1) spawnHeart();
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => cat.classList.remove("show-bubble"), 1100);
    clearTimeout(bounceTimer);
    bounceTimer = setTimeout(() => cat.classList.remove("is-petted"), 620);
  }

  function makeCat() {
    if (cat) return cat;
    cat = document.createElement("button");
    cat.type = "button";
    cat.className = "sakura-cat";
    cat.setAttribute("aria-label", "Pet the Sakura cat");
    cat.title = "Pet the cat";
    const image = document.createElement("img");
    image.src = CAT_IMAGE;
    image.alt = "";
    image.width = 64;
    image.height = 64;
    image.draggable = false;
    const bubble = document.createElement("span");
    bubble.className = "sakura-cat-bubble";
    bubble.setAttribute("aria-hidden", "true");
    cat.append(image, bubble);
    cat.addEventListener("click", petCat);
    document.body.appendChild(cat);
    return cat;
  }

  function syncHomeImage() {
    const image = document.querySelector(".home-img img");
    if (!image) return;
    const on = root.classList.contains("sakura");
    if (!image.dataset.defaultSrc) image.dataset.defaultSrc = HOME_IMAGE;
    if (on) {
      if (image.dataset.sakuraApplied === "1") return;
      image.dataset.sakuraApplied = "1";
      image.onerror = () => {
        image.onerror = null;
        image.src = image.dataset.defaultSrc || HOME_IMAGE;
      };
      image.src = HOME_IMAGE_SAKURA;
    } else {
      image.dataset.sakuraApplied = "0";
      image.onerror = null;
      if (image.getAttribute("src") !== (image.dataset.defaultSrc || HOME_IMAGE)) {
        image.src = image.dataset.defaultSrc || HOME_IMAGE;
      }
    }
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function newPetal(spread) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const palettes = ["255, 183, 207", "255, 154, 190", "255, 214, 229", "244, 143, 179"];
    return {
      x: Math.random() * w,
      y: spread ? Math.random() * h : -24 - Math.random() * 80,
      r: 4.5 + Math.random() * 6.5,
      vy: 0.45 + Math.random() * 0.85,
      vx: -0.35 + Math.random() * 0.7,
      sway: 0.4 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.035,
      alpha: 0.22 + Math.random() * 0.42,
      hue: palettes[Math.floor(Math.random() * palettes.length)],
    };
  }

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.id = "sakura-petals";
    canvas.setAttribute("aria-hidden", "true");
    ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas = null;
      return;
    }
    document.body.appendChild(canvas);
    resizeCanvas();
    const count = window.innerWidth < 700 ? 16 : 32;
    petals = Array.from({ length: count }, () => newPetal(true));
    window.addEventListener("resize", resizeCanvas);
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(0.72 + 0.28 * Math.cos(p.phase), 1);
    ctx.beginPath();
    ctx.moveTo(0, p.r);
    ctx.bezierCurveTo(p.r * 0.95, p.r * 0.25, p.r * 0.85, -p.r * 0.65, p.r * 0.34, -p.r * 0.95);
    ctx.quadraticCurveTo(p.r * 0.12, -p.r * 0.62, 0, -p.r * 0.5);
    ctx.quadraticCurveTo(-p.r * 0.12, -p.r * 0.62, -p.r * 0.34, -p.r * 0.95);
    ctx.bezierCurveTo(-p.r * 0.85, -p.r * 0.65, -p.r * 0.95, p.r * 0.25, 0, p.r);
    ctx.closePath();
    ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
    ctx.fill();
    ctx.restore();
  }

  function tick(now) {
    raf = 0;
    if (!ctx) return;
    const dt = Math.min(32, now - last || 16) / 16.67;
    last = now;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    for (const p of petals) {
      p.phase += 0.016 * dt;
      p.x += (p.vx + Math.sin(p.phase) * p.sway * 0.35) * dt;
      p.y += p.vy * dt;
      p.rot += (p.vr + Math.cos(p.phase) * 0.004) * dt;
      if (p.y > h + 28) {
        Object.assign(p, newPetal(false));
        p.y = -24;
      }
      if (p.x < -32) p.x = w + 24;
      else if (p.x > w + 32) p.x = -24;
      drawPetal(p);
    }
    raf = requestAnimationFrame(tick);
  }

  function startPetals() {
    if (reduceMotion.matches) return;
    ensureCanvas();
    if (ctx && !raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  function stopPetals() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function syncToggles() {
    const on = root.classList.contains("sakura");
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", String(on));
      const label = on ? "Switch to Crimson theme" : "Switch to Sakura theme";
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
      const text = button.querySelector(".theme-toggle-label");
      if (text) text.textContent = on ? "Crimson" : "Sakura";
    });
  }

  function syncToolVideos() {
    const on = root.classList.contains("sakura");
    document.querySelectorAll(".tool-video video").forEach((video) => {
      const source = video.querySelector("source");
      if (!source) return;
      if (!source.dataset.defaultSrc) source.dataset.defaultSrc = source.getAttribute("src") || "";
      if (!video.dataset.defaultPoster) video.dataset.defaultPoster = video.getAttribute("poster") || "";
      if (!video.dataset.defaultLabel) video.dataset.defaultLabel = video.getAttribute("aria-label") || "";
      const targetSrc = on && source.dataset.sakuraSrc ? source.dataset.sakuraSrc : source.dataset.defaultSrc;
      const targetPoster = on && video.dataset.sakuraPoster ? video.dataset.sakuraPoster : video.dataset.defaultPoster;
      const targetLabel = on && video.dataset.sakuraLabel ? video.dataset.sakuraLabel : video.dataset.defaultLabel;
      if (video.getAttribute("poster") !== targetPoster) video.setAttribute("poster", targetPoster);
      if (video.getAttribute("aria-label") !== targetLabel) video.setAttribute("aria-label", targetLabel);
      if (source.getAttribute("src") !== targetSrc) {
        source.setAttribute("src", targetSrc);
        video.load();
        if (reduceMotion.matches) {
          video.pause();
        } else {
          const playPromise = video.play();
          if (playPromise && playPromise.catch) playPromise.catch(() => {});
        }
      }
    });
  }

  function applyTheme() {
    const on = root.classList.contains("sakura");
    syncToggles();
    syncHomeImage();
    syncToolVideos();
    if (on) {
      if (document.body) {
        makeCat();
        startPetals();
      }
    } else {
      stopPetals();
    }
  }

  function setTheme(on, persist) {
    root.classList.toggle("sakura", on);
    if (persist) {
      try {
        localStorage.setItem(KEY, on ? "sakura" : "crimson");
      } catch (error) {
        /* ignore storage errors */
      }
    }
    applyTheme();
  }

  function init() {
    window.addEventListener("storage", (event) => {
      if (event.key === KEY) setTheme(event.newValue === "sakura", false);
    });

    const onReduceChange = () => {
      if (!root.classList.contains("sakura")) return;
      if (reduceMotion.matches) stopPetals();
      else startPetals();
    };
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", onReduceChange);
    else if (reduceMotion.addListener) reduceMotion.addListener(onReduceChange);

    applyTheme();
  }

  /* Delegated immediately so the toggle works even while slow third-party
     scripts are still blocking DOMContentLoaded. */
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!target || typeof target.closest !== "function") return;
    if (!target.closest("[data-theme-toggle]")) return;
    setTheme(!root.classList.contains("sakura"), true);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
