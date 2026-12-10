"use client";

import Image from "next/image";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { LinkCard } from "@/components/common/inline/link-card";
import { CopyTextCard } from "@/components/common/inline/copy-text-card";
import { CopyAnswerButton } from "@/components/common/copy-answer-button";
import {
  resolveItemCard,
  resolveItemSummary,
} from "@/components/features/ai-search/item-cards/registry";
import { useTranslations } from "@/lib/i18n";
import type { ChatMessage, ItemCardData, SourceData } from "@/types/ai-search";
import { AronaMessage } from "./ba-style";

// <item-ref id="..."/> (데이터 카드) 와 <source-ref id="..."/> (웹 출처, B3).
const REF_TAG =
  /<(item|source)-ref\s+id="([^"]*)"\s*(?:\/>|><\/(?:item|source)-ref>)/g;

// 근거 항목이 이 수 이상이면 풀 카드 대신 한 줄 요약 리스트로 렌더한다.
const COMPACT_REFS_THRESHOLD = 5;

// B2: 근거 카드의 종류 라벨 (도구명 → i18n 키).
const ITEM_TOOL_LABEL_KEYS: Record<string, string> = {
  search_students: "arona.refs.student",
  search_parties: "arona.refs.party",
};

interface RefLayout {
  processed: string;
  citedItems: string[];
  citedSources: string[];
  sourceOrder: string[];
  sourceNo: Record<string, number>;
}

// 본문을 한 번에 스캔해 마커 치환과 번호 부여를 동시에 한다. 태그를 제거하고
// 단일 마크다운 패스로 렌더하므로 세그먼트 분할로 ordered list 번호가
// 리셋되던 문제가 구조적으로 사라진다 (web-tiny-clover와 동일 계약).
function layoutRefs(
  content: string,
  sourceResults: Record<string, SourceData> | undefined,
): RefLayout {
  const citedItems: string[] = [];
  const itemNo: Record<string, number> = {};
  const citedSources: string[] = [];
  const sourceNo: Record<string, number> = {};

  const processed = content.replace(REF_TAG, (_m, kind: string, id: string) => {
    if (kind === "item") {
      if (!(id in itemNo)) {
        citedItems.push(id);
        itemNo[id] = citedItems.length;
      }
      return `<ref-marker kind="item" refid="${id}" n="${itemNo[id]}"></ref-marker>`;
    }
    if (!(id in sourceNo)) {
      citedSources.push(id);
      sourceNo[id] = citedSources.length;
    }
    return `<ref-marker kind="source" refid="${id}" n="${sourceNo[id]}"></ref-marker>`;
  });

  // 인용되지 않은 출처(그라운딩은 모델이 태그를 넣지 않는다)도 목록에 포함.
  const sourceOrder = [...citedSources];
  if (sourceResults) {
    const uncited = Object.keys(sourceResults)
      .filter((id) => !(id in sourceNo))
      .sort(
        (a, b) => Number(a.replace(/\D/g, "")) - Number(b.replace(/\D/g, "")),
      );
    for (const id of uncited) {
      sourceOrder.push(id);
      sourceNo[id] = sourceOrder.length;
    }
  }

  return { processed, citedItems, citedSources, sourceOrder, sourceNo };
}

function nodeToText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean")
    return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeToText).join("");
  if (typeof node === "object" && "props" in node) {
    return nodeToText(
      (node as { props: { children?: ReactNode } }).props.children,
    );
  }
  return "";
}

