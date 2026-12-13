import { resolve } from 'node:path';

import type { NextConfig } from 'next';

// Security headers (web-app-security skill, section 2). The browser only talks to our
// own site. Next.js needs inline scripts and styles; eval is allowed in development only.
const isDev = process.env.NODE_ENV !== 'production';
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // Trace files from this folder, not the repo root. Vercel turns traced paths into
  // function names, and the repo's "Week 6 Coding Challenge" folder has spaces,
  // which function names can't contain.
  outputFileTracingRoot: resolve('.'),
  // The chat route reads the system prompt from prompts/ at runtime.
  outputFileTracingIncludes: { '/api/chat': ['./prompts/**/*'] },
  agentRules: false,
  poweredByHeader: false,
};

export default nextConfig;
