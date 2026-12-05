import { resolve } from 'node:path';

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
