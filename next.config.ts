import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  
  // Production optimizations
  reactStrictMode: true,
  
  // Disable Next.js telemetry
  telemetry: {
    disabled: true,
  },
  
  // Image optimization
  images: {
    domains: ['localhost', 'res.cloudinary.com'], // Add your image hosting domains
  },
};

export default nextConfig;
