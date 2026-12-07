"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/design-system/components/ui/dialog";
import { Input } from "@/design-system/components/ui/input";
import { Badge } from "@/design-system/components/ui/badge";
import { IconButton } from "@/design-system/components/ui/button";
import { Download } from "lucide-react";
import useStudentPoolStore from "@/store/useStudentPoolStore";
import PoolToolbar from "./pool-toolbar";
import PoolStudentGrid from "./pool-student-grid";
import PresetPopover from "@/components/features/preset/preset-popover";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";

interface PoolEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  highUsageStudentIds?: ReadonlySet<number>;
  highUsageLunaticStudentIds?: ReadonlySet<number>;
}

export default function PoolEditorDialog({
  open,
  onOpenChange,
  highUsageStudentIds,
  highUsageLunaticStudentIds,
}: PoolEditorDialogProps) {
  const { t } = useTranslations();
  const pool = useStudentPoolStore((state) => state.pool);
  const setAll = useStudentPoolStore((state) => state.setAll);
  const [searchQuery, setSearchQuery] = useState("");
  const initialOwnedCountRef = useRef<number | null>(null);

  const ownedCount = useMemo(
    () => Object.keys(pool.students).length,
    [pool.students],
  );

  const handleOpenChange = (next: boolean) => {
    if (next) {
      trackEvent("party_search_pool_open");
      initialOwnedCountRef.current = ownedCount;
    } else {
      if (
        initialOwnedCountRef.current !== null &&
        initialOwnedCountRef.current !== ownedCount
      ) {
        trackEvent("party_search_pool_save");
      }
      initialOwnedCountRef.current = null;
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="ba-row">
            {t("pool.title")}
            <Badge variant="secondary">
              {t("pool.editor.ownedBadge").replace("{n}", String(ownedCount))}
            </Badge>
          </DialogTitle>
          <DialogDescription>{t("pool.editor.description")}</DialogDescription>
        </DialogHeader>

        <div className="ba-group sm:flex sm:items-center">
          <Input
            type="text"
            placeholder={t("common.studentSearchPlaceholder")}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="sm:flex-1"
          />
          <div className="ba-row justify-end sm:justify-start">
            <PresetPopover mode="pool" pool={pool} onLoadPool={setAll}>
              <IconButton label={t("pool.editor.presetTooltip")}>
                <Download />
              </IconButton>
            </PresetPopover>
            <PoolToolbar ownedCount={ownedCount} />
          </div>
        </div>

        <div className="overflow-y-auto flex-1">
          <PoolStudentGrid
            searchQuery={searchQuery}
            highUsageStudentIds={highUsageStudentIds}
            highUsageLunaticStudentIds={highUsageLunaticStudentIds}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
