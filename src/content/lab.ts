import { z } from "zod";
import { LabItemSchema, type LabItem } from "./schema";

/** Public repositories and experiments. None provided yet — preview-only placeholders. */
export const labItems: LabItem[] = z.array(LabItemSchema).parse([
  {
    kind: "github",
    title: { value: "[Public repository]", status: "missing", note: "Which public GitHub repos should be featured?" },
    summary: { value: "[What it is and why it is interesting]", status: "missing" },
    url: { value: "[https://github.com/Bswjtbanik/…]", status: "missing" },
    tags: ["Swift"],
  },
  {
    kind: "experiment",
    title: { value: "[Technical experiment]", status: "missing", note: "Any prototypes, talks or spikes you can share?" },
    summary: { value: "[One-paragraph summary]", status: "missing" },
    url: { value: "[Link]", status: "missing" },
    tags: ["SwiftUI"],
  },
]);
