/**
 * This site's page for a wiki document, from the path the wiki tools give
 * (e.g. "raids/binah.md"). Null when the link is not a document path: an
 * address with a scheme, a path of this site or an anchor.
 */
export function wikiDocHref(path: string): string | null {
  if (/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(path)) return null;
  const clean = path.replace(/\/+$/, "").replace(/\.md$/, "");
  return clean ? `/guide/${clean}` : null;
}
