import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { projects as raw } from "@/content/projects";

const projects = raw.map((p) => ({ slug: p.slug, domain: p.domain, accent: p.accent, name: p.name.value }));
import { IPhone } from "./iphone";
import { ProjectScreen, onAccent } from "./screens";

const contrast = (hex: string, text: string) => {
  const lum = (h: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [a, b] = [lum(hex), lum(text === "#000" ? "#000000" : "#ffffff")].sort(
    (x, y) => y - x,
  );
  return (a + 0.05) / (b + 0.05);
};

describe("illustrative screens", () => {
  it("text on every project accent meets WCAG AA", () => {
    for (const p of projects)
      expect(contrast(p.accent, onAccent(p.accent))).toBeGreaterThanOrEqual(
        4.5,
      );
  });

  it("renders every project × variant without throwing", () => {
    for (const p of projects)
      for (const v of [0, 1, 2]) {
        const { unmount } = render(<ProjectScreen project={p} variant={v} />);
        unmount();
      }
  });

  it("exposes the device as a labelled image", () => {
    render(
      <IPhone label="Illustrative travel screen">
        <ProjectScreen project={projects[0]} />
      </IPhone>,
    );
    expect(
      screen.getByRole("img", { name: "Illustrative travel screen" }),
    ).toBeTruthy();
  });
});
