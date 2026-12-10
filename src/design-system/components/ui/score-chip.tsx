// Generated from design-systems/systems/batorment/platforms/web/components/ui/score-chip.tsx.
"use client";

import { useState, useCallback, useMemo, memo, useEffect } from "react";
import { Button } from "@/design-system/components/ui/button";
import { Input } from "@/design-system/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/design-system/components/ui/popover";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

interface ScorePreset {
  label: string;
  min: number;
  max: number;
}

interface ScoreChipProps {
  label: string;
  presets: ScorePreset[];
  scoreRange: [number, number] | undefined;
  onChange: (range: [number, number] | undefined) => void;
  className?: string;
}

function ScoreChipComponent({
  label,
  presets,
  scoreRange,
  onChange,
  className,
}: ScoreChipProps): React.ReactElement {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);

  // 로컬 상태 (Popover 내부에서 사용)
  const [localMin, setLocalMin] = useState<string>("");
  const [localMax, setLocalMax] = useState<string>("");

  // Popover 열릴 때 현재 값으로 초기화
  useEffect(() => {
    if (open) {
      setLocalMin(scoreRange ? scoreRange[0].toString() : "");
      setLocalMax(
        scoreRange
          ? scoreRange[1] >= 999999999
            ? ""
            : scoreRange[1].toString()
          : "",
      );
    }
  }, [open, scoreRange]);

  // 현재 선택된 프리셋 찾기 (메모이제이션)
  const activePreset = useMemo(
    () =>
      presets.find(
        (preset) =>
          scoreRange &&
          scoreRange[0] === preset.min &&
          scoreRange[1] === preset.max,
      ),
    [presets, scoreRange],
  );

  const displayText = useMemo(
    () =>
      activePreset
        ? activePreset.label
        : scoreRange
          ? `${scoreRange[0].toLocaleString()} ~ ${scoreRange[1] >= 999999999 ? t("ui.scoreChip.max") : scoreRange[1].toLocaleString()}`
          : t("common.all"),
    [activePreset, scoreRange, t],
  );

  const isDefault = !scoreRange;

  // 프리셋 클릭 (즉시 적용)
  const handlePresetClick = useCallback(
    (preset: ScorePreset) => {
      // 같은 프리셋 다시 클릭하면 해제
      if (
        scoreRange &&
        scoreRange[0] === preset.min &&
        scoreRange[1] === preset.max
      ) {
        onChange(undefined);
        setLocalMin("");
        setLocalMax("");
      } else {
        onChange([preset.min, preset.max]);
        setLocalMin(preset.min.toString());
        setLocalMax(preset.max >= 999999999 ? "" : preset.max.toString());
      }
    },
    [scoreRange, onChange],
  );

  // 적용 버튼 클릭
  const handleApply = useCallback(() => {
    const min = localMin ? parseInt(localMin) : 0;
    const max = localMax ? parseInt(localMax) : 999999999;

    if (!localMin && !localMax) {
      onChange(undefined);
    } else {
      onChange([min, max]);
    }
    setOpen(false);
  }, [localMin, localMax, onChange]);

  // 초기화 버튼
  const handleReset = useCallback(() => {
    setLocalMin("");
    setLocalMax("");
    onChange(undefined);
  }, [onChange]);

  // 로컬 프리셋 활성화 상태 확인
  const getLocalActivePreset = useCallback(() => {
    const min = localMin ? parseInt(localMin) : 0;
    const max = localMax ? parseInt(localMax) : 999999999;
    return presets.find((p) => p.min === min && p.max === max);
  }, [localMin, localMax, presets]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={cn("ba-key ba-key-wide ", className)}>
          <span>
            <span className="text-muted-foreground">{label}: </span>
            <span className={isDefault ? "" : "text-primary"}>
              {displayText}
            </span>
          </span>
          <ChevronDown className="size-4 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-3" align="start">
        <div className="space-y-3">
          <p className="">
            {t("ui.scoreChip.range").replace("{label}", label)}
          </p>

          {/* 프리셋 버튼 */}
          <div className="flex gap-2 flex-wrap">
            {presets.map((preset) => {
              const localActive = getLocalActivePreset();
              const isActive = localActive?.label === preset.label;
              return (
                <Button
                  key={preset.label}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePresetClick(preset)}
                  className="min-w-20"
                >
                  {preset.label}
                </Button>
              );
            })}
          </div>

          {/* 직접 입력 */}
          <div className="flex items-center gap-2">
            <Input
              type="number"
              placeholder={t("ui.scoreChip.min")}
              value={localMin}
              onChange={(e) => setLocalMin(e.target.value)}
              className="flex-1"
            />
            <span className="text-muted-foreground">~</span>
            <Input
              type="number"
              placeholder={t("ui.scoreChip.max")}
              value={localMax}
              onChange={(e) => setLocalMax(e.target.value)}
              className="flex-1"
            />
          </div>

          {/* 버튼 */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="flex-1"
            >
              {t("common.reset")}
            </Button>
            <Button size="sm" onClick={handleApply} className="flex-1">
              {t("common.apply")}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export const ScoreChip = memo(ScoreChipComponent);
