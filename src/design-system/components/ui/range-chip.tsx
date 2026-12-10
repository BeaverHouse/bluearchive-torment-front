// Generated from design-systems/systems/batorment/platforms/web/components/ui/range-chip.tsx.
"use client";

import { useState, useCallback, useMemo, memo, useEffect } from "react";
import { Button } from "@/design-system/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/design-system/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/design-system/components/ui/select";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

interface RangeChipProps {
  label: string;
  min: number;
  max: number;
  minValue: number;
  maxValue: number;
  onChange: (min: number, max: number) => void;
  suffix?: string;
  className?: string;
}

function RangeChipComponent({
  label,
  min,
  max,
  minValue,
  maxValue,
  onChange,
  suffix = "",
  className,
}: RangeChipProps) {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);

  // 로컬 상태 (Popover 내부에서 사용)
  const [localMin, setLocalMin] = useState(minValue);
  const [localMax, setLocalMax] = useState(maxValue);

  // Popover 열릴 때 현재 값으로 초기화
  useEffect(() => {
    if (open) {
      setLocalMin(minValue);
      setLocalMax(maxValue);
    }
  }, [open, minValue, maxValue]);

  const displayText = useMemo(
    () =>
      minValue === min && maxValue === max
        ? t("common.all")
        : minValue === maxValue
          ? `${minValue}${suffix}`
          : `${minValue}~${maxValue}${suffix}`,
    [minValue, maxValue, min, max, suffix, t],
  );

  const isDefault = minValue === min && maxValue === max;

  // 옵션 배열 메모이제이션
  const options = useMemo(
    () => Array.from({ length: max - min + 1 }, (_, i) => min + i),
    [min, max],
  );

  const handleLocalMinChange = useCallback(
    (value: string) => {
      const newMin = parseInt(value);
      setLocalMin(newMin);
      if (newMin > localMax) {
        setLocalMax(newMin);
      }
    },
    [localMax],
  );

  const handleLocalMaxChange = useCallback(
    (value: string) => {
      const newMax = parseInt(value);
      setLocalMax(newMax);
      if (newMax < localMin) {
        setLocalMin(newMax);
      }
    },
    [localMin],
  );

  // 적용 버튼
  const handleApply = useCallback(() => {
    onChange(localMin, localMax);
    setOpen(false);
  }, [localMin, localMax, onChange]);

  // 초기화 버튼
  const handleReset = useCallback(() => {
    setLocalMin(min);
    setLocalMax(max);
    onChange(min, max);
  }, [min, max, onChange]);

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
      <PopoverContent className="w-auto p-3" align="start">
        <div className="space-y-3">
          <p className="">
            {t("ui.scoreChip.range").replace("{label}", label)}
          </p>
          <div className="flex items-center gap-2">
            <Select
              value={localMin.toString()}
              onValueChange={handleLocalMinChange}
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {options.map((value) => (
                  <SelectItem key={value} value={value.toString()}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-muted-foreground">~</span>
            <Select
              value={localMax.toString()}
              onValueChange={handleLocalMaxChange}
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {options.map((value) => (
                  <SelectItem key={value} value={value.toString()}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-muted-foreground">{suffix}</span>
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

export const RangeChip = memo(RangeChipComponent);
