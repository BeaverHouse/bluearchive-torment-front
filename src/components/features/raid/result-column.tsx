"use client";

import Image from "next/image";
import { Pagination } from "@/components/shared/pagination";

/** The header row the conditions panel and the results share, so their tops line up. */
export const COLUMN_HEADER = "mb-4 flex min-h-9 flex-wrap items-center gap-3";

const PAGE_SIZES = [10, 20];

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
 * below. On a phone the pagination moves under the cards, so the cards start
 * right under the switch.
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
    <section className="grid min-w-0 text-left [grid-template-areas:'head'_'note'_'body'_'pager'] lg:grid-cols-[minmax(0,1fr)_auto] lg:[grid-template-areas:'head_pager'_'note_note'_'body_body']">
      <div className={`${COLUMN_HEADER} [grid-area:head]`}>{heading}</div>
      <div className="mb-4 [grid-area:pager] max-lg:mt-2">
        <Pagination
          currentPage={page}
          totalItems={total}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          pageSizeOptions={PAGE_SIZES}
        />
      </div>
      {note && (
        <div className="-mt-2 mb-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground [grid-area:note]">
          {note}
        </div>
      )}
      <div className="min-w-0 [grid-area:body]">
        {total > 0 ? (
          children
        ) : (
          <div className="flex flex-col items-center justify-center py-12">
            <Image
              src="/empty.webp"
              alt=""
              width={192}
              height={192}
              className="mb-4"
            />
            <p className="text-gray-500 dark:text-gray-400">{emptyMessage}</p>
          </div>
        )}
      </div>
    </section>
  );
}
