import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@reviewkit/db'],
}

export default nextConfig
