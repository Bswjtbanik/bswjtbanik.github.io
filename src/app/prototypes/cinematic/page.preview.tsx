import type { Metadata } from "next";
import { Cinematic } from "@/prototypes/cinematic/cinematic";

export const metadata: Metadata = { title: "Concept A — Apple Cinematic" };

export default function Page() {
  return <Cinematic />;
}
