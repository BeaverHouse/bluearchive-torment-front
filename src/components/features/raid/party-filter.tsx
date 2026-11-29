"use client";

import { useCallback, memo, useMemo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Cascader } from "@/components/shared/cascader";
import { MultiSelect } from "@/components/shared/multi-select";
import { FilterOption } from "@/types/raid";
import { PartyFilterState } from "@/types/filter";
import { scoreInfo } from "@/constants/score";
import { StudentSearchData } from "@/utils/search";
import { RangeChip } from "@/components/ui/range-chip";
import { ScoreChip } from "@/components/ui/score-chip";
import { useTranslations } from "@/lib/i18n";

interface PartyFilterProps {
  // 필터 상태
  filters: PartyFilterState;
  onFilterChange: (filters: Partial<PartyFilterState>) => void;

  // 데이터
  filterOptions: FilterOption[]; // 포함할 캐릭터 옵션
  excludeOptions: { value: number; label: string }[]; // 제외할 캐릭터 옵션
  assistOptions: FilterOption[]; // 조력자 옵션
  minPartys: number;
  maxPartys: number;
  studentSearchMap?: StudentSearchData; // 학생 검색 데이터 맵

  // Optional 기능
  showYoutubeOnly?: boolean; // Youtube 옵션 표시 여부
  showScoreButtons?: boolean; // 점수 버튼 표시 여부

  // 다른 검색 모드(풀/조합) 활성 시 include/exclude/hardExclude UI 숨김
  hideIncludeExclude?: boolean;
}

// 점수 범위 계산 (3분 기준 사용)
const SCORE_RANGES = {
  insane: { min: 0, max: scoreInfo.torment.threeMinuteBase - 1 },
  torment: {
    min: scoreInfo.torment.threeMinuteBase,
    max: scoreInfo.lunatic.threeMinuteBase - 1,
  },
  lunatic: { min: scoreInfo.lunatic.threeMinuteBase, max: 999999999 },
};

// 점수 프리셋 목록 (상수로 컴포넌트 밖에 정의)
const SCORE_PRESETS = [
  {
    label: "~Insane",
    min: SCORE_RANGES.insane.min,
    max: SCORE_RANGES.insane.max,
  },
  {
    label: "Torment",
    min: SCORE_RANGES.torment.min,
    max: SCORE_RANGES.torment.max,
  },
  {
    label: "Lunatic",
    min: SCORE_RANGES.lunatic.min,
    max: SCORE_RANGES.lunatic.max,
  },
];

