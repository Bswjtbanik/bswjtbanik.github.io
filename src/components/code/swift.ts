/**
 * Tiny Swift tokenizer for decorative/illustrative snippets. Deliberately dependency-free so the
 * hero ships without a syntax-highlighting runtime. (Phase 5's Playground uses Shiki at build time.)
 */
export type TokenKind =
  | "keyword"
  | "type"
  | "func"
  | "string"
  | "number"
  | "comment"
  | "attr"
  | "plain";
export type Token = { kind: TokenKind; text: string };

const KEYWORDS = new Set(
  "actor async await break case catch class default defer do else enum extension false fileprivate for func guard if import in init inout internal let nil private protocol public return self Self static struct switch throw throws true try var where while some any final override weak lazy".split(
    " ",
  ),
);

const RE =
  /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(@\w+)|(\b\d[\d_.]*\b)|(\b[A-Z][A-Za-z0-9_]*\b)|(\b[a-z_][A-Za-z0-9_]*\b)(?=\s*\()|(\b[a-z_][A-Za-z0-9_]*\b)|(\s+)|([^\w\s])/g;

export function tokenizeSwift(src: string): Token[] {
  const out: Token[] = [];
  for (const m of src.matchAll(RE)) {
    const [text, comment, str, attr, num, type, call, ident] = m;
    let kind: TokenKind = "plain";
    if (comment) kind = "comment";
    else if (str) kind = "string";
    else if (attr) kind = "attr";
    else if (num) kind = "number";
    else if (type) kind = "type";
    else if (call) kind = KEYWORDS.has(call) ? "keyword" : "func";
    else if (ident) kind = KEYWORDS.has(ident) ? "keyword" : "plain";
    const prev = out[out.length - 1];
    if (prev && prev.kind === kind && kind === "plain") prev.text += text;
    else out.push({ kind, text });
  }
  return out;
}

export const tokenColor: Record<TokenKind, string> = {
  keyword: "var(--code-keyword)",
  type: "var(--code-type)",
  func: "var(--code-func)",
  string: "var(--code-string)",
  number: "var(--code-number)",
  comment: "var(--code-comment)",
  attr: "var(--code-keyword)",
  plain: "var(--code-plain)",
};
