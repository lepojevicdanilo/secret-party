/** @type {import('next').NextConfig} */

const nextConfig = {
  env: { NEXT_PUBLIC_DEPLOYMENT_ENV: process.env.VERCEL_ENV || "" },
  allowedDevOrigins: [
    "192.168.0.11",
    "localhost"
  ]
};

export default nextConfig;