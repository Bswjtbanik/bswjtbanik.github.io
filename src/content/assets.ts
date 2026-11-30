import { z } from "zod";
import raw from "./assets.json";
import { StringClaim } from "./schema";

/**
 * Official app icons and screenshots. Permission and review are claims like any other: an asset
 * reaches production only when both are verified (see scripts/assets.mjs, which enforces the same
 * rule on the files themselves).
 */
const Entry = z.object({
  file: z.string().regex(/^[a-z0-9-]+\.(png|jpe?g|webp|heic)$/i),
  /** Content hash of the original; a changed file resets its review (see fetch-app-assets.ts). */
  sha256: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  permission: StringClaim,
  review: StringClaim,
  /** Hard stop: never published, whatever the claims say (e.g. visible personal data). */
  exclude: z.enum(["personal-data"]).optional(),
});
/**
 * home / feature: raw app screens, shown inside the device frame.
 * store: App Store marketing images (they carry their own frames and headlines), shown unmodified
 * in a separate gallery — never placed inside a device frame.
 */
export const ShotKind = z.enum(["home", "feature", "store"]);

export const AssetManifestSchema = z.object({
  projects: z.record(
    z.string(),
    z.object({
      /** Provenance of App Store assets, written by scripts/fetch-app-assets.ts. Not rendered. */
      store: z
        .object({
          id: z.number(),
          url: z.url(),
          name: z.string(),
          developer: z.string(),
          bundleId: z.string(),
          storefront: z.string(),
          version: z.string(),
          retrieved: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          icon: z.object({ file: z.string(), width: z.number(), height: z.number() }).nullable(),
          screenshots: z.number(),
        })
        .optional(),
      source: StringClaim,
      icon: Entry,
      screenshots: z.array(Entry.extend({ kind: ShotKind, caption: StringClaim })),
    }),
  ),
});

export type AssetManifest = z.infer<typeof AssetManifestSchema>;
export const assetManifest: AssetManifest = AssetManifestSchema.parse(raw);
export const isApproved = (e: { permission: { status: string }; review: { status: string }; exclude?: string }) =>
  !e.exclude && e.permission.status === "verified" && e.review.status === "verified";
