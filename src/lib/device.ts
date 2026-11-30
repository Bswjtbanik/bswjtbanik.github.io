import { aspectOf } from "@/components/device/media";
import type { DeviceProject } from "@/components/device/screens";
import type { PublicProject } from "@/content/public";

/** Everything a device frame needs about a project; safe to pass to client components. */
export const toDevice = (p: PublicProject): DeviceProject => ({
  slug: p.slug,
  domain: p.domain,
  accent: p.accent,
  name: p.name.text,
  shots: p.assets.shots,
});

/** Frame proportion for a project: its first screenshot's, or the default for wireframes. */
export const deviceAspect = (d: DeviceProject) => aspectOf(d.shots?.[0]);
