import { expect, test } from "vitest";
import { wikiDocHref } from "./wiki-link";

// The wiki tools give a document's path and no address, so without this a link
// Arona writes to a document would open a page that does not exist.
test("a document path becomes the document's page", () => {
  expect(wikiDocHref("raids/binah.md")).toBe("/guide/raids/binah");
});

// A web source or a page of this site must open as written.
test("an address, a site path and an anchor are left alone", () => {
  expect(wikiDocHref("https://example.com/a.md")).toBeNull();
  expect(wikiDocHref("/party")).toBeNull();
  expect(wikiDocHref("#top")).toBeNull();
});
