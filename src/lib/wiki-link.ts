// A wiki document path such as "raids/binah.md", with what stands before it
// when it is already the target of a link or the text of one.
const DOC_PATH =
  /(\]\(|<open-link>\s*|\[)?(?<![\w./:-])(`?)((?:[\w-]+\/)*[\w-]+)\.md\2(?![\w/-])/g;

/**
 * The answer with every wiki document path turned into a link to that
 * document's page on this site. The wiki tools name a document by its path
 * and give no address, and the answer may write the path as a link target or
 * as plain text. `base` is put before the page path where the link must work
 * outside this site.
 */
export function linkWikiDocs(markdown: string, base = ""): string {
  return markdown
    .split(/(```[\s\S]*?```)/g)
    .map((part, i) =>
      i % 2 === 1 ? part : part.replace(DOC_PATH, toLink(base)),
    )
    .join("");
}

function toLink(base: string) {
  return (
    match: string,
    before: string | undefined,
    _tick: string,
    doc: string,
  ) => {
    if (before === "[") return match;
    const page = `${base}/guide/${doc}`;
    return before ? `${before}${page}` : `[${doc}.md](${page})`;
  };
}
