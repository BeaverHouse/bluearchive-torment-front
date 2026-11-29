"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getVideoList } from "@/lib/api";
import { useTranslations } from "@/lib/i18n";
import { Pagination } from "@/components/shared/pagination";
import Loading from "@/components/common/loading";
import ErrorPage from "@/components/common/error-page";
import { VideoList } from "./video-list";
import { VideoRequestButtons } from "./video-request-buttons";

/** Every raid's newest videos, unverified ones included, a page at a time. */
export function RecentVideos() {
  const { t } = useTranslations();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const query = useQuery({
    queryKey: ["getVideoList", "recent", page, pageSize],
    queryFn: async () => (await getVideoList(undefined, page, pageSize)).data,
    placeholderData: keepPreviousData,
  });

  if (query.isError) return <ErrorPage />;
  if (!query.data) return <Loading />;

  const { data: videos, pagination } = query.data;

  return (
    <div className="container mx-auto px-2 text-left sm:px-4">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {t("common.searchResults").replace("{n}", String(pagination.total))}
        <VideoRequestButtons />
      </div>
      {pagination.total_pages > 1 && (
        <div className="mb-5">
          <Pagination
            currentPage={page}
            totalItems={pagination.total}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            pageSizeOptions={[15, 30]}
          />
        </div>
      )}
      {videos.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          {t("videoAnalysis.empty.default")}
        </p>
      ) : (
        <VideoList videos={videos} />
      )}
    </div>
  );
}
