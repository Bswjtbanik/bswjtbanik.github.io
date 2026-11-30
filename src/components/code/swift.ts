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

/** Minimal YAML highlighting: comments, keys, strings and scalars. */
export function tokenizeYaml(src: string): Token[] {
  const out: Token[] = [];
  const re = /(#[^\n]*)|("[^"\n]*"|'[^'\n]*')|^(\s*-?\s*)([\w.-]+)(:)|(\b\d+\b)|(\s+)|([^\s#"']+)/gm;
  for (const m of src.matchAll(re)) {
    const [, comment, str, indent, key, colon, num, ws, other] = m;
    if (comment) out.push({ kind: "comment", text: comment });
    else if (str) out.push({ kind: "string", text: str });
    else if (key !== undefined) {
      if (indent) out.push({ kind: "plain", text: indent });
      out.push({ kind: "keyword", text: key }, { kind: "plain", text: colon });
    } else if (num) out.push({ kind: "number", text: num });
    else out.push({ kind: "plain", text: ws ?? other ?? "" });
  }
  return out;
}

export const tokenize = (src: string, language: "swift" | "yaml" = "swift") =>
  language === "yaml" ? tokenizeYaml(src) : tokenizeSwift(src);
