import { z } from "zod";
import { ArticleSchema, type ArticleMeta } from "../schema";

/**
 * Article registry. Bodies live next to this file as `<slug>.mdx`.
 * An article is published only when its status is `verified` (written or approved by Biswajit).
 */
export const articles: ArticleMeta[] = z.array(ArticleSchema).parse([
  {
    slug: "coalescing-token-refresh",
    title: "One refresh for many requests: coalescing token refresh with a Swift actor",
    dek: "When five screens hit an expired token at once, you want exactly one refresh — and no races. Actors make that small.",
    date: "[Publication date]",
    tags: ["Swift Concurrency", "Networking", "Security"],
    status: "missing",
    note: "Layout sample drafted by Claude — not written by Biswajit. Replace with a real article or rewrite and approve.",
  },
]);

export const loadArticle = (slug: string) => import(`./posts/${slug}.mdx`);
