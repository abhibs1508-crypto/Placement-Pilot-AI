import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Pin the Turbopack workspace root to this project directory so it does
  // not traverse upward and encounter access-denied system folders.
  turbopack: {
    root: path.resolve(__dirname),
  },
  async headers() {
    return [
      {
        /**
         * Apply to ALL routes by default.
         * COOP same-origin-allow-popups is the minimum relaxation needed
         * for Firebase's signInWithPopup to detect popup closure via
         * window.closed without browser warnings.
         *
         * SECURITY NOTE:
         *   - `same-origin` (the Next.js default) blocks cross-origin
         *     window references entirely, which causes the innocuous
         *     "COOP policy would block window.closed" console warning.
         *   - `same-origin-allow-popups` retains the cross-origin
         *     isolation for navigations while allowing the opener to
         *     retain a reference to windows it opened itself (the OAuth
         *     popup).  This is the Google-recommended setting for apps
         *     using signInWithPopup.
         *   - We do NOT set `cross-origin-embedder-policy: require-corp`
         *     here because that would require all sub-resources to opt-in,
         *     which would break third-party assets.
         */
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