function PartyFilterComponent({
  filters,
  onFilterChange,
  filterOptions,
  excludeOptions,
  assistOptions,
  minPartys,
  maxPartys,
  studentSearchMap,
  showYoutubeOnly = false,
  showScoreButtons = true,
  hideIncludeExclude = false,
}: PartyFilterProps) {
  const { t } = useTranslations();
  // 콜백 함수들 메모이제이션
  const handleScoreRangeChange = useCallback(
    (range: [number, number] | undefined) => {
      onFilterChange({ scoreRange: range });
    },
    [onFilterChange],
  );

  const handlePartyCountChange = useCallback(
    (min: number, max: number) => {
      onFilterChange({ partyCountRange: [min, max] });
    },
    [onFilterChange],
  );

  const handleIncludeChange = useCallback(
    (value: number[][]) => {
      onFilterChange({ includeList: value });
    },
    [onFilterChange],
  );

  const handleExcludeChange = useCallback(
    (value: (string | number)[]) => {
      onFilterChange({ excludeList: value as number[] });
    },
    [onFilterChange],
  );

  const handleAssistChange = useCallback(
    (value: number[][]) => {
      const newAssist = value.length > 0 ? value[0] : undefined;
      onFilterChange({ assist: newAssist });
    },
    [onFilterChange],
  );

  const handleHardExcludeChange = useCallback(
    (checked: boolean | "indeterminate") => {
      onFilterChange({ hardExclude: !!checked });
    },
    [onFilterChange],
  );

  const handleAllowDuplicateChange = useCallback(
    (checked: boolean | "indeterminate") => {
      onFilterChange({ allowDuplicate: !!checked });
    },
    [onFilterChange],
  );

  const handleYoutubeOnlyChange = useCallback(
    (checked: boolean | "indeterminate") => {
      onFilterChange({ youtubeOnly: !!checked });
    },
    [onFilterChange],
  );

  // 조력자 value 메모이제이션
  const assistValue = useMemo(
    () => (filters.assist !== undefined ? [filters.assist] : []),
    [filters.assist],
  );

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-2">
        {showScoreButtons && (
          <ScoreChip
            label={t("common.score")}
            presets={SCORE_PRESETS}
            scoreRange={filters.scoreRange}
            onChange={handleScoreRangeChange}
            className="w-full"
          />
        )}
        <RangeChip
          label={t("party.filter.partyCount")}
          min={minPartys}
          max={maxPartys}
          minValue={filters.partyCountRange[0]}
          maxValue={filters.partyCountRange[1]}
          onChange={handlePartyCountChange}
          suffix=""
          className="w-full"
        />
      </div>

      {/* 포함/제외/hardExclude: 필터 모드일 때만 노출 */}
      {!hideIncludeExclude && (
        <>
          {/* 포함 캐릭터 Filter */}
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">
              {t("party.filter.include")}
            </label>
            <Cascader
              multiple
              options={filterOptions}
              value={filters.includeList}
              onChange={handleIncludeChange}
              placeholder={t("party.filter.includePlaceholder")}
              className="w-full px-2"
              allowClear
              showSearch
              studentSearchMap={studentSearchMap}
            />
          </div>

          {/* 제외 캐릭터 Filter */}
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">
              {t("party.filter.exclude")}
            </label>
            <MultiSelect
              options={excludeOptions}
              value={filters.excludeList}
              onChange={handleExcludeChange}
              placeholder={t("party.filter.excludePlaceholder")}
              className="w-full px-2"
              allowClear
              showSearch
              studentSearchMap={studentSearchMap}
            />
          </div>

          <div className="flex items-center space-x-2 mb-4">
            <Checkbox
              id="hardExclude"
              checked={filters.hardExclude}
              onCheckedChange={handleHardExcludeChange}
            />
            <label htmlFor="hardExclude" className="text-sm">
              {t("party.filter.excludeFromAssist")}
            </label>
          </div>
        </>
      )}

      {/* 조력자 Filter */}
      <div className="mb-4">
        <label className="text-sm font-medium mb-2 block">
          {t("common.assist")}
        </label>
        <Cascader
          options={assistOptions}
          value={assistValue}
          onChange={handleAssistChange}
          placeholder={t("party.filter.assistPlaceholder")}
          className="w-full px-2"
          allowClear
          showSearch
          studentSearchMap={studentSearchMap}
        />
      </div>

      {/* 체크박스 옵션들 */}
      <div className="flex items-center space-x-2 mb-2">
        <Checkbox
          id="allowDuplicate"
          checked={filters.allowDuplicate}
          onCheckedChange={handleAllowDuplicateChange}
        />
        <label htmlFor="allowDuplicate" className="text-sm">
          {t("party.filter.allowAssistDup")}
        </label>
      </div>

      {showYoutubeOnly && (
        <div className="flex items-center space-x-2">
          <Checkbox
            id="youtubeOnly"
            checked={filters.youtubeOnly}
            onCheckedChange={handleYoutubeOnlyChange}
          />
          <label htmlFor="youtubeOnly" className="text-sm">
            {t("party.filter.youtubeOnly")}
          </label>
        </div>
      )}
    </>
  );
}

// React.memo로 감싸서 불필요한 리렌더링 방지
export const PartyFilter = memo(PartyFilterComponent);
