"use client";

import Swal from "sweetalert2";
import { Download, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PartyFilter } from "./party-filter";
import SearchModeSelector from "./search-mode-selector";
import { ScoreJump } from "./score-jump";
import { COLUMN_HEADER } from "./result-column";
import PresetPopover from "@/components/features/preset/preset-popover";
import { ContextHelp } from "@/components/common/context-help";
import { FilterOption } from "@/types/raid";
import { PartyFilterState } from "@/types/filter";
import { StudentSearchData } from "@/utils/search";
import { useTranslations } from "@/lib/i18n";

/** How many conditions narrow the results, for the applied-conditions badge. */
export function countActiveFilters(
  filters: PartyFilterState,
  minPartys: number,
  maxPartys: number,
  usesStudentLists: boolean,
): number {
  const [low, high] = filters.partyCountRange;
  return [
    filters.scoreRange !== undefined,
    usesStudentLists && filters.includeList.length > 0,
    usesStudentLists && filters.excludeList.length > 0,
    usesStudentLists && filters.hardExclude,
    filters.assist !== undefined,
    (low !== minPartys || high !== maxPartys) && !(low === 0 && high === 99),
    !filters.allowDuplicate,
    filters.youtubeOnly,
  ].filter(Boolean).length;
}

interface SearchPanelProps {
  filters: PartyFilterState;
  onFilterChange: (filters: Partial<PartyFilterState>) => void;
  onReset: () => void;
  filterOptions: FilterOption[];
  excludeOptions: { value: number; label: string }[];
  assistOptions: FilterOption[];
  minPartys: number;
  maxPartys: number;
  studentSearchMap: StudentSearchData;
  /** False in the pool and single-party modes, which pick students their own way. */
  usesStudentLists: boolean;
  activeCount: number;
  onScoreJump: (score: number) => void;
  /** The controls of the chosen search mode. */
  children: React.ReactNode;
}

/** Every search condition in one place: mode, students, score and options. */
export function SearchPanel({
  filters,
  onFilterChange,
  onReset,
  usesStudentLists,
  activeCount,
  onScoreJump,
  children,
  ...filterProps
}: SearchPanelProps) {
  const { t } = useTranslations();

  const handleReset = async () => {
    const result = await Swal.fire({
      title: t("party.search.filter") + " " + t("common.reset"),
      text: t("common.reset"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("common.reset"),
      cancelButtonText: t("common.cancel"),
    });
    if (result.isConfirmed) onReset();
  };

  return (
    <div className="text-left">
      <div className={COLUMN_HEADER}>
        <h2 className="shrink-0 text-sm font-semibold">
          {t("party.search.filter")}
        </h2>
        {activeCount > 0 && (
          <Badge variant="secondary">
            {t("party.filter.appliedCount").replace("{n}", String(activeCount))}
          </Badge>
        )}
        <div className="ml-auto flex items-center gap-1">
          <ContextHelp
            label={t("common.contextHelp")}
            title={t("party.help.filter.title")}
            items={[
              t("party.help.mode.filter"),
              t("party.help.mode.pool"),
              t("party.help.mode.single"),
              ...(usesStudentLists
                ? [
                    t("party.help.filter.include"),
                    t("party.help.filter.exclude"),
                    t("party.help.filter.scoreMove"),
                    t("party.help.filter.duplicate"),
                  ]
                : [
                    t("party.help.filter.scoreMove"),
                    t("party.help.filter.assist"),
                    t("party.help.filter.duplicate"),
                  ]),
            ]}
          />
          {usesStudentLists && (
            <PresetPopover
              mode="filter"
              filter={filters}
              onLoadFilter={onFilterChange}
            >
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8"
                title={t("party.preset.title")}
              >
                <Download className="h-4 w-4" />
              </Button>
            </PresetPopover>
          )}
          <Button
            variant="destructive"
            size="icon"
            className="h-8 w-8"
            onClick={handleReset}
            title={t("common.reset")}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <SearchModeSelector />
      {children}
      <PartyFilter
        filters={filters}
        onFilterChange={onFilterChange}
        showYoutubeOnly
        hideIncludeExclude={!usesStudentLists}
        {...filterProps}
      />
      <div className="mt-4 border-t pt-3">
        <ScoreJump onJump={onScoreJump} />
      </div>
    </div>
  );
}
