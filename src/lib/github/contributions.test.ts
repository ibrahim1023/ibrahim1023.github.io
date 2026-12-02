import { expect, test } from "vitest";
import { parseContributions } from "./contributions";

const section = (body: string) => `<!-- PRS:START -->\n${body}\n<!-- PRS:END -->`;
const row = "- [Merged] [#42](https://github.com/example/engine/pull/42) fix: preserve output in `example/engine`";

test("reads only the CI block and deduplicates valid external PR links", () => {
  const items = parseContributions(`${row}\n${section(`${row}\n${row}\n- [Open] [#5](https://github.com/example/runtime/pull/5) fix: restore work in \`example/runtime\``)}`);
  expect(items).toEqual([
    { number: 42, status: "Merged", repository: "example/engine", title: "fix: preserve output", url: "https://github.com/example/engine/pull/42" },
    { number: 5, status: "Open", repository: "example/runtime", title: "fix: restore work", url: "https://github.com/example/runtime/pull/5" },
  ]);
});

test("rejects invalid sources and mismatched PR identities", () => {
  expect(() => parseContributions(row)).toThrow();
  expect(() => parseContributions(section(row.replace("https://github.com", "https://example.com")))).toThrow();
  expect(() => parseContributions(section(row.replace("[#42]", "[#43]")))).toThrow();
  expect(() => parseContributions(section(row.replace("`example/engine`", "`other/engine`")))).toThrow();
});

test("retains an explicitly empty CI result and caps the list at six", () => {
  expect(parseContributions(section("- No pull requests found."))).toEqual([]);
  const rows = Array.from({ length: 10 }, (_, index) => row.replaceAll("42", String(index + 1)));
  expect(parseContributions(section(rows.join("\n")))).toHaveLength(6);
});
