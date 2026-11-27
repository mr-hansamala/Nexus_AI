(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const cfg = window.NEXUS_RELEASE_CONFIG || {};

  // Live Release State (Auto-synced from your GitHub Gist!)
  const liveRelease = {
    version: cfg.fallbackVersion || "1.0.1",
    downloadUrl: cfg.fallbackDownloadUrl || "",
    changelog: Array.isArray(cfg.fallbackChangelog) ? cfg.fallbackChangelog : [],
    synced: false,
  };

  function applyReleaseToUI() {
    const vTag = liveRelease.version.startsWith("v") ? liveRelease.version : `v${liveRelease.version}`;
    if ($("#nav-ver")) $("#nav-ver").textContent = vTag;
    if ($("#hero-ver")) $("#hero-ver").textContent = vTag;
    if ($("#hero-btn-ver")) $("#hero-btn-ver").textContent = vTag;
    if ($("#dl-version-label")) $("#dl-version-label").textContent = vTag;
    if ($("#gist-sync-status")) {
      $("#gist-sync-status").textContent = liveRelease.synced
        ? `Live Release ${vTag} · Synced from Gist`
        : `Official Release ${vTag} · Ready`;
    }
    const ul = $("#dl-changelog");
    if (ul && liveRelease.changelog.length) {
      ul.innerHTML = "";
      liveRelease.changelog.slice(0, 6).forEach((item) => {
        const li = document.createElement("li");
        li.textContent = String(item);
        ul.appendChild(li);
      });
    }
  }

  function parseGistPayload(rawText) {
    const txt = (rawText || "").trim();
    if (!txt) return null;
    if (txt.startsWith("http://") || txt.startsWith("https://")) {
      return { download_url: txt.split(/\r?\n/)[0].trim() };
    }
    try {
      return JSON.parse(txt);
    } catch {
      return null;
    }
  }

  async function syncFromLiveGist() {
    const urls = [cfg.gistLiveUrl, cfg.gistFallbackUrl].filter(Boolean);
    for (const baseUrl of urls) {
      try {
        const sep = baseUrl.includes("?") ? "&" : "?";
        const resp = await fetch(`${baseUrl}${sep}t=${Date.now()}`, { cache: "no-store" });
        if (!resp.ok) continue;
        const parsed = parseGistPayload(await resp.text());
        if (parsed && parsed.download_url) {
          liveRelease.downloadUrl = String(parsed.download_url).trim();
          if (parsed.latest_version) liveRelease.version = String(parsed.latest_version).trim();
          if (Array.isArray(parsed.changelog) && parsed.changelog.length) {
            liveRelease.changelog = parsed.changelog;
          }
          liveRelease.synced = true;
          applyReleaseToUI();
          return true;
        }
      } catch {}
    }
    applyReleaseToUI();
    return false;
  }

  let toastTimer = null;
  function showToast(msg) {
    const t = $("#dl-toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3600);
  }

  async function triggerOfficialDownload() {
    if (!liveRelease.synced) {
      showToast("Checking latest NEXUS AI release...");
      await syncFromLiveGist();
    }
    const url = liveRelease.downloadUrl || cfg.fallbackDownloadUrl;
    if (!url) {
      showToast("Download link is not configured yet.");
      return;
    }
    const vTag = liveRelease.version.startsWith("v") ? liveRelease.version : `v${liveRelease.version}`;
    showToast(`Downloading NEXUS AI ${vTag}...`);
    const a = document.createElement("a");
    a.href = url;
    a.download = "NEXUS_AI.exe";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 400);
  }

  $$(".js-download-exe").forEach((btn) => btn.addEventListener("click", triggerOfficialDownload));
  applyReleaseToUI();
  syncFromLiveGist();

  // 1. Cinematic Iris Shutter Preloader
  const iris = $("#iris-loader");
  const irisFill = $("#iris-bar-fill");
  let loadP = 0;
  const loadT = setInterval(() => {
    loadP = Math.min(100, loadP + 16);
    if (irisFill) irisFill.style.width = `${loadP}%`;
    if (loadP >= 100) {
      clearInterval(loadT);
      setTimeout(() => iris?.classList.add("done"), 180);
    }
  }, 95);

  // 2. Spatial Constellation Canvas
  const canvas = $("#prism-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let pts = [];
    const mouse = { x: -999, y: -999 };
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(72, Math.max(36, Math.floor(window.innerWidth / 22)));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        r: Math.random() * 1.6 + 0.6,
      }));
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.fillStyle = "rgba(186, 230, 253, 0.72)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 125) {
            ctx.strokeStyle = `rgba(96, 165, 250, ${((1 - d / 125) * 0.16).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 160) {
          ctx.strokeStyle = `rgba(34, 211, 238, ${((1 - dm / 160) * 0.35).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // 3. Scroll-Driven 3D Cinema Window Perspective + Streaming Text Demo
  const cw = $("#cinema-window");
  function updateCinemaTilt() {
    if (!cw) return;
    const r = cw.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const progress = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.85)));
    const rx = (1 - progress) * 14;
    const sc = 0.93 + progress * 0.07;
    cw.style.transform = `rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
  }
  window.addEventListener("scroll", updateCinemaTilt, { passive: true });
  updateCinemaTilt();

  const streamEl = $("#cw-stream-text");
  const demoMsg = "Opened your song directly on YouTube, launched live ETHUSDT multi-timeframe analysis on TradingView, and rendered your 4K golden-hour sunset wallpaper — all with 0 MB local model storage.";
  if (streamEl) {
    let idx = 0;
    setInterval(() => {
      idx = idx >= demoMsg.length + 28 ? 0 : idx + 2;
      streamEl.textContent = demoMsg.slice(0, Math.min(idx, demoMsg.length));
    }, 35);
  }

  // 4. Interactive Studio Feature Tabs
  const STUDIO_DATA = {
    pc: {
      tag: "HANDS-FREE AUTOMATION",
      title: "Control apps, browser, YouTube & live markets",
      desc: "Ask NEXUS AI to open apps, search and auto-play YouTube videos, read web pages directly for you, or run live multi-timeframe TradingView chart analysis on any crypto pair.",
      list: [
        "Direct YouTube search & instant #1 video auto-play",
        "50+ crypto & market pairs with live multi-timeframe signals",
        "Reads live websites directly and summarizes without leaving chat",
      ],
      v1: "Opening TradingView ETHUSDT...",
      v2: "15m / 1h / 4h Trend Confluence Verified",
    },
    media: {
      tag: "ZERO-VRAM CREATIVE STUDIO",
      title: "Generate 4K artwork & stereo-audio videos",
      desc: "Pick Standard, HD, 2K, or 4K resolution with one click, refine results using Reply/Edit, enhance uploaded photos, or remove backgrounds instantly.",
      list: [
        "Clickable quality pickers up to 4K Ultra HD",
        "Unlimited stereo-audio video studio built in",
        "Interactive 2D mini-games while your media renders",
      ],
      v1: "Rendering 4K Ultra HD Scene...",
      v2: "2048x2048 PNG Ready · Enhance & No-BG Available",
    },
    voice: {
      tag: "GLOBAL MULTILINGUAL VOICE",
      title: "Natural live voice in 20+ world languages",
      desc: "Speak naturally in Sinhala, English, Tamil, Hindi, Japanese, Arabic, Spanish, and more with an audio-reactive live voice orb and automatic language detection.",
      list: [
        "All-Languages Auto-Detect + 18+ selectable voices",
        "Real-time audio-reactive visual orb during live calls",
        "Smooth Win+Space keyboard switching in the chat composer",
      ],
      v1: "Live Voice Active · All Languages (Auto)",
      v2: "Natural Neural Speech Output Enabled",
    },
    files: {
      tag: "SMART ATTACHMENTS & EXPORT",
      title: "Attach files, images, videos & ZIPs effortlessly",
      desc: "Drag, drop, or paste images, videos, documents, and ZIP archives right into your message — inspect everything in full and download newly created files or ZIP bundles in one click.",
      list: [
        "Stage multiple files with thumbnail previews before sending",
        "Full deep reading of documents, configs, and ZIP archives",
        "1-click download for individual files or complete ZIP bundles",
      ],
      v1: "Inspecting Attached Archive (14 files)...",
      v2: "Full Context Loaded · Downloadable ZIP Ready",
    },
  };

  $$(".s-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".s-tab").forEach((t) => t.classList.toggle("active", t === tab));
      const d = STUDIO_DATA[tab.dataset.tab] || STUDIO_DATA.pc;
      if ($("#st-tag")) $("#st-tag").textContent = d.tag;
      if ($("#st-title")) $("#st-title").textContent = d.title;
      if ($("#st-desc")) $("#st-desc").textContent = d.desc;
      if ($("#st-v1")) $("#st-v1").textContent = d.v1;
      if ($("#st-v2")) $("#st-v2").textContent = d.v2;
      const ul = $("#st-list");
      if (ul) ul.innerHTML = d.list.map((x) => `<li>${x}</li>`).join("");
    });
  });

  // 5. 3D Tilt + Specular Sheen on Cards
  $$(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      const rx = ((y / r.height) - 0.5) * -5;
      const ry = ((x / r.width) - 0.5) * 5;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  // 6. Scroll Reveal Observer, Mobile Menu & Live Clock
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }),
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  $("#menu-toggle")?.addEventListener("click", () => $("#mobile-sheet")?.classList.toggle("open"));
  $$(".mobile-sheet a, .mobile-sheet button").forEach((el) => el.addEventListener("click", () => $("#mobile-sheet")?.classList.remove("open")));

  function updateClock() {
    try {
      const t = new Intl.DateTimeFormat("en-GB", { timeZone: cfg.timezone || "Asia/Colombo", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date());
      if ($("#footer-time")) $("#footer-time").textContent = `${t} LKT`;
    } catch {}
  }
  updateClock();
  setInterval(updateClock, 1000);
  if ($("#f-year")) $("#f-year").textContent = String(new Date().getFullYear());
})();