// CommonMark의 CJK 인접 강조 버그 우회: 닫는 **가 한글 등 문자 앞에 붙으면
// (예: **'쮸글마리'**라는) 강조가 닫히지 못해 별표가 리터럴로 노출된다.
// 코드 스팬/펜스 밖의 **강조**를 <strong>으로 직접 치환한다 (rehypeRaw가 렌더).
// 한계: 코드 스팬을 품은 강조(**a `b` c**)는 스팬 보존 split에 짝이 갈려
// 미치환 — 원 파서 동작 그대로 남는다(악화 없음).
function fixCjkStrongEmphasis(text: string): string {
  // 경계 비공백 요구: CommonMark가 무효 처리하는 "** 공백 감싼 **"까지
  // 굵게 만들지 않는다.
  return text
    .split(/(```[\s\S]*?```|`[^`\n]*`)/g)
    .map((seg, i) =>
      i % 2 === 1
        ? seg
        : seg.replace(/\*\*(\S(?:[^*\n]*?\S)?)\*\*/g, "<strong>$1</strong>"),
    )
    .join("");
}

function sourceDisplayTitle(src: SourceData): string {
  if (src.title) return src.title;
  try {
    return new URL(src.url).hostname.replace(/^www\./, "");
  } catch {
    return src.url;
  }
}

function hasItemCard(data: ItemCardData | undefined): boolean {
  return !!data && !!resolveItemCard(data.tool);
}

// The site has no typography plugin, so the answer's Markdown is styled here,
// in light ink for the slate bubble. A list's marks stand inside its lines,
// so an item's first paragraph runs on from its mark.
const BUBBLE_MARKDOWN =
  "ba-group [&_ul]:list-inside [&_ul]:list-disc [&_ol]:list-inside [&_ol]:list-decimal [&_li>p:first-child]:inline [&_:is(h1,h2,h3,h4)]:text-mark [&_th]:text-foreground [&_code]:rounded [&_code]:bg-white/15 [&_hr]:border-white/25";

/**
 * One answer from Arona: its text in her bubble, opened by `lead` (the steps
 * taken or the step under way), with the cited cards, the sources and the
 * copy button under it.
 */
function AronaAnswer({
  content,
  itemResults,
  sourceResults,
  lead,
  copyable,
}: {
  content: string;
  itemResults?: Record<string, ItemCardData>;
  sourceResults?: Record<string, SourceData>;
  lead?: ReactNode;
  copyable?: boolean;
}) {
  const { t } = useTranslations();
  const anchor = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  // 미인용 출처는 접힘이 기본 — 검색 잔여물이 출처 목록을 도배하지 않게.
  const [showUncitedSources, setShowUncitedSources] = useState(false);
  const { processed, citedItems, citedSources, sourceOrder, sourceNo } =
    layoutRefs(content, sourceResults);

  const refMarker = (props: { kind?: string; refid?: string; n?: string }) => {
    const { kind, refid, n } = props;
    if (!refid || !n) return null;
    // 앵커 대상이 실제로 렌더될 때만 마커를 그린다 (죽은 마커 방지).
    if (kind === "item") {
      if (!hasItemCard(itemResults?.[refid])) return null;
    } else if (!sourceResults?.[refid]?.url) {
      return null;
    }
    const [target, label] =
      kind === "item"
        ? [`${anchor}-item-${refid}`, `[${n}]`]
        : [`${anchor}-src-${refid}`, `(${n})`];
    return (
      <a
        href={`#${target}`}
        className="ba-small align-super text-mark hover:underline"
      >
        {label}
      </a>
    );
  };

  const components = {
    a: ({ href, children }: { href?: string; children?: ReactNode }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="ba-row inline-flex text-mark underline underline-offset-2 hover:text-white"
      >
        {children}
        <ExternalLink className="h-3 w-3 flex-shrink-0" />
      </a>
    ),
    table: ({ children }: { children?: ReactNode }) => (
      <div className="overflow-x-auto">
        <table className="ba-table">{children}</table>
      </div>
    ),
    blockquote: ({ children }: { children?: ReactNode }) => (
      <blockquote className="ba-box border-l-2 border-white/40">
        {children}
      </blockquote>
    ),
    "open-link": ({ children }: { children?: ReactNode }) => {
      const url = nodeToText(children).trim();
      if (!url) return null;
      return <LinkCard url={url} />;
    },
    "copy-text": ({ children }: { children?: ReactNode }) => {
      const text = nodeToText(children);
      if (!text.trim()) return null;
      return <CopyTextCard text={text} />;
    },
    "ref-marker": refMarker,
  } as unknown as Components;

  // B1: 인용된 카드는 본문을 끊지 않고 하단 "근거" 섹션에 1회씩.
  // 항목이 임계값 이상이면 카드 대신 한 줄 요약 리스트 (web과 동일 계약).
  const references = (() => {
    if (!itemResults || citedItems.length === 0) return null;
    const entries = citedItems
      .map((id, i) => ({ id, n: i + 1, data: itemResults[id] }))
      .filter((e) => hasItemCard(e.data));
    if (entries.length === 0) return null;
    const compact = entries.length >= COMPACT_REFS_THRESHOLD;
    return (
      <section className="ba-section">
        <h4 className="ba-label uppercase">{t("arona.refs.title")}</h4>
        {compact ? (
          <ol className="ba-group">
            {entries.map(({ id, n, data }) => {
              const labelKey = ITEM_TOOL_LABEL_KEYS[data!.tool];
              const label = labelKey ? t(labelKey) : data!.tool;
              const facts = resolveItemSummary(data!.tool, data!.item)?.facts;
              return (
                <li key={id} id={`${anchor}-item-${id}`} className="ba-row">
                  <span className="ba-small flex-shrink-0 text-primary">
                    [{n}]
                  </span>
                  {(facts?.length ? facts : [label]).map((fact) => (
                    <span key={fact} className="min-w-0 truncate">
                      {fact}
                    </span>
                  ))}
                  <span className="ba-tag flex-shrink-0">{label}</span>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="ba-list">
            {entries.map(({ id, n, data }) => {
              const labelKey = ITEM_TOOL_LABEL_KEYS[data!.tool];
              return (
                <div
                  key={id}
                  id={`${anchor}-item-${id}`}
                  className="ba-row flex-col items-stretch sm:flex-row"
                >
                  {/* 좁은 화면에서는 번호를 카드 위에 두어 카드가 말풍선 폭을 다 쓰게 한다. */}
                  <div className="ba-row sm:flex-col">
                    <span className="ba-small text-primary">[{n}]</span>
                    <span className="ba-tag">
                      {labelKey ? t(labelKey) : data!.tool}
                    </span>
                  </div>
                  {/* 카드가 채팅 폭 전체로 늘어지지 않게 상한을 둔다. */}
                  <div className="min-w-0 max-w-xl flex-1">
                    {resolveItemCard(data!.tool)!(data!.item)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  })();

  // B3: 웹 출처 목록 — 인용된 출처는 항상 표시, 미인용 출처(그라운딩·모델이
  // 태그를 안 단 도구 출처)는 "더 보기" 접힘 뒤에 둔다 (web-tiny-clover와
  // 동일 계약).
  const renderSourceEntry = ({
    id,
    n,
    src,
  }: {
    id: string;
    n: number;
    src: SourceData;
  }) => (
    <li key={id} id={`${anchor}-src-${id}`} className="ba-row items-baseline">
      <span className="ba-small flex-shrink-0 text-primary">({n})</span>
      <div className="ba-item">
        <div className="ba-row ba-row-wrap">
          <a
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ba-row max-w-full text-primary hover:underline"
          >
            <ExternalLink className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{sourceDisplayTitle(src)}</span>
          </a>
          <span className="ba-tag">
            {src.origin === "grounding"
              ? t("arona.sources.grounding")
              : t("arona.sources.web")}
          </span>
        </div>
        {src.snippet && (
          <p className="ba-small ba-dim line-clamp-2">{src.snippet}</p>
        )}
      </div>
    </li>
  );

  const sources = (() => {
    if (!sourceResults || sourceOrder.length === 0) return null;
    const citedSet = new Set(citedSources);
    const entries = sourceOrder
      .map((id) => ({ id, n: sourceNo[id], src: sourceResults[id] }))
      .filter(
        (e): e is { id: string; n: number; src: SourceData } => !!e.src?.url,
      );
    if (entries.length === 0) return null;
    const cited = entries.filter((e) => citedSet.has(e.id));
    const uncited = entries.filter((e) => !citedSet.has(e.id));
    return (
      <section className="ba-section">
        <h4 className="ba-label uppercase">{t("common.sources")}</h4>
        {cited.length > 0 && (
          <ol className="ba-group">{cited.map(renderSourceEntry)}</ol>
        )}
        {uncited.length > 0 && (
          <>
            <button
              type="button"
              onClick={() => setShowUncitedSources((v) => !v)}
              className="ba-row ba-small ba-dim justify-self-start transition-colors hover:text-foreground"
              aria-expanded={showUncitedSources}
            >
              {showUncitedSources ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <span>{t("arona.sources.more")}</span>
              <span>{uncited.length}</span>
            </button>
            {showUncitedSources && (
              <ol className="ba-group">{uncited.map(renderSourceEntry)}</ol>
            )}
          </>
        )}
      </section>
    );
  })();

  const below = (
    <>
      {(references || sources) && (
        <div className="ba-sheet ba-body ba-stack w-full max-w-xl">
          {references}
          {sources}
        </div>
      )}
      {copyable && content && <CopyAnswerButton text={content} />}
    </>
  );

  return (
    <AronaMessage below={below}>
      {lead}
      {processed.trim() && (
        <div className={BUBBLE_MARKDOWN}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={components}
          >
            {fixCjkStrongEmphasis(processed)}
          </ReactMarkdown>
        </div>
      )}
    </AronaMessage>
  );
}

// 완료된 답변의 진행 단계를 접힌 상태로 보존한다 — 펼치면 어떤 과정을
// 거쳤는지 보여 신뢰를 준다 (표시됐던 단계 문구만, JSON 입력 원문 없음).
function CollapsedSteps({ titles }: { titles: string[] }) {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);
  if (titles.length === 0) return null;
  return (
    <div className="ba-group ba-small text-white/70">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ba-row justify-self-start transition-colors hover:text-white"
        aria-expanded={open}
      >
        {open ? (
          <ChevronDown className="h-3.5 w-3.5" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5" />
        )}
        <span>{t("arona.steps.title")}</span>
        <span>{titles.length}</span>
      </button>
      {open && (
        <div className="ba-item">
          {titles.map((title, i) => (
            <div key={`step-${i}`} className="ba-row items-start">
              <Check className="h-3.5 w-3.5 shrink-0 text-mark" />
              <span>{title}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface ChatMessagesProps {
  messages: ChatMessage[];
  currentAnswer: string;
  currentItemResults: Record<string, ItemCardData>;
  currentSourceResults: Record<string, SourceData>;
  currentStatus: string;
  error: string | null;
  /** The free credit ran out: the error is Arona's own tired reply. */
  creditExhausted?: boolean;
}

export function ChatMessages({
  messages,
  currentAnswer,
  currentItemResults,
  currentSourceResults,
  currentStatus,
  error,
  creditExhausted = false,
}: ChatMessagesProps) {
  return (
    <div className="ba-list">
      {messages.map((msg, idx) =>
        msg.role === "assistant" ? (
          <AronaAnswer
            key={idx}
            content={msg.content}
            itemResults={msg.itemResults}
            sourceResults={msg.sourceResults}
            lead={<CollapsedSteps titles={msg.steps ?? []} />}
            copyable
          />
        ) : (
          <div key={idx} className="ba-talk" data-me>
            <p className="ba-bubble break-words whitespace-pre-wrap">
              {msg.content}
            </p>
          </div>
        ),
      )}

      {/* 현재 스트리밍 중인 답변 */}
      {(currentAnswer || currentStatus) && (
        <AronaAnswer
          content={currentAnswer}
          itemResults={currentItemResults}
          sourceResults={currentSourceResults}
          lead={
            currentStatus && (
              <div className="ba-row text-white/80">
                <Loader2 className="h-4 w-4 animate-spin" />
                {currentStatus}
              </div>
            )
          }
        />
      )}

      {/* 무료 크레딧 소진: 지친 아로나가 직접 말한다 */}
      {error && creditExhausted && (
        <div className="ba-group justify-items-center text-center">
          <Image
            src="/arona-exhausted.png"
            alt="ARONA"
            width={120}
            height={120}
            className="h-28 w-28 rounded-full object-cover"
          />
          <p className="ba-dim max-w-sm">{error}</p>
        </div>
      )}

      {/* 에러 메시지 */}
      {error && !creditExhausted && (
        <div className="ba-box justify-self-center rounded-lg bg-destructive/10 text-destructive">
          {error}
        </div>
      )}
    </div>
  );
}
