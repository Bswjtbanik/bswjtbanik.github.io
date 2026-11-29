import type { Claim } from "./schema";

/**
 * Preview mode shows unverified + placeholder content (local `pnpm dev`, or a local
 * build with CONTENT_PREVIEW=1). The GitHub Pages deploy never sets it.
 */
export const isContentPreview =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_CONTENT_PREVIEW === "1";

export function isPublishable<T>(c: Claim<T>): boolean {
  return c.status === "verified" || isContentPreview;
}

/** Returns the claim value if it may be shown in this build, otherwise undefined. */
export function show<T>(c: Claim<T>): T | undefined {
  return isPublishable(c) ? c.value : undefined;
}

export function publishable<T>(claims: Claim<T>[]): Claim<T>[] {
  return claims.filter(isPublishable);
}
