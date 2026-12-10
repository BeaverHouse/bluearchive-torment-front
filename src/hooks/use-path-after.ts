"use client";

import { usePathname } from "next/navigation";

/**
 * The address's segments after `base`. The static build prerenders one
 * placeholder page for each dynamic route and the server answers every address
 * under it with that page, so a page reads its id from the address and never
 * from the route's params.
 */
export function usePathAfter(base: string): string[] {
  return usePathname()
    .slice(base.length)
    .split("/")
    .filter(Boolean)
    .map(decodeURIComponent);
}
