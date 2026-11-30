import { describe, expect, it } from "vitest";
import { assetManifest, isApproved } from "./assets";

describe("asset manifest", () => {
  const all = Object.entries(assetManifest.projects).flatMap(([slug, p]) => [p.icon, ...p.screenshots].map((e) => ({ slug, ...e })));

  it("approves nothing until Biswajit confirms permission", () => {
    expect(all.filter(isApproved)).toEqual([]);
  });

  it("hard-excludes every screenshot whose review found personal data", () => {
    const flagged = all.filter((e) => /personal data/i.test(e.review.value) && !/no personal data/i.test(e.review.value));
    expect(flagged.length).toBeGreaterThan(0);
    expect(flagged.every((e) => e.exclude === "personal-data")).toBe(true);
  });

  it("never treats App Store marketing images as raw device screens", () => {
    expect(all.filter((e) => e.file.startsWith("appstore-")).every((e) => "kind" in e && e.kind === "store")).toBe(true);
  });

  it("has GoZayaan's five listing images captioned and reviewed, awaiting permission", () => {
    const gz = assetManifest.projects.gozayaan.screenshots.filter((s) => s.kind === "store");
    expect(gz).toHaveLength(5);
    for (const s of gz) {
      expect(s.exclude).toBeUndefined();
      expect(s.caption.status).toBe("unverified");
      expect(s.review.value).toMatch(/no personal data/);
      expect(s.permission.status).toBe("missing");
    }
  });
});
