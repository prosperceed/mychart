import { describe, expect, it } from "vitest";
import { parseInline, parseMarkdown } from "./markdown";

describe("market markdown", () => {
  it("reads headings, paragraphs and bullet lists", () => {
    const blocks = parseMarkdown("## In brief\nA quiet week.\nMostly data.\n\n## What to watch\n- CPI on **Wednesday**\n- Fed speakers");
    expect(blocks.map((block) => block.kind)).toEqual(["heading", "paragraph", "heading", "list"]);
    expect(blocks[3]).toMatchObject({ kind: "list", items: [[{ text: "CPI on " }, { kind: "bold", text: "Wednesday" }], [{ text: "Fed speakers" }]] });
  });

  it("keeps only web links and shows other links as plain text", () => {
    expect(parseInline("[Reuters](https://www.reuters.com/markets)")).toEqual([{ kind: "link", text: "Reuters", url: "https://www.reuters.com/markets" }]);
    expect(parseInline("[click](javascript:alert(1))")[0]).toMatchObject({ kind: "text" });
  });
});
