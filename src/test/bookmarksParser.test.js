import { describe, expect, it } from "vitest";
import { parseBookmarksHtml } from "../utils/bookmarksParser";

const SAMPLE_HTML = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
    <DT><H3>Barra de marcadores</H3>
    <DL><p>
        <DT><H3>Desarrollo</H3>
        <DL><p>
            <DT><A HREF="https://react.dev">React</A>
            <DT><A HREF="chrome://settings">Ajustes</A>
        </DL><p>
        <DT><H3>IA</H3>
        <DL><p>
            <DT><A HREF="https://chatgpt.com">ChatGPT</A>
            <DT><A HREF="https://claude.ai">Claude</A>
        </DL><p>
    </DL><p>
</DL><p>`;

describe("bookmarksParser", () => {
  it("parses folders into category groups and filters non-HTTP URLs", () => {
    const groups = parseBookmarksHtml(SAMPLE_HTML);
    expect(groups).toHaveLength(2);
    expect(groups[0].folderName).toBe("Desarrollo");
    expect(groups[0].links).toHaveLength(1);
    expect(groups[0].links[0]).toMatchObject({
      name: "React",
      url: "https://react.dev",
      selected: true,
    });

    expect(groups[1].folderName).toBe("IA");
    expect(groups[1].links).toHaveLength(2);
  });

  it("returns empty array for invalid or empty input", () => {
    expect(parseBookmarksHtml("")).toEqual([]);
    expect(parseBookmarksHtml(null)).toEqual([]);
  });
});
