import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `next dev` and `next build` both write to `.next` by default, so running a
  // build while a dev server is up wipes the dev artifacts underneath it and
  // every route starts returning 500 until the dev server is restarted.
  // Setting NEXT_DIST_DIR sends a build to its own folder instead — that is what
  // `npm run build:check` does. Unset (Vercel, `npm run build`) it stays `.next`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [
      // Fallback poster for YouTube video items that don't ship a custom
      // local thumbnail (VerticalYouTube.tsx, VerticalVideoGallery.tsx).
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/vi/**",
      },
    ],
  },
};

export default nextConfig;
