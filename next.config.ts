import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  // The local test stack serves the CDN files from a private address, which
  // the image optimizer refuses unless told otherwise.
  const servesLocalCDN = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    // Stops next dev writing AGENTS.md and CLAUDE.md into the repo root.
    agentRules: false,
    // output: 'standalone',
    // The video list became part of the party search; the query, such as
    // ?raid=, passes through to the destination.
    async redirects() {
      return [
        { source: "/video-analysis", destination: "/party", permanent: true },
      ];
    },
    images: {
      dangerouslyAllowLocalIP: servesLocalCDN,
      remotePatterns: [
        {
          protocol: "https",
          hostname: "twauaebyyujvvvusbrwe.supabase.co",
          pathname: "/storage/v1/object/public/**",
        },
        {
          protocol: "https",
          hostname: "img.youtube.com",
          pathname: "/vi/**",
        },
        ...(servesLocalCDN
          ? [new URL(`${process.env.NEXT_PUBLIC_CDN_URL}/**`)]
          : []),
      ],
    },
  };
}
