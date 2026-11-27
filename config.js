/**
 * NEXUS AI Official Website — Live Gist Sync Configuration
 * Created by mrhansamala
 *
 * The website automatically fetches the latest `download_url`, `latest_version`,
 * and `changelog` directly from your live GitHub Gist!
 */
window.NEXUS_RELEASE_CONFIG = {
  appName: "NEXUS AI",
  creator: "mrhansamala",
  // Always-latest raw Gist URL (automatically reflects every Gist edit):
  gistLiveUrl: "https://gist.githubusercontent.com/mr-hansamala/79cf0b5b41e61989a6550272df5a08f7/raw/nexus_ai_pc.json",
  // Backup pinned Gist URL:
  gistFallbackUrl: "https://gist.githubusercontent.com/mr-hansamala/79cf0b5b41e61989a6550272df5a08f7/raw/f6b4a3333afbbb8f893509f623b3b76d64198dc6/nexus_ai_pc.json",
  // Fallback direct EXE link if visitor is offline/blocked from Gist:
  fallbackVersion: "1.0.1",
  fallbackDownloadUrl: "https://github.com/mr-hansamala/Nexus_AI/releases/download/nexus/NEXUS_AI.exe",
  fallbackChangelog: [
    "3D Glassmorphism UI + Smooth Cinematic Motion",
    "Always-on 'Nexus' Wake-Word Auto-Open",
    "Stereo Sound Unlimited Video & Live Preview",
  ],
  location: "Sri Lanka",
  timezone: "Asia/Colombo",
};
