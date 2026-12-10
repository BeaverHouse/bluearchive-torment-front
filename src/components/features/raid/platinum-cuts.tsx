"use client";

import { useState, useMemo } from "react";
import { PlatinumCut } from "@/types/raid";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/design-system/components/ui/select";
import { useTranslations } from "@/lib/i18n";

interface PlatinumStatsProps {
  clearCount: number;
  clearPercent: number;
  platinumCuts: PlatinumCut[];
  partPlatinumCuts?: PlatinumCut[];
  // 루나틱 정보 (토먼트 탭에서 표시용)
  lunaticClearPercent?: number;
}

export function PlatinumStats({
  clearCount,
  clearPercent,
  platinumCuts,
  partPlatinumCuts,
  lunaticClearPercent,
}: PlatinumStatsProps) {
  const { t } = useTranslations();
  // 사용 가능한 rank 목록
  const rankOptions = useMemo(
    () => platinumCuts.map((cut) => cut.rank).sort((a, b) => a - b),
    [platinumCuts],
  );

  // 기본값: 20000등 (있으면), 없으면 첫 번째
  const defaultRank = rankOptions.includes(20000) ? 20000 : rankOptions[0];
  const [selectedRank, setSelectedRank] = useState<number>(defaultRank);

  // 선택된 rank의 컷 데이터
  const selectedCut = platinumCuts.find((cut) => cut.rank === selectedRank);
  const selectedPartCut = partPlatinumCuts?.find(
    (cut) => cut.rank === selectedRank,
  );

  return (
    <div className="ba-figures text-left">
      {platinumCuts.length > 0 && (
        <div>
          <Select
            value={selectedRank.toString()}
            onValueChange={(value) => setSelectedRank(parseInt(value))}
          >
            <SelectTrigger className="w-[115px] h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="min-w-0 w-[115px]">
              {rankOptions.map((rank) => (
                <SelectItem key={rank} value={rank.toString()}>
                  {t("party.summary.platinum.rank").replace(
                    "{n}",
                    rank.toLocaleString(),
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedCut && <b>{selectedCut.score.toLocaleString()}</b>}
        </div>
      )}
      {selectedPartCut && (
        <div>
          {t("party.summary.platinum.subscore")}
          <b>{selectedPartCut.score.toLocaleString()}</b>
        </div>
      )}
      <div>
        <span>
          {t("party.summary.platinum.cleared")} {clearPercent.toFixed(2)}%
        </span>
        {lunaticClearPercent !== undefined && lunaticClearPercent > 0 && (
          <span>
            {t("party.summary.platinum.lunatic").replace(
              "{n}",
              lunaticClearPercent.toFixed(2),
            )}
          </span>
        )}
        <b>{Math.min(clearCount, 20000).toLocaleString()}</b>
      </div>
    </div>
  );
}
