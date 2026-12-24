import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Izinkan akses dev dari 127.0.0.1 agar HMR tidak diblokir (hanya berpengaruh saat `next dev`).
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
