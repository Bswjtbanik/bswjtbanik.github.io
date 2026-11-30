import { describe, expect, it } from "vitest";
import { tokenizeSwift } from "./swift";

describe("tokenizeSwift", () => {
  it("round-trips the source exactly", () => {
    const src =
      'actor Store {\n  func load() async throws -> [Item] { try await api.get("items", 42) } // ok\n}';
    expect(
      tokenizeSwift(src)
        .map((t) => t.text)
        .join(""),
    ).toBe(src);
  });

  it("classifies the main token kinds", () => {
    const kinds = Object.fromEntries(
      tokenizeSwift('@MainActor let x: Int = 1 // c\nrun("s")').map((t) => [
        t.text,
        t.kind,
      ]),
    );
    expect(kinds["@MainActor"]).toBe("attr");
    expect(kinds["let"]).toBe("keyword");
    expect(kinds["Int"]).toBe("type");
    expect(kinds["1"]).toBe("number");
    expect(kinds["// c"]).toBe("comment");
    expect(kinds["run"]).toBe("func");
    expect(kinds['"s"']).toBe("string");
  });
});
