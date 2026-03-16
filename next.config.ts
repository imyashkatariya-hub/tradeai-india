import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow dev origins for local development only
  ...(process.env.NODE_ENV === 'development' && {
    allowedDevOrigins: ["127.0.0.1", "localhost", "192.168.2.42"],
  }),
};

export default nextConfig;
