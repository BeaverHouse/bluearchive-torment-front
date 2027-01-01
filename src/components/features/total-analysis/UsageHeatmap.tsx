"use client";

import { Fragment, useMemo } from "react";
import { CharacterAnalysis, RaidAnalysis } from "@/types/total-analysis";
import {
  categorizeAssault,
  ALL_BOSSES,
  bossDisplayName,
  subtypeDisplayName,
} from "@/utils/total-analysis";
import { useRaids } from "@/hooks/use-raids";
import { useTranslations } from "@/lib/i18n";
import { getRaidName } from "@/hooks/use-raids";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/design-system/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/design-system/components/ui/tooltip";

interface UsageHeatmapProps {
  characterData: CharacterAnalysis;
  raidAnalyses: RaidAnalysis[];
}

// 가로축: 대결전 속성 4개 + 총력전 + LUNATIC
const COLUMN_TYPES = ["폭발", "관통", "신비", "진동", "총력전", "LUNATIC"];
// The shares, in percent, at which the scale steps up, and each step's name.
const HEAT_BOUNDS = [1, 10, 30, 50, 90];
const HEAT_LABELS = ["~1%", "1~10%", "10~30%", "30~50%", "50~90%", "90%~"];

export function UsageHeatmap({
  characterData,
  raidAnalyses,
}: UsageHeatmapProps) {
  const { t, locale } = useTranslations();
  const { raids } = useRaids();

  // lunaticClearCount 맵 생성
  const lunaticClearMap = useMemo(() => {
    const map = new Map<string, number>();
    raidAnalyses.forEach((ra) => {
      map.set(ra.raidId, ra.lunaticClearCount);
    });
    return map;
  }, [raidAnalyses]);

  // 그리드 데이터 생성
  const gridData = useMemo(() => {
    const map = new Map<
      string,
      {
        userCount: number;
        lunaticUserCount: number;
        raidId: string;
        raidName: string;
      }
    >();

    characterData.usageHistory.forEach((history) => {
      const { boss, subcategory } = categorizeAssault(raids, history.raidId);
      if (!boss || !subcategory) return;

      const raidInfo = raids.find((r) => r.id === history.raidId);
      const raidName = raidInfo
        ? getRaidName(raidInfo, locale)
        : history.raidId;

      // 대결전인지 총력전인지 구분
      const isRaid = history.raidId.startsWith("3S");

      if (isRaid) {
        // 대결전: 폭발/관통/신비/진동
        const key = `${boss}-${subcategory}`;
        map.set(key, {
          userCount: history.userCount,
          lunaticUserCount: history.lunaticUserCount,
          raidId: history.raidId,
          raidName,
        });
      } else {
        // 총력전: 총력전 열과 LUNATIC 열 모두에 사용
        const keyAssault = `${boss}-총력전`;
        const keyLunatic = `${boss}-LUNATIC`;

        map.set(keyAssault, {
          userCount: history.userCount,
          lunaticUserCount: history.lunaticUserCount,
          raidId: history.raidId,
          raidName,
        });
        map.set(keyLunatic, {
          userCount: history.userCount,
          lunaticUserCount: history.lunaticUserCount,
          raidId: history.raidId,
          raidName,
        });
      }
    });

    return map;
  }, [characterData, raids, locale]);

  // 유효한 셀 확인
  const validCells = useMemo(() => {
    const set = new Set<string>();

    ALL_BOSSES.forEach((boss) => {
      const inRaid = raids.some(
        (r) =>
          r.id.startsWith("3S") && categorizeAssault(raids, r.id).boss === boss,
      );
      const inAssault = raids.some(
        (r) =>
          r.id.startsWith("S") && categorizeAssault(raids, r.id).boss === boss,
      );

      if (inRaid) {
        ["폭발", "관통", "신비", "진동"].forEach((type) => {
          const exists = raids.some((r) => {
            const { boss: b, subcategory } = categorizeAssault(raids, r.id);
            return b === boss && subcategory === type;
          });
          if (exists) set.add(`${boss}-${type}`);
        });
      }
      if (inAssault) {
        set.add(`${boss}-총력전`);
        set.add(`${boss}-LUNATIC`);
      }
    });

    return set;
  }, [raids]);

  // 퍼센트 계산
  const getPercent = (
    colType: string,
    data:
      | {
          userCount: number;
          lunaticUserCount: number;
          raidId: string;
        }
      | undefined,
  ) => {
    if (!data) return 0;

    if (colType === "LUNATIC") {
      // LUNATIC: lunaticUserCount / lunaticClearCount
      const clearCount = lunaticClearMap.get(data.raidId) || 1;
      return (data.lunaticUserCount / clearCount) * 100;
    } else {
      // 대결전 또는 총력전: userCount / 20000
      return (data.userCount / 20000) * 100;
    }
  };

  // The step of the scale a share falls on: none at all, then one step for
  // each bound it reaches.
  const heatStep = (percent: number) =>
    percent === 0
      ? 0
      : 1 + HEAT_BOUNDS.filter((bound) => percent >= bound).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("totalAnalysis.usageHeatmap.title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="ba-section mx-auto w-fit">
            {/* One grid, so the column names stand over their cells. */}
            <div className="ba-item grid-cols-[auto_repeat(6,88px)] items-center">
              <div />
              {COLUMN_TYPES.map((type) => (
                <div key={type} className="ba-small text-center">
                  {subtypeDisplayName(type, t)}
                </div>
              ))}

              {ALL_BOSSES.map((boss) => (
                <Fragment key={boss}>
                  <div className="ba-small text-right whitespace-nowrap">
                    {bossDisplayName(boss, t)}
                  </div>
                  {COLUMN_TYPES.map((colType) => {
                    const key = `${boss}-${colType}`;
                    const isValid = validCells.has(key);
                    const data = gridData.get(key);
                    const percent = getPercent(colType, data);

                    return (
                      <TooltipProvider key={colType}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              data-heat={isValid ? heatStep(percent) : 0}
                              className={`ba-heat h-7 transition-colors ${
                                isValid
                                  ? "hover:ring-2 ring-primary cursor-pointer"
                                  : "cursor-default opacity-20"
                              }`}
                            />
                          </TooltipTrigger>
                          {isValid && data && (
                            <TooltipContent>
                              <p>
                                {bossDisplayName(boss, t)}{" "}
                                {subtypeDisplayName(colType, t)}
                              </p>
                              {colType === "LUNATIC" ? (
                                <>
                                  <p>
                                    {t("totalAnalysis.usageHeatmap.usageCount")}
                                    : {data.lunaticUserCount.toLocaleString()}
                                  </p>
                                  <p>
                                    {t("totalAnalysis.usageHeatmap.clearCount")}
                                    :{" "}
                                    {(
                                      lunaticClearMap.get(data.raidId) || 0
                                    ).toLocaleString()}
                                  </p>
                                </>
                              ) : (
                                <p>
                                  {t("totalAnalysis.usageHeatmap.usageCount")}:{" "}
                                  {data.userCount.toLocaleString()}
                                </p>
                              )}
                              <p>
                                {t("totalAnalysis.usageHeatmap.usageRate")}:{" "}
                                {percent.toFixed(1)}%
                              </p>
                              <p className="ba-dim ba-small">
                                {data.raidName.replace(
                                  /^(총력전|대결전)\s+/,
                                  "",
                                )}
                              </p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    );
                  })}
                </Fragment>
              ))}
            </div>

            {/* Legend */}
            <div className="ba-row ba-row-wrap">
              <span className="ba-label">
                {t("totalAnalysis.usageHeatmap.legendLabel")}
              </span>
              {HEAT_LABELS.map((label, index) => (
                <div key={label} className="ba-item flex items-center">
                  <div className="ba-heat size-2.5" data-heat={index + 1} />
                  <span className="ba-small">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
