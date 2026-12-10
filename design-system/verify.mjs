import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(
  await readFile(resolve(root, "design-system/manifest.json"), "utf8"),
);
const failures = [];
// What one system alone forbids outside its own files, as its system.json lists.
const systemRules = (manifest.rules ?? []).map(({ pattern, message }) => [
  new RegExp(pattern),
  message,
]);

const iconBypass = {
  web: [
    /\bAddButton\b/,
    /<Button\b[^>]*\bsize=["']icon(?:-\w+)?["']/,
    /<IconButton\b[^>]*\b(?:variant|size|style|className)=/,
  ],
  flutter: [
    /\b(?:TcAddButton|TcCollectionIcon|TcIconTone)\b/,
    /\b(?:IconButton|BackButton|CloseButton)(?:\.\w+)?\s*\(/,
    /\bPopupMenuButton(?:<[^>]+>)?\s*\(/,
  ],
};

// docs/layout.md: screens are built from the templates, so the parts a
// template arranges are not used on their own.
const layoutBypass = {
  web: [
    [
      /design-system\/components\/common\/PageHeader\b|\btc-page\b/,
      "build the screen from Page or CollectionPage.",
    ],
    [/\bMoreHorizontal\b/, "use ActionMenu or EntryActions for ⋯."],
    [
      /\btc-(?:entry|disclosure|section-title|section-head|summary|group-band)(?![\w-])/,
      "use the shared row, disclosure, heading or summary component.",
    ],
  ],
  flutter: [
    [
      /\b(?:TcPageHeader|TcCollectionHeader|TcCollectionToolbar)(?:\.\w+)?\s*\(/,
      "build the screen from TcScreen or TcCollectionScreen.",
    ],
    [
      /\bshowTcActions\s*\(|\bIcons\.more_horiz\b/,
      "use TcActionsButton for ⋯.",
    ],
    [
      /\bScaffold\s*\(/,
      "build the screen from TcScreen or TcCollectionScreen.",
    ],
  ],
};
// A row's facts are icons and values, never a sentence joined by a dot.
const dotSentence = /\s·\s|(["'`])·\1|>·</;

function inspectPatterns(file, content) {
  if (!/\.(?:tsx|dart)$/.test(file)) return;
  const report = (index, message) =>
    failures.push(
      `${file}:${content.slice(0, index).split("\n").length}: ${message}`,
    );
  for (const pattern of iconBypass[manifest.platform]) {
    const match = pattern.exec(content);
    if (match)
      report(match.index, "use the shared icon button and its appearance.");
  }
  // Screens live under these folders; the application shell around them is
  // not a screen.
  if (/^(?:src\/(?:features|app)|lib\/features)\//.test(file))
    for (const [pattern, message] of layoutBypass[manifest.platform]) {
      const match = pattern.exec(content);
      if (match) report(match.index, message);
    }
  const dot = dotSentence.exec(content);
  if (dot) report(dot.index, "show facts as icon and value, not joined by ·.");
}

for (const [file, expected] of Object.entries(manifest.files)) {
  const content = await readFile(
    resolve(root, file),
    /\.(ttf|woff2)$/.test(file) ? null : "utf8",
  );
  const actual = createHash("sha256")
    .update(
      typeof content === "string" ? content.replace(/\r\n/g, "\n") : content,
    )
    .digest("hex");
  if (actual !== expected)
    failures.push(
      `${file}: managed design file changed; update the design system source instead.`,
    );
}

async function inspect(directory) {
  for (const entry of await readdir(resolve(root, directory), {
    withFileTypes: true,
  })) {
    const file = `${directory}/${entry.name}`;
    if (entry.isDirectory()) {
      await inspect(file);
      continue;
    }
    if (manifest.files[file]) continue;
    if (manifest.folders.some((folder) => file.startsWith(`${folder}/`))) {
      failures.push(
        `${file}: the design system folders hold generated files only; keep application code outside them.`,
      );
      continue;
    }
    if (!/\.(css|tsx?|dart)$/.test(file)) continue;
    const content = await readFile(resolve(root, file), "utf8");
    inspectPatterns(file, content);
    const lines = content
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(\/\/|\/\*|\*).*$/, ""));
    for (const [index, line] of lines.entries())
      inspectLine(`${file}:${index + 1}`, line);
  }
}

function inspectLine(place, line) {
  if (
    /(?:#[\da-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch)\(|Color\(0x[\da-fA-F]+\)|\bColors\.(?!transparent\b)[a-z]\w*|(?:bg|text|border|fill)-(?:gray|slate|zinc|neutral|stone|green|emerald|red|amber|blue|orange|yellow|pink|rose|lime|teal|cyan|sky|indigo|violet|purple)-\d|\bCard\s*\(|--(?:background|foreground|card|popover|primary|selected|muted|field-background|accent)(?:-foreground)?:)/.test(
      line,
    )
  ) {
    failures.push(
      `${place}: use a named design token instead of a literal palette color.`,
    );
  }
  if (
    /\b(?:box-shadow|BoxShadow\s*\(|shadow-(?:2xs|xs|sm|md|lg|xl|2xl)\b)/i.test(
      line,
    ) &&
    !/var\(--[\w-]+\)|(?:box-shadow:\s*none)/.test(line)
  ) {
    failures.push(`${place}: use a shared shadow token.`);
  }
  for (const [pattern, message] of systemRules)
    if (pattern.test(line)) failures.push(`${place}: ${message}`);
}
for (const directory of manifest.platform === "web"
  ? ["src", "public/design"]
  : ["lib", "assets/design_system"])
  await inspect(directory);
if (failures.length) throw new Error(failures.join("\n"));
console.log(
  `${manifest.system} ${manifest.version}: ${manifest.platform} design integrity passed.`,
);
