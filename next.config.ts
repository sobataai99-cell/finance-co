import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* cacheComponents dimatikan: aplikasi data ini memakai tanggal hari ini
     dan saldo database, jadi halamannya dirender saat diminta (force-dynamic). */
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
