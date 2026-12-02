import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  return {
    // Stops next dev writing AGENTS.md and CLAUDE.md into the repo root.
    agentRules: false,
    // The build is a folder of static files for nginx. The dev server stays a
    // server, so a dynamic route answers any id there.
    output: phase === PHASE_PRODUCTION_BUILD ? "export" : undefined,
    // A static build has no image optimizer.
    images: { unoptimized: true },
  };
}
