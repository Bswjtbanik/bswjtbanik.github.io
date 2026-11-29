import type { Metadata } from "next";
import { EngineeringOS } from "@/prototypes/engineering-os/engineering-os";

export const metadata: Metadata = { title: "Concept B — Engineering OS" };

export default function Page() {
  return <EngineeringOS />;
}
