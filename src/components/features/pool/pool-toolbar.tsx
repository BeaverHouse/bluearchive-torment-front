"use client";

import React from "react";
import Swal from "sweetalert2";
import { RotateCcw } from "lucide-react";
import { IconButton } from "@/design-system/components/ui/button";
import useStudentPoolStore from "@/store/useStudentPoolStore";
import { useTranslations } from "@/lib/i18n";

interface PoolToolbarProps {
  ownedCount: number;
}

export default function PoolToolbar({ ownedCount }: PoolToolbarProps) {
  const { t } = useTranslations();
  const clearPool = useStudentPoolStore((state) => state.clearPool);

  const confirmClear = async () => {
    if (ownedCount === 0) return;
    // Radix Dialog focus trap이 외부 portal을 inert 처리하므로,
    // Swal을 Dialog 내부로 렌더링해서 interactive 유지
    const dialogContent = document.querySelector(
      '[data-slot="dialog-content"]',
    ) as HTMLElement | null;
    const result = await Swal.fire({
      title: t("pool.clear"),
      text: t("pool.toolbar.clearText").replace("{n}", String(ownedCount)),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("pool.toolbar.confirmClear"),
      cancelButtonText: t("common.cancel"),
      target: dialogContent || document.body,
      heightAuto: false,
    });
    if (result.isConfirmed) clearPool();
  };

  return (
    <IconButton
      type="button"
      label={t("pool.clear")}
      tone="danger"
      onClick={confirmClear}
      disabled={ownedCount === 0}
    >
      <RotateCcw />
    </IconButton>
  );
}
