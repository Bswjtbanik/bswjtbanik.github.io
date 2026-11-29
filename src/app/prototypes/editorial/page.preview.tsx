import type { Metadata } from "next";
import { Editorial } from "@/prototypes/editorial/editorial";

export const metadata: Metadata = { title: "Concept C — Editorial Minimalism" };

export default function Page() {
  return <Editorial />;
}
