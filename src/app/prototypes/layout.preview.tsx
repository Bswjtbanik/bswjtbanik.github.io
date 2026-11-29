import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PreviewBanner } from "@/components/content/claim";
import { isContentPreview } from "@/content/visibility";
import { PrototypeSwitcher } from "@/prototypes/shared/prototype-switcher";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Design-exploration routes. Never part of a production build; removed after the visual gate. */
export default function PrototypesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isContentPreview) notFound();
  return (
    <>
      {children}
      <PrototypeSwitcher />
      <PreviewBanner />
    </>
  );
}
