import type { NextConfig } from 'next'

// The FastAPI backend lives in api/index.py. On Vercel it runs as a Python
// function and vercel.json routes /api/* to it. Locally, Next proxies /api/*
// to uvicorn on :8000 so the browser only ever talks to one origin.
const API_ORIGIN = process.env.API_ORIGIN ?? 'http://127.0.0.1:8000'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    if (process.env.NODE_ENV === 'production' && !process.env.API_ORIGIN) return []
    return [{ source: '/api/:path*', destination: `${API_ORIGIN}/api/:path*` }]
  },
}

export default nextConfig
