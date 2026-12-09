/** @type {import('next').NextConfig} */

const nextConfig = {

  typescript: {
    ignoreBuildErrors: true,
  },

  images: {
    unoptimized: true,
  },

  outputFileTracingIncludes: {
    '/api/schedule/generate': [
      './generated/scheduler-worker.cjs',
    ],
  },

}

export default nextConfig
