"use client";

import { FlowDiagram } from "./flow-diagram";
import { topicById } from "./registry";
import { TestPyramid } from "./test-pyramid";
import { TokenRefreshViz } from "./token-refresh";

/** Renders any registered engineering topic by id. Used on the homepage, in the Lab and in MDX. */
export function Diagram({ id, stacked = false, accent }: { id: string; stacked?: boolean; accent?: string }) {
  const t = topicById(id);
  if (!t) return null;
  if (t.kind === "token-refresh")
    return (
      <div className="rounded-3xl border border-line bg-surface-1 p-5 sm:p-8">
        <TokenRefreshViz />
      </div>
    );
  if (t.kind === "test-pyramid") return <TestPyramid accent={accent} stacked={stacked} />;
  return <FlowDiagram spec={t.spec!} stacked={stacked} accent={accent} label={t.title} />;
}
