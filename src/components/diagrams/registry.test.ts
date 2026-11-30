import { describe, expect, it } from "vitest";
import { tokenize } from "@/components/code/swift";
import { referenceArchitectures } from "./reference-architectures";
import { topics } from "./registry";

describe("engineering topics", () => {
  it("covers the eight requested topics with unique ids and files", () => {
    expect(topics).toHaveLength(8);
    expect(new Set(topics.map((t) => t.id)).size).toBe(8);
    expect(new Set(topics.map((t) => t.file)).size).toBe(8);
  });

  it("flow diagrams only reference nodes that exist, inside the canvas", () => {
    for (const t of topics.filter((x) => x.kind === "flow")) {
      const ids = new Set(t.spec!.nodes.map((n) => n.id));
      for (const s of t.spec!.steps) expect(ids.has(s.from) && ids.has(s.to), `${t.id}: ${s.from}→${s.to}`).toBe(true);
      for (const [a, b] of t.spec!.edges ?? []) expect(ids.has(a) && ids.has(b)).toBe(true);
      for (const n of t.spec!.nodes) expect(n.x >= 5 && n.x <= 95 && n.y >= 5 && n.y <= 95, `${t.id}/${n.id}`).toBe(true);
    }
  });

  it("source samples tokenize losslessly", () => {
    for (const t of topics) expect(tokenize(t.code, t.language).map((x) => x.text).join("")).toBe(t.code);
  });
});

describe("case-study reference architectures", () => {
  it("cover every domain with valid, in-canvas flows", () => {
    expect(Object.keys(referenceArchitectures).sort()).toEqual(["banking", "lending", "payments", "remittance", "travel"]);
    for (const [domain, { spec }] of Object.entries(referenceArchitectures)) {
      const ids = new Set(spec.nodes.map((n) => n.id));
      for (const s of spec.steps) expect(ids.has(s.from) && ids.has(s.to), `${domain}: ${s.from}→${s.to}`).toBe(true);
      for (const n of spec.nodes) expect(n.x >= 5 && n.x <= 95 && n.y >= 5 && n.y <= 95).toBe(true);
    }
  });
});
