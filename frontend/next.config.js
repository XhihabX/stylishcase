/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for cPanel shared hosting
  output: 'export',

  // Required for static export — avoids broken asset paths
  trailingSlash: true,

  // Disable image optimization (not supported in static export)
  images: {
    unoptimized: true,
  },

  // TypeScript strict mode
  typescript: {
    ignoreBuildErrors: false,
  },

  // ESLint during build
  eslint: {
    ignoreDuringBuilds: false,
  },
};

module.exports = nextConfig;
