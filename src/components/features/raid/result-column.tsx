"use client";

import Image from "next/image";
import { Pin } from "@/design-system/components/common/Pin";
import { Pagination } from "@/components/shared/pagination";

/** The header row the conditions panel and the results share, so their tops line up. */
export const COLUMN_HEADER = "ba-row ba-row-wrap min-h-9";

export const PAGE_SIZES = [10, 20];

interface ResultColumnProps {
  /** What picks the list: the party and video switch, or a plain title. */
  heading: React.ReactNode;
  /** A remark about what the list holds and its tools, under its header. */
  note?: React.ReactNode;
  /** Message shown in place of the list when nothing is left. */
  emptyMessage: string;
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  /** The current page's cards. */
  children: React.ReactNode;
}

/**
 * The search results. Parties and videos both show through it, so either list
 * has its switch on the left, its one pagination on the right and its cards
 * below. On a phone the pagination takes its own row, still above the cards.
 * The pagination stays in view under the site's header while the cards scroll,
 * and so does the switch where the two share a row.
 */
export function ResultColumn({
  heading,
  note,
  emptyMessage,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  children,
}: ResultColumnProps) {
  return (
    <section className="ba-section text-left [grid-template-areas:'head'_'pager'_'note'_'body'] lg:grid-cols-[minmax(0,1fr)_auto] lg:[grid-template-areas:'head_pager'_'note_note'_'body_body']">
      <Pin wide className={`${COLUMN_HEADER} [grid-area:head]`}>
        {heading}
      </Pin>
      <Pin className="[grid-area:pager]">
        <Pagination
          currentPage={page}
          totalItems={total}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          pageSizeOptions={PAGE_SIZES}
        />
      </Pin>
      {note && (
        <div className="ba-row ba-row-wrap ba-small ba-dim [grid-area:note]">
          {note}
        </div>
      )}
      <div className="ba-list [grid-area:body]">
        {total > 0 ? (
          children
        ) : (
          <div className="ba-empty">
            <Image src="/empty.webp" alt="" width={192} height={192} />
            <p>{emptyMessage}</p>
          </div>
        )}
      </div>
    </section>
  );
}
