import { z } from "zod";
import raw from "./assets.json";
import { StringClaim } from "./schema";

/**
 * Official app icons and screenshots. Permission and review are claims like any other: an asset
 * reaches production only when both are verified (see scripts/assets.mjs, which enforces the same
 * rule on the files themselves).
 */
const Entry = z.object({ file: z.string().regex(/^[a-z0-9-]+\.(png|jpe?g|webp|heic)$/i), permission: StringClaim, review: StringClaim });

export const AssetManifestSchema = z.object({
  projects: z.record(
    z.string(),
    z.object({
      source: StringClaim,
      icon: Entry,
      screenshots: z.array(Entry.extend({ kind: z.enum(["home", "feature"]), caption: StringClaim })),
    }),
  ),
});

export type AssetManifest = z.infer<typeof AssetManifestSchema>;
export const assetManifest: AssetManifest = AssetManifestSchema.parse(raw);
export const isApproved = (e: { permission: { status: string }; review: { status: string } }) =>
  e.permission.status === "verified" && e.review.status === "verified";
