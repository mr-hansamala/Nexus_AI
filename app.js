(function () {
  "use strict";

  const cfg = window.NEXUS_RELEASE_CONFIG || {
    gistLiveUrl: "",
    gistFallbackUrl: "",
    fallbackVersion: "1.0.1",
    fallbackDownloadUrl: "https://github.com/mr-hansamala/Nexus_AI/releases/download/nexus/NEXUS_AI.exe",
    fallbackChangelog: [
      "Hybrid Multi-Server Cloud Mesh + Resumable Offline Engine",
      "Obsidian Dark & Pearl Light UI + Cuty Robo 3-State Avatar",
      "4K Image/Video Studio, Slash (/) Commands & Live Market Charts",
    ],
    timezone: "Asia/Colombo",
  };

  let activeDownloadUrl = cfg.fallbackDownloadUrl;
  let activeVersion = cfg.fallbackVersion;

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  function safeGetStorage(k) { try { return window.localStorage.getItem(k); } catch (_) { return null; } }
  function safeSetStorage(k, v) { try { window.localStorage.setItem(k, v); } catch (_) {} }

  function showToast(msg) {
    const toast = document.getElementById("dl-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove("show"), 3600);
  }

  const SoundFX = (() => {
    let ctx = null;
    let noiseBuffer = null;
    let enabled = safeGetStorage("nexus_sfx") !== "off";

    function ensureCtx() {
      if (!enabled) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      if (ctx && !noiseBuffer) {
        const len = ctx.sampleRate * 1.5;
        noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      return ctx;
    }

    function noiseBurst({ dur = 0.4, filterType = "bandpass", freqStart = 400, freqEnd = 120, q = 1.5, gainPeak = 0.16, delay = 0 }) {
      const ac = ensureCtx();
      if (!ac || !noiseBuffer) return;
      const t = ac.currentTime + delay;
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = filterType;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(freqStart, t);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(gainPeak, t + Math.min(0.04, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start(t);
      src.stop(t + dur + 0.03);
    }

    function tone({ freq = 440, slideTo = null, dur = 0.2, type = "sine", gainPeak = 0.08, delay = 0 }) {
      const ac = ensureCtx();
      if (!ac) return;
      const t = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(gainPeak, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    function playVaultDoorOpen() {
      tone({ freq: 140, slideTo: 55, dur: 0.16, type: "triangle", gainPeak: 0.18, delay: 0 });
      noiseBurst({ dur: 0.12, filterType: "bandpass", freqStart: 900, freqEnd: 280, q: 2.5, gainPeak: 0.14, delay: 0 });
      noiseBurst({ dur: 0.95, filterType: "lowpass", freqStart: 520, freqEnd: 110, q: 1.8, gainPeak: 0.22, delay: 0.12 });
      tone({ freq: 92, slideTo: 48, dur: 0.85, type: "sawtooth", gainPeak: 0.055, delay: 0.12 });
    }

    function playCascadeWhoosh() {
      noiseBurst({ dur: 0.45, filterType: "bandpass", freqStart: 220, freqEnd: 1400, q: 1.4, gainPeak: 0.14 });
      tone({ freq: 523.25, slideTo: 659.25, dur: 0.28, type: "sine", gainPeak: 0.06, delay: 0.08 });
    }

    function playShatterBurst() {
      noiseBurst({ dur: 0.32, filterType: "highpass", freqStart: 2400, freqEnd: 900, q: 1.0, gainPeak: 0.18 });
      tone({ freq: 1320, slideTo: 620, dur: 0.22, type: "triangle", gainPeak: 0.07, delay: 0.03 });
      tone({ freq: 1760, slideTo: 880, dur: 0.2, type: "sine", gainPeak: 0.055, delay: 0.09 });
    }

    function playTrainChug() {
      noiseBurst({ dur: 0.13, filterType: "lowpass", freqStart: 780, freqEnd: 240, q: 1.2, gainPeak: 0.14 });
      tone({ freq: 90, slideTo: 55, dur: 0.11, type: "triangle", gainPeak: 0.08 });
    }
    function playTrainWhistle() {
      tone({ freq: 311.13, slideTo: 306, dur: 0.55, type: "sawtooth", gainPeak: 0.045, delay: 0 });
      tone({ freq: 392.0, slideTo: 386, dur: 0.55, type: "triangle", gainPeak: 0.055, delay: 0 });
      noiseBurst({ dur: 0.48, filterType: "bandpass", freqStart: 1800, freqEnd: 1100, q: 2.2, gainPeak: 0.06, delay: 0.04 });
    }

    function playFinalePortal() {
      noiseBurst({ dur: 0.5, filterType: "bandpass", freqStart: 180, freqEnd: 920, q: 2.0, gainPeak: 0.1 });
      tone({ freq: 392.0, slideTo: 523.25, dur: 0.42, type: "sine", gainPeak: 0.07, delay: 0.04 });
      tone({ freq: 523.25, slideTo: 783.99, dur: 0.52, type: "sine", gainPeak: 0.065, delay: 0.14 });
    }

    function playClick() {
      tone({ freq: 680, slideTo: 480, dur: 0.06, type: "sine", gainPeak: 0.05 });
    }

    function syncButton() {
      const btn = document.getElementById("btn-sound-toggle");
      const lbl = document.getElementById("sound-label");
      if (btn) btn.classList.toggle("muted", !enabled);
      if (lbl) lbl.textContent = enabled ? "SFX On" : "SFX Off";
    }

    function toggle() {
      enabled = !enabled;
      safeSetStorage("nexus_sfx", enabled ? "on" : "off");
      syncButton();
      if (enabled) playClick();
    }

    ["pointerdown", "keydown"].forEach((ev) => {
      window.addEventListener(ev, () => ensureCtx(), { once: true, passive: true });
    });

    return { toggle, syncButton, playVaultDoorOpen, playCascadeWhoosh, playShatterBurst, playTrainChug, playTrainWhistle, playFinalePortal, playClick };
  })();

  function initLoader() {
    const loader = document.getElementById("iris-loader");
    const bar = document.getElementById("iris-bar-fill");
    if (!loader) return;
    if (bar) bar.style.width = "70%";
    window.addEventListener("load", () => {
      if (bar) bar.style.width = "100%";
      setTimeout(() => loader.classList.add("done"), 240);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
    setTimeout(() => loader.classList.add("done"), 1400);
  }

  function applyTheme(theme) {
    const next = theme === "pearl" ? "pearl" : "aurora";
    document.documentElement.setAttribute("data-theme", next);
    const label = document.getElementById("theme-label");
    if (label) label.textContent = next === "pearl" ? "Pearl" : "Aurora";
    safeSetStorage("nexus_website_theme", next);
  }
  function initControls() {
    applyTheme(safeGetStorage("nexus_website_theme") || "aurora");
    const btn = document.getElementById("btn-theme-switch");
    if (btn) btn.addEventListener("click", () => {
      SoundFX.playClick();
      applyTheme(document.documentElement.getAttribute("data-theme") === "pearl" ? "aurora" : "pearl");
    });
    SoundFX.syncButton();
    const sBtn = document.getElementById("btn-sound-toggle");
    if (sBtn) sBtn.addEventListener("click", () => SoundFX.toggle());
    const startBtn = document.getElementById("btn-start-journey");
    if (startBtn) startBtn.addEventListener("click", () => SoundFX.playClick());
  }

  function normalizeVer(v) {
    const raw = String(v || cfg.fallbackVersion).trim();
    return raw.startsWith("v") ? raw : "v" + raw;
  }
  function applyReleaseData(data, statusText) {
    if (!data || typeof data !== "object") return;
    if (data.latest_version) activeVersion = String(data.latest_version).trim();
    if (data.download_url) activeDownloadUrl = String(data.download_url).trim();
    const verBadge = normalizeVer(activeVersion);
    ["nav-ver", "hero-ver", "hero-btn-ver", "dl-version-label"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = verBadge;
    });
    const syncEl = document.getElementById("gist-sync-status");
    if (syncEl && statusText) syncEl.textContent = statusText;
    const listEl = document.getElementById("dl-changelog");
    const items = Array.isArray(data.changelog) && data.changelog.length ? data.changelog : cfg.fallbackChangelog;
    if (listEl) {
      listEl.innerHTML = "";
      items.slice(0, 6).forEach((line) => {
        const li = document.createElement("li");
        li.textContent = String(line);
        listEl.appendChild(li);
      });
    }
  }
  async function syncGistRelease() {
    applyReleaseData({ latest_version: cfg.fallbackVersion, download_url: cfg.fallbackDownloadUrl, changelog: cfg.fallbackChangelog }, "Live Release · Ready");
    for (const url of [cfg.gistLiveUrl, cfg.gistFallbackUrl].filter(Boolean)) {
      try {
        const sep = url.includes("?") ? "&" : "?";
        const res = await fetch(`${url}${sep}t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) continue;
        applyReleaseData(await res.json(), "Live Release · Synced with GitHub");
        return;
      } catch (_) {}
    }
  }

  function triggerDownload() {
    SoundFX.playFinalePortal();
    const url = activeDownloadUrl || cfg.fallbackDownloadUrl;
    showToast(`Starting download for NEXUS AI ${normalizeVer(activeVersion)}...`);
    const a = document.createElement("a");
    a.href = url; a.rel = "noopener noreferrer"; a.target = "_blank";
    document.body.appendChild(a); a.click(); a.remove();
  }
  function initDownloads() {
    document.querySelectorAll(".js-download-exe").forEach((btn) => btn.addEventListener("click", triggerDownload));
  }

  const DEMO_SCENARIOS = {
    youtube: {
      prompt: "Play an upbeat hit song on YouTube and set my screen brightness to 80%.",
      step: "NEXUS AI · Windows Automation Active",
      robo: "Cuty Robo: Done",
      response: "Found the #1 trending upbeat mix, launched it in your default browser with auto-play, and smoothly adjusted your Windows display brightness to 80%.",
      chips: [{ text: "YouTube #1 Auto-Playing", type: "done" }, { text: "Brightness -> 80%", type: "done" }, { text: "Browser Launched", type: "accent" }],
    },
    wallpaper: {
      prompt: "/wallpaper Generate a 4K cyberpunk sunset city and set it as my Windows desktop background.",
      step: "NEXUS AI · 4K Studio + Wallpaper Engine",
      robo: "Cuty Robo: Applied",
      response: "Rendered a crisp 1920x1080 cyberpunk sunset scene and applied it directly to your Windows desktop wallpaper without opening Settings.",
      chips: [{ text: "4K Wallpaper Generated", type: "done" }, { text: "Desktop Background Updated", type: "done" }, { text: "Saved to Workspace", type: "accent" }],
    },
    trading: {
      prompt: "/market Analyze ETHUSDT orderflow and open the live TradingView chart.",
      step: "NEXUS AI · Market & Orderflow Engine",
      robo: "Cuty Robo: Signal Ready",
      response: "Synced live ETHUSDT ticker, 15m/1h/4h confluence, orderbook depth, and CVD orderflow. Generated your candlestick PNG chart and opened TradingView.",
      chips: [{ text: "ETHUSDT Orderflow Synced", type: "done" }, { text: "PNG Candlestick Chart", type: "done" }, { text: "TradingView Live", type: "accent" }],
    },
    screen: {
      prompt: "/screen Check the Python error on my screen and fix app.py for me.",
      step: "NEXUS AI · Live Screen Vision + Coding Agent",
      robo: "Cuty Robo: Fixed",
      response: "Captured your active window, identified the missing import and async mismatch on line 42, and patched app.py cleanly in your workspace.",
      chips: [{ text: "Live Screen Scanned", type: "done" }, { text: "app.py Patched", type: "done" }, { text: "0 Syntax Errors", type: "accent" }],
    },
    winget: {
      prompt: "Install VLC Media Player for free and clean my Windows temp files.",
      step: "NEXUS AI · System Control & Winget",
      robo: "Cuty Robo: Cleaned",
      response: "Verified VideoLAN.VLC via official Windows winget, completed silent installation, flushed DNS cache, and cleared 1.4 GB of temporary files.",
      chips: [{ text: "winget install VideoLAN.VLC", type: "done" }, { text: "Temp Files Cleaned", type: "done" }, { text: "DNS Cache Flushed", type: "accent" }],
    },
  };

  let streamTimer = null;
  function runDemoScenario(key) {
    const item = DEMO_SCENARIOS[key] || DEMO_SCENARIOS.youtube;
    const promptEl = document.getElementById("cw-user-prompt");
    const stepEl = document.getElementById("cw-step-label");
    const roboEl = document.getElementById("cw-robo-badge");
    const streamEl = document.getElementById("cw-stream-text");
    const chipsEl = document.getElementById("cw-action-chips");
    if (promptEl) promptEl.textContent = item.prompt;
    if (stepEl) stepEl.textContent = item.step;
    if (roboEl) roboEl.textContent = "Cuty Robo: Thinking...";
    if (chipsEl) {
      chipsEl.innerHTML = "";
      item.chips.forEach((c) => {
        const span = document.createElement("span");
        span.className = "cw-chip " + (c.type === "accent" ? "accent" : "done");
        span.textContent = c.text;
        chipsEl.appendChild(span);
      });
    }
    if (streamEl) {
      clearInterval(streamTimer);
      streamEl.textContent = "";
      let idx = 0;
      streamTimer = setInterval(() => {
        idx += 3;
        streamEl.textContent = item.response.slice(0, idx);
        if (idx >= item.response.length) {
          clearInterval(streamTimer);
          if (roboEl) roboEl.textContent = item.robo;
        }
      }, 18);
    }
  }
  function initPcDemo() {
    const pills = document.querySelectorAll(".demo-pill");
    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        SoundFX.playClick();
        pills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        runDemoScenario(pill.getAttribute("data-demo"));
      });
    });
    runDemoScenario("youtube");
  }

  function initGallery() {
    const tabs = document.querySelectorAll(".g-tab");
    const cards = document.querySelectorAll(".shot-card");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        SoundFX.playClick();
        tabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const filter = tab.getAttribute("data-filter");
        cards.forEach((c) => c.classList.toggle("hidden", !(filter === "all" || c.getAttribute("data-cat") === filter)));
      });
    });

    const backdrop = document.getElementById("lightbox-backdrop");
    const imgEl = document.getElementById("lightbox-img");
    const titleEl = document.getElementById("lightbox-title");
    const descEl = document.getElementById("lightbox-desc");
    const closeBtn = document.getElementById("lightbox-close");
    function closeLightbox() { if (backdrop) backdrop.classList.remove("open"); }
    cards.forEach((card) => {
      card.addEventListener("click", () => {
        if (!backdrop || !imgEl) return;
        SoundFX.playCascadeWhoosh();
        imgEl.src = card.getAttribute("data-src") || "";
        imgEl.alt = card.getAttribute("data-title") || "";
        if (titleEl) titleEl.textContent = card.getAttribute("data-title") || "";
        if (descEl) descEl.textContent = card.getAttribute("data-desc") || "";
        backdrop.classList.add("open");
      });
    });
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (backdrop) backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeLightbox(); });
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });
  }

  const STUDIO_DATA = {
    hybrid: {
      tag: "MULTI-SERVER MESH",
      title: "Zero-storage cloud failover + resumable offline engine",
      desc: "When one free cloud server hits traffic limits, NEXUS AI automatically rotates across healthy servers in milliseconds. Need offline privacy? Toggle Offline Mode with HTTP Range pause/resume and real-time token streaming.",
      list: ["3,276,262+ cloud models with automatic multi-server failover", "Real-time token streaming (stream=True), n_ctx=2048 & flash_attn speedups", "Pure-icon Offline Toggle + Golden Downloaded model badges"],
      vbadge: "MESH FAILOVER ACTIVE", robo: "Robo: Ready", v1: "Primary Cloud Mesh -> 142ms OK", v2: "Offline Fallback: Qwen 2.5 0.5B Turbo",
    },
    pc: {
      tag: "AUTONOMOUS WINDOWS",
      title: "Control apps, YouTube, wallpapers & live screen vision",
      desc: "Run Windows tasks with natural language or quick slash commands. Open apps, install free software with winget, inspect your live screen with /screen, or auto-play #1 YouTube results.",
      list: ["Direct YouTube search & #1 video auto-play in any language", "1920x1080 wallpaper auto-setter, DNS flush, brightness & lock", "Manifest V3 browser companion & Live Web Reader"],
      vbadge: "PC CONTROL READY", robo: "Robo: Executing", v1: "Running /screen Live Vision Scan...", v2: "YouTube & Wallpaper Automation Verified",
    },
    trading: {
      tag: "MARKET INTELLIGENCE",
      title: "50+ crypto pairs with CVD orderflow & PNG charts",
      desc: "Analyze live multi-timeframe trends, orderbook depth, chart patterns, and real-time /ticker/price feeds with strict NO TRADE / WAIT risk discipline.",
      list: ["High-clarity PNG Candlestick Charts with Long / Short zones", "Orderflow CVD & multi-timeframe (15m / 1h / 4h) confluence", "One-click /market analysis right inside chat"],
      vbadge: "LIVE MARKET FEED", robo: "Robo: Analyzing", v1: "ETHUSDT · Orderflow CVD & Depth Synced", v2: "15m / 1h / 4h Risk Filter: Verified",
    },
    media: {
      tag: "4K MEDIA & VOICE",
      title: "4K artwork, 15s stereo video & 20+ voice languages",
      desc: "Generate Standard, HD, 2K, or 4K images and stereo MP4 videos, refine any output with Reply-to-Edit, and speak or listen in 20+ languages.",
      list: ["One-click Download PNG / MP4 + Reply-to-Edit iteration", "Cuty Robo 3-state animated avatar (Loading, Thinking, Result)", "Natural TTS playback across 20+ world languages"],
      vbadge: "4K STUDIO RENDER", robo: "Robo: Result", v1: "Generated 4K Max Artwork & 15s Stereo MP4", v2: "20+ Languages TTS Ready",
    },
  };
  function initStudio() {
    const tabs = document.querySelectorAll(".s-tab");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        SoundFX.playClick();
        tabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const item = STUDIO_DATA[tab.getAttribute("data-tab")] || STUDIO_DATA.hybrid;
        document.getElementById("st-tag").textContent = item.tag;
        document.getElementById("st-title").textContent = item.title;
        document.getElementById("st-desc").textContent = item.desc;
        document.getElementById("st-vbadge").textContent = item.vbadge;
        document.getElementById("st-robo-state").textContent = item.robo;
        document.getElementById("st-v1").textContent = item.v1;
        document.getElementById("st-v2").textContent = item.v2;
        const list = document.getElementById("st-list");
        list.innerHTML = "";
        item.list.forEach((t) => { const li = document.createElement("li"); li.textContent = t; list.appendChild(li); });
      });
    });
  }

  function initFaqAndOverlays() {
    document.querySelectorAll(".faq-item").forEach((item) => {
      const btn = item.querySelector(".faq-q");
      if (btn) btn.addEventListener("click", () => {
        SoundFX.playClick();
        const open = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(open));
      });
    });
    const menuBtn = document.getElementById("menu-toggle");
    const sheet = document.getElementById("mobile-sheet");
    if (menuBtn && sheet) {
      menuBtn.addEventListener("click", () => sheet.classList.toggle("open"));
      sheet.querySelectorAll("a, button").forEach((el) => el.addEventListener("click", () => sheet.classList.remove("open")));
    }
    const cmdOpen = document.getElementById("btn-cmd-open");
    const cmdBackdrop = document.getElementById("cmd-backdrop");
    const cmdClose = document.getElementById("cmd-close");
    const cmdInput = document.getElementById("cmd-input");
    const cmdItems = document.querySelectorAll("#cmd-list li");
    const openCmd = () => {
      if (!cmdBackdrop) return;
      SoundFX.playClick();
      cmdBackdrop.classList.add("open");
      if (cmdInput) { cmdInput.value = ""; cmdItems.forEach((li) => (li.style.display = "flex")); setTimeout(() => cmdInput.focus(), 30); }
    };
    const closeCmd = () => cmdBackdrop && cmdBackdrop.classList.remove("open");
    if (cmdOpen) cmdOpen.addEventListener("click", openCmd);
    if (cmdClose) cmdClose.addEventListener("click", closeCmd);
    if (cmdBackdrop) cmdBackdrop.addEventListener("click", (e) => { if (e.target === cmdBackdrop) closeCmd(); });
    if (cmdInput) cmdInput.addEventListener("input", () => {
      const q = cmdInput.value.trim().toLowerCase();
      cmdItems.forEach((li) => (li.style.display = li.textContent.toLowerCase().includes(q) ? "flex" : "none"));
    });
    cmdItems.forEach((li) => li.addEventListener("click", () => {
      const action = li.getAttribute("data-action") || "";
      closeCmd();
      if (action.startsWith("goto:")) { const t = document.querySelector(action.slice(5)); if (t) t.scrollIntoView({ behavior: "smooth" }); }
      else if (action === "theme") applyTheme(document.documentElement.getAttribute("data-theme") === "pearl" ? "aurora" : "pearl");
      else if (action === "sound") SoundFX.toggle();
      else if (action === "download") triggerDownload();
    }));
    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmd(); }
      else if (e.key === "Escape") closeCmd();
    });
  }

  function initScrollChoreography() {
    const progressFill = document.getElementById("top-progress-fill");
    const vaultPin = document.getElementById("vault-pin-stage");
    const vaultLeft = document.getElementById("vault-left");
    const vaultRight = document.getElementById("vault-right");
    const lockCore = document.getElementById("vault-lock-core");
    const ringOuter = document.getElementById("lock-ring-outer");
    const ringInner = document.getElementById("lock-ring-inner");
    const vaultStatusTxt = document.getElementById("vault-status-txt");
    const cascadePin = document.getElementById("cascade-pin-stage");
    const cascadeItems = document.querySelectorAll(".cascade-item");
    const shatterPin = document.getElementById("shatter-pin-stage");
    const shatterBridge = document.getElementById("shatter-bridge");
    const shatterCanvas = document.getElementById("shatter-canvas");
    const railwayPin = document.getElementById("railway-pin-stage");
    const trainEl = document.getElementById("nexus-train");
    const trackBed = document.getElementById("track-bed");
    const smokeCanvas = document.getElementById("train-smoke-canvas");
    const stations = document.querySelectorAll(".station");
    const finalePin = document.getElementById("finale-pin-stage");
    const railDots = document.querySelectorAll(".rail-dot");
    const chapterIds = ["hero", "act-vault", "act-cascade", "act-shatter", "act-railway", "download"];

    const smokePuffs = [];
    let trainProgress = 0;
    function spawnSmokePuff(chimneyX, chimneyY) {
      smokePuffs.push({
        x: chimneyX,
        y: chimneyY,
        vx: -1.1 - Math.random() * 1.4,
        vy: -0.9 - Math.random() * 0.9,
        r: 6 + Math.random() * 6,
        alpha: 0.72,
      });
    }
    function renderTrainSmoke() {
      if (smokeCanvas && trackBed) {
        const ctx = smokeCanvas.getContext("2d");
        const w = (smokeCanvas.width = trackBed.clientWidth);
        const h = (smokeCanvas.height = trackBed.clientHeight);
        ctx.clearRect(0, 0, w, h);
        for (let i = smokePuffs.length - 1; i >= 0; i--) {
          const p = smokePuffs[i];
          p.x += p.vx;
          p.y += p.vy;
          p.r += 0.35;
          p.alpha -= 0.015;
          if (p.alpha <= 0) { smokePuffs.splice(i, 1); continue; }
          const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
          grad.addColorStop(0, `rgba(255, 214, 160, ${p.alpha.toFixed(2)})`);
          grad.addColorStop(1, `rgba(192, 132, 252, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(renderTrainSmoke);
    }
    renderTrainSmoke();

    const posterImg = new Image();
    posterImg.src = "assets/hero_poster.jpg";
    const cols = 16, rows = 4;
    const shards = Array.from({ length: cols * rows }, (_, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      return { c, r, dx: (c / cols - 0.5) * 1.5 + (Math.random() - 0.5) * 0.45, dy: (r / rows - 0.5) * 1.6 + (Math.random() - 0.5) * 0.5, rot: (Math.random() - 0.5) * 4.2 };
    });

    function drawPosterShatter(progress) {
      if (!shatterCanvas || !shatterBridge) return;
      const ctx = shatterCanvas.getContext("2d");
      if (!ctx) return;
      const w = (shatterCanvas.width = shatterBridge.clientWidth);
      const h = (shatterCanvas.height = shatterBridge.clientHeight);
      ctx.clearRect(0, 0, w, h);
      const tileW = w / cols, tileH = h / rows;
      const burst = Math.sin(clamp01(progress) * Math.PI);
      shards.forEach((s) => {
        const cx = (s.c + 0.5) * tileW + s.dx * burst * w * 0.45;
        const cy = (s.r + 0.5) * tileH + s.dy * burst * h * 0.85;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(s.rot * burst);
        ctx.globalAlpha = 0.3 + 0.68 * (1 - burst * 0.45);
        if (posterImg.complete && posterImg.naturalWidth > 0) {
          ctx.drawImage(posterImg, (s.c / cols) * posterImg.naturalWidth, (s.r / rows) * posterImg.naturalHeight, posterImg.naturalWidth / cols, posterImg.naturalHeight / rows, -tileW * 0.46, -tileH * 0.46, tileW * 0.92, tileH * 0.92);
        } else {
          ctx.fillStyle = s.c % 2 === 0 ? "#c084fc" : "#5ce1e6";
          ctx.fillRect(-tileW * 0.42, -tileH * 0.42, tileW * 0.84, tileH * 0.84);
        }
        ctx.restore();
      });
    }
    posterImg.onload = () => drawPosterShatter(0);

    const halo = document.getElementById("cursor-halo");
    window.addEventListener("mousemove", (e) => { if (halo) { halo.style.left = e.clientX + "px"; halo.style.top = e.clientY + "px"; } });
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.transform = `perspective(950px) rotateX(${(-((e.clientY - r.top) / r.height - 0.5) * 3.5).toFixed(2)}deg) rotateY(${(((e.clientX - r.left) / r.width - 0.5) * 3.5).toFixed(2)}deg)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });

    document.querySelectorAll(".counter").forEach((el) => {
      const target = Number(el.getAttribute("data-target") || 0);
      const suffix = el.getAttribute("data-suffix") || "";
      if (!target) return;
      const start = performance.now();
      const step = (now) => {
        const p = clamp01((now - start) / 1400);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-US") + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    function updateChrome() {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      if (progressFill) progressFill.style.width = (clamp01(window.scrollY / maxScroll) * 100).toFixed(1) + "%";
      const vh = window.innerHeight || 900;
      let cur = 0;
      chapterIds.forEach((id, i) => {
        const sec = document.getElementById(id);
        if (sec && sec.getBoundingClientRect().top <= vh * 0.45) cur = i;
      });
      railDots.forEach((d, i) => d.classList.toggle("active", i === cur));
    }
    window.addEventListener("scroll", () => requestAnimationFrame(updateChrome), { passive: true });
    updateChrome();

    if (window.gsap && window.ScrollTrigger) {
      const gsap = window.gsap;
      const ScrollTrigger = window.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      gsap.from(".hero-anim", { y: 32, opacity: 0, duration: 0.85, stagger: 0.09, ease: "power3.out", clearProps: "transform" });

      let vaultSoundPlayed = false;
      if (vaultPin && vaultLeft && vaultRight && lockCore) {
        const vaultTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#act-vault",
            start: "top top",
            end: "+=2400",
            pin: vaultPin,
            scrub: 1.2,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (vaultStatusTxt) vaultStatusTxt.textContent = self.progress > 0.22 ? "UNLOCKED · OPENING VAULT" : "LOCKED · SCROLL TO UNLOCK";
              if (self.progress > 0.22 && !vaultSoundPlayed) {
                vaultSoundPlayed = true;
                SoundFX.playVaultDoorOpen();
              } else if (self.progress < 0.08) {
                vaultSoundPlayed = false;
              }
            },
          },
        });
        vaultTl
          .to(ringOuter, { rotation: 360, duration: 0.25, ease: "power2.inOut" }, 0)
          .to(ringInner, { rotation: -360, duration: 0.25, ease: "power2.inOut" }, 0)
          .to(".vault-bolt", { scaleX: 0, opacity: 0, duration: 0.15 }, 0.22)
          .to(lockCore, { scale: 0.4, opacity: 0, duration: 0.2 }, 0.26)
          .to(vaultLeft, { xPercent: -105, rotateY: 18, duration: 0.65, ease: "power2.inOut" }, 0.3)
          .to(vaultRight, { xPercent: 105, rotateY: -18, duration: 0.65, ease: "power2.inOut" }, 0.3);
      }

      if (cascadePin && cascadeItems.length) {
        const cascadeTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#act-cascade",
            start: "top top",
            end: "+=2200",
            pin: cascadePin,
            scrub: 1.1,
            anticipatePin: 1,
            onEnter: () => SoundFX.playCascadeWhoosh(),
          },
        });
        cascadeItems.forEach((item, idx) => {
          const lane = Number(item.getAttribute("data-lane") || 0);
          const fromX = lane === 0 ? -180 : lane === 2 ? 180 : 90;
          cascadeTl.fromTo(item, { x: fromX, y: -140, opacity: 0, scale: 0.86 }, { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "power3.out" }, idx * 0.14);
        });
      }

      if (shatterPin) {
        const shatterTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#shatter-pin-stage",
            start: "top top",
            end: "+=2200",
            pin: shatterPin,
            scrub: 1.1,
            anticipatePin: 1,
            onEnter: () => SoundFX.playShatterBurst(),
            onUpdate: (self) => drawPosterShatter(self.progress),
          },
        });
        shatterTl.fromTo("#studio-card", { y: 60, scale: 0.9, opacity: 0.15 }, { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.35);
      }

      gsap.utils.toArray("#bento .bento-card").forEach((card, idx) => {
        gsap.from(card, {
          y: 44, scale: 0.94, opacity: 0, duration: 0.7, delay: (idx % 3) * 0.08, ease: "power3.out",
          clearProps: "transform", scrollTrigger: { trigger: card, start: "top 88%", once: true },
        });
      });

      let lastStation = -1;
      let lastChugAt = 0;
      if (railwayPin && trainEl) {
        ScrollTrigger.create({
          trigger: "#act-railway",
          start: "top top",
          end: "+=2200",
          pin: railwayPin,
          scrub: 1.0,
          anticipatePin: 1,
          onEnter: () => SoundFX.playTrainWhistle(),
          onUpdate: (self) => {
            const trackW = trackBed ? trackBed.clientWidth : 900;
            const x = -220 + self.progress * (trackW + 60);
            trainEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;

            if (Math.abs(self.progress - trainProgress) > 0.004) {
              trainProgress = self.progress;
              spawnSmokePuff(x + 218, 42);
              const now = performance.now();
              if (now - lastChugAt > 190) {
                lastChugAt = now;
                SoundFX.playTrainChug();
              }
            }

            const activeIdx = Math.min(4, Math.floor(self.progress * 5));
            if (activeIdx !== lastStation && self.progress > 0.04) {
              lastStation = activeIdx;
              if (activeIdx === 2 || activeIdx === 4) SoundFX.playTrainWhistle();
            }
            stations.forEach((st, i) => st.classList.toggle("active", i <= activeIdx));
          },
        });
      }

      gsap.utils.toArray("#faq-list .faq-item").forEach((item, idx) => {
        gsap.from(item, {
          x: idx % 2 === 0 ? -48 : 48, opacity: 0, duration: 0.65, ease: "power3.out",
          clearProps: "transform", scrollTrigger: { trigger: item, start: "top 88%", once: true },
        });
      });

      if (finalePin) {
        const finaleTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#download",
            start: "top top",
            end: "+=1400",
            pin: finalePin,
            scrub: 1.0,
            anticipatePin: 1,
            onEnter: () => SoundFX.playFinalePortal(),
          },
        });
        finaleTl
          .fromTo("#download-monolith", { y: 50, scale: 0.92, opacity: 0.35 }, { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: "power3.out" }, 0)
          .to("#portal-rings .r1", { rotation: 180, duration: 1, ease: "none" }, 0)
          .to("#portal-rings .r2", { rotation: -220, duration: 1, ease: "none" }, 0)
          .to("#portal-rings .r3", { rotation: 260, duration: 1, ease: "none" }, 0)
          .fromTo("#dl-logo-pedestal", { scale: 0.78, rotate: -12 }, { scale: 1.06, rotate: 0, duration: 0.6, ease: "back.out(1.6)" }, 0.25);
      }
      return;
    }

    drawPosterShatter(0);
  }

  function initCanvasAndClock() {
    const canvas = document.getElementById("prism-canvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      let w = 0, h = 0;
      const pts = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.00025, vy: (Math.random() - 0.5) * 0.00025, r: 1.1 + Math.random() * 1.8 }));
      const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
      window.addEventListener("resize", resize);
      resize();
      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = document.documentElement.getAttribute("data-theme") === "pearl" ? "rgba(124,58,237,0.25)" : "rgba(255,197,109,0.35)";
        pts.forEach((p) => {
          p.x = (p.x + p.vx + 1) % 1; p.y = (p.y + p.vy + 1) % 1;
          ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); ctx.fill();
        });
        requestAnimationFrame(draw);
      };
      draw();
    }
    const timeEl = document.getElementById("footer-time");
    const yearEl = document.getElementById("f-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    if (timeEl) {
      const tick = () => {
        try {
          timeEl.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: cfg.timezone || "Asia/Colombo", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()) + " LKT";
        } catch (_) { timeEl.textContent = "LKT"; }
      };
      tick();
      setInterval(tick, 30000);
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    initLoader();
    initControls();
    initDownloads();
    initPcDemo();
    initGallery();
    initStudio();
    initFaqAndOverlays();
    initScrollChoreography();
    initCanvasAndClock();
    syncGistRelease();
  });
})();
