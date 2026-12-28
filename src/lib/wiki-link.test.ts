import { expect, test } from "vitest";
import { linkWikiDocs } from "./wiki-link";

// The answer is not told how to write a document link, so each way it names a
// document must open that document's page.
test("a document path opens its page however the answer wrote it", () => {
  expect(linkWikiDocs("<open-link>guides/beginner.md</open-link>")).toBe(
    "<open-link>/guide/guides/beginner</open-link>",
  );
  expect(linkWikiDocs("[입문](guides/beginner.md)")).toBe(
    "[입문](/guide/guides/beginner)",
  );
  expect(linkWikiDocs("입문 (guides/beginner.md)와 `glossary.md`")).toBe(
    "입문 ([guides/beginner.md](/guide/guides/beginner))와 [glossary.md](/guide/glossary)",
  );
});

// A web address that ends in .md and a code block are not document paths.
test("a web address and a code block are left alone", () => {
  const text = "https://example.com/a/b.md\n```\nraids/binah.md\n```";
  expect(linkWikiDocs(text)).toBe(text);
});
