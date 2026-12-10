"use client";

import { useState, useEffect } from "react";
import { IconButton } from "@/design-system/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/design-system/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  pageSizeOptions?: number[];
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20],
}: PaginationProps) {
  const { t } = useTranslations();
  const [pageInputValue, setPageInputValue] = useState(currentPage.toString());
  const [isPageInputActive, setIsPageInputActive] = useState(false);

  const totalPages = Math.ceil(totalItems / pageSize);

  // currentPage가 변경될 때 pageInputValue 동기화 (사용자 입력 중이 아닐 때만)
  useEffect(() => {
    if (!isPageInputActive) {
      setPageInputValue(currentPage.toString());
    }
  }, [currentPage, isPageInputActive]);

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPageInputValue(value);

    // 숫자가 아닌 문자 제거
    const numericValue = value.replace(/[^0-9]/g, "");

    if (numericValue === "") {
      // 빈 값이면 아무것도 하지 않음 (입력 중일 수 있음)
      return;
    }

    const newPage = parseInt(numericValue);

    if (newPage >= 1 && newPage <= totalPages) {
      onPageChange(newPage);
    }
  };

  const handlePageInputFocus = () => {
    setIsPageInputActive(true);
    setPageInputValue("");
  };

  const handlePageInputBlur = () => {
    setIsPageInputActive(false);

    // 빈 값이면 첫 페이지로 fallback
    if (pageInputValue === "" || pageInputValue === "0") {
      onPageChange(1);
      setPageInputValue("1");
    } else {
      // 유효하지 않은 값이면 현재 페이지로 복원
      const numericValue = pageInputValue.replace(/[^0-9]/g, "");
      const newPage = parseInt(numericValue);

      if (isNaN(newPage) || newPage < 1 || newPage > totalPages) {
        setPageInputValue(currentPage.toString());
      } else {
        onPageChange(newPage);
        setPageInputValue(newPage.toString());
      }
    }
  };

  const handlePageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <div className="ba-list flex items-center justify-center">
      <IconButton
        label={t("ui.pagination.prev")}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
      >
        <ChevronLeft />
      </IconButton>
      <div className="ba-row">
        <input
          type="text"
          value={pageInputValue}
          onChange={handlePageInputChange}
          onFocus={handlePageInputFocus}
          onBlur={handlePageInputBlur}
          onKeyDown={handlePageInputKeyDown}
          placeholder={t("ui.pagination.page").split(" / ")[0]}
          className="ba-field w-16 text-center"
        />
        <span>/ {totalPages}</span>
      </div>
      <IconButton
        label={t("ui.pagination.next")}
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage >= totalPages}
      >
        <ChevronRight />
      </IconButton>
      {pageSizeOptions.length > 1 && (
        <Select
          value={pageSize.toString()}
          onValueChange={(value) => onPageSizeChange(parseInt(value))}
        >
          <SelectTrigger className="w-23">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizeOptions.map((size) => (
              <SelectItem key={size} value={size.toString()}>
                {t("ui.pagination.pageSize").replace("{n}", String(size))}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
