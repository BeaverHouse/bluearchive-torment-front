"use client";

import { Children, isValidElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import { CharacterImage } from "@/components/common/character-image";
import { VideoEmbed } from "@/components/features/video/video-embed";
import { useStudentMaps } from "@/hooks/use-student-maps";
import { parseVideoReference } from "@/types/video";

interface MarkdownLinkProps {
  href?: string;
  children?: ReactNode;
}

function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node))
    return nodeText(node.props.children);
  return "";
}

function singleVideo(children: ReactNode) {
  const nodes = Children.toArray(children);
  if (nodes.length !== 1 || !isValidElement<MarkdownLinkProps>(nodes[0]))
    return null;

  const href = nodes[0].props.href;
  if (!href) return null;
  const video = parseVideoReference(href);
  if (!video) return null;

  return {
    link: nodes[0],
    title: nodeText(nodes[0].props.children) || "Video",
    ...video,
  };
}

function normalizedStudentName(name: string): string {
  return name.replace(/\\?\*/g, "＊").replace(/\s+/g, "").trim();
}

function PartyBlockquote({ children }: { children?: ReactNode }) {
  const { studentSearchMap, isLoaded } = useStudentMaps();
  const text = nodeText(children).trim();
  const partyLines = text.split(/\n+/).map((line) =>
    line
      .split(/[·/]/)
      .map((name) => name.trim())
      .filter(Boolean),
  );

  const studentIdByName = new Map(
    Object.entries(studentSearchMap).map(([id, student]) => [
      normalizedStudentName(student.nameKo),
      id,
    ]),
  );
  const parties = partyLines.map((names) =>
    names.map((name) => ({
      id: studentIdByName.get(normalizedStudentName(name)),
      name,
    })),
  );
  const isParty =
    isLoaded &&
    parties.length > 0 &&
    parties.every(
      (students) =>
        students.length === 6 &&
        students.every((student) => student.id !== undefined),
    );

  if (!isParty) {
    return (
      <blockquote className="ba-note whitespace-normal break-words">
        {children}
      </blockquote>
    );
  }

  return (
    <blockquote className="space-y-2 rounded-sm bg-strip p-2 sm:p-3">
      {parties.map((students, partyIndex) => (
        <div key={partyIndex} className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {students.map((student, index) => (
            <div key={`${student.id}-${index}`} className="min-w-0 text-center">
              <div className="relative mx-auto aspect-square w-full max-w-14 overflow-hidden rounded-lg bg-background">
                <CharacterImage
                  studentId={student.id!}
                  alt={student.name}
                  fill
                  className="object-cover"
                />
              </div>
              <span className="mt-1 block break-keep text-[10px] leading-tight text-foreground/80 sm:text-xs">
                {student.name}
              </span>
            </div>
          ))}
        </div>
      ))}
    </blockquote>
  );
}

// Shared renderer for wiki markdown. Explicit element overrides keep the output
// styled regardless of a typography plugin and match the site's look. HTML
// comments are stripped upstream (lib/wiki), so rehype-raw is intentionally off.
const components: Components = {
  h1: ({ children }) => <h1 className="text-xl">{children}</h1>,
  h2: ({ children }) => <h2 id={headingId(nodeText(children))}>{children}</h2>,
  h3: ({ children }) => <h3 className="text-base">{children}</h3>,
  h4: ({ children }) => <h4 className="text-sm font-semibold">{children}</h4>,
  p: ({ children }) => {
    const video = singleVideo(children);
    if (video) {
      return (
        <figure className="ba-frame bg-card">
          <VideoEmbed
            videoId={video.video_id}
            platform={video.platform}
            title={video.title}
          />
          <figcaption className="px-4 py-3 text-sm font-medium leading-6">
            {video.link}
          </figcaption>
        </figure>
      );
    }
    return <p>{children}</p>;
  },
  ol: ({ children }) => (
    <ol className="grid list-decimal gap-2 pl-6">{children}</ol>
  ),
  blockquote: ({ children }) => <PartyBlockquote>{children}</PartyBlockquote>,
  a: ({ href, children }) => (
    <a
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      className="font-medium text-primary underline underline-offset-2 hover:opacity-80"
    >
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
      {children}
    </code>
  ),
  hr: () => <hr className="border-dashed border-rule" />,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="ba-table">{children}</table>
    </div>
  ),
};

/** The anchor a section heading answers to, which the contents beside a document link to. */
export const headingId = (text: string) => text.trim().replace(/\s+/g, "-");

export function MarkdownDoc({ body }: { body: string }) {
  return (
    // Whatever holds the text sets its width, as before.
    <div className="ba-prose max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {body}
      </ReactMarkdown>
    </div>
  );
}
