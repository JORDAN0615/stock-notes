import type { NextConfig } from 'next'
// @ts-expect-error next-pwa lacks type declarations
import withPWA from 'next-pwa'

const nextConfig: NextConfig = {
  turbopack: {},
}

export default withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
})(nextConfig)
