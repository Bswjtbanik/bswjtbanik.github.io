import type { MetadataRoute } from "next";
import { publicArticles, publicProjects } from "@/content/public";

export const dynamic = "force-static";

const base = "https://bswjtbanik.github.io";

/** Only routes with publishable content are listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  const projects = publicProjects();
  const articles = publicArticles().filter((a) => a.status === "verified");
  return [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/lab/`, priority: 0.8 },
    ...(projects.length ? [{ url: `${base}/work/`, priority: 0.9 }] : []),
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}/`, priority: 0.8 })),
    ...(articles.length ? [{ url: `${base}/writing/`, priority: 0.6 }] : []),
    ...articles.map((a) => ({ url: `${base}/writing/${a.slug}/`, priority: 0.6 })),
  ];
}
