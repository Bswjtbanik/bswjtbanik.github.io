import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { IPhone } from "@/components/device/iphone";

export const metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main id="main" className="mx-auto grid min-h-[100svh] max-w-[1400px] items-center gap-12 px-5 pt-28 pb-20 sm:px-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="type-eyebrow">Error 404</p>
        <h1 className="type-display mt-5 text-[clamp(3rem,9vw,8rem)]">
          Lost in <span className="text-fg-subtle">navigation.</span>
        </h1>
        <p className="mt-6 max-w-md text-lg text-fg-muted">
          This screen isn&apos;t in the navigation stack. The coordinator suggests heading back to the root.
        </p>
        <Link href="/" className="mt-10 inline-flex items-center gap-2 rounded-full bg-accent-fill px-6 py-3.5 font-medium text-accent-fg">
          <ArrowLeft size={16} aria-hidden /> Pop to root
        </Link>
      </div>
      <div className="flex justify-center lg:col-span-5">
        <IPhone width="clamp(200px, 50vw, 280px)" label="Empty screen illustration">
          <div className="flex h-full flex-col items-center justify-center gap-[1em] bg-black px-[2em] text-center text-white">
            <span className="font-mono text-[3.4em] font-semibold tracking-tight">404</span>
            <span className="text-[1.1em] text-[#8e8e93]">fatalError(&quot;Route not found&quot;)</span>
          </div>
        </IPhone>
      </div>
    </main>
  );
}
