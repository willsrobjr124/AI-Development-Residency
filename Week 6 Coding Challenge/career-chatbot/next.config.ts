import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The chat route reads the system prompt from prompts/ at runtime.
  outputFileTracingIncludes: { '/api/chat': ['./prompts/**/*'] },
  agentRules: false,
  poweredByHeader: false,
};

export default nextConfig;
