/**
 * `output: "export"` refuses a dynamic route whose generateStaticParams returns nothing. While no
 * entries are publishable (e.g. nothing verified yet) we emit one placeholder slug whose page calls
 * notFound(), so the build succeeds and produces only a not-found page for it. It is excluded from
 * the sitemap.
 */
export const PLACEHOLDER_SLUG = "_";

export function staticSlugs(items: { slug: string }[]) {
  return items.length ? items.map(({ slug }) => ({ slug })) : [{ slug: PLACEHOLDER_SLUG }];
}
