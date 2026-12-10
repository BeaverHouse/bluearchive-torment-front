"use client";

import { useMemo } from "react";
import { CharacterAnalysis } from "@/types/total-analysis";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/design-system/components/ui/card";
import { categoryMap } from "@/constants/assault";
import { useTranslations } from "@/lib/i18n";

interface StarDistChartProps {
  characterData: CharacterAnalysis;
}

// Star levels deepen in the game's star yellow, weapon levels in its blue.
const STAR_COLORS: Record<string, string> = {
  "30": "color-mix(in srgb, var(--accent) 40%, var(--muted))",
  "40": "color-mix(in srgb, var(--accent) 70%, var(--muted))",
  "50": "var(--accent)",
  "51": "color-mix(in srgb, var(--primary) 40%, var(--muted))",
  "52": "color-mix(in srgb, var(--primary) 60%, var(--muted))",
  "53": "color-mix(in srgb, var(--primary) 80%, var(--muted))",
  "54": "var(--primary)",
};

// 성급 키 순서
const STAR_ORDER = ["30", "40", "50", "51", "52", "53", "54"];

export function StarDistChart({ characterData }: StarDistChartProps) {
  const { t } = useTranslations();
  const { chartData, latestRaidName } = useMemo(() => {
    if (!characterData.starDistribution) {
      return { chartData: [], latestRaidName: "" };
    }

    const starDist = characterData.starDistribution;

    // raidId가 없으면 빈 데이터 반환
    if (!starDist.raidId) {
      return { chartData: [], latestRaidName: "" };
    }

    // raidId 형식: S80 (총력전), 3S26 (대결전)
    let raidName: string;
    if (starDist.raidId.startsWith("3S")) {
      const num = starDist.raidId.replace("3S", "");
      raidName = `${t("raid.eliminate")} S${num}`;
    } else {
      raidName = `${t("common.totalAssault")} ${starDist.raidId}`;
    }

    // 합계 계산
    let total = 0;
    Object.values(starDist.distribution).forEach((count) => {
      total += count;
    });

    // 파이 차트 데이터 생성
    const data = Object.entries(starDist.distribution)
      .map(([key, count]) => {
        const label = categoryMap[key] ? t(categoryMap[key]) : key;
        const percent = total > 0 ? (count / total) * 100 : 0;
        return {
          key,
          name: label,
          value: Math.round(percent * 10) / 10,
          count,
        };
      })
      .filter((d) => d.value > 0)
      .sort((a, b) => {
        const aIdx = STAR_ORDER.indexOf(a.key);
        const bIdx = STAR_ORDER.indexOf(b.key);
        return aIdx - bIdx;
      });

    return { chartData: data, latestRaidName: raidName };
  }, [characterData, t]);

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("totalAnalysis.starDist.title")}</CardTitle>
        </CardHeader>
        <CardContent className="ba-dim grid h-[200px] place-items-center">
          {t("totalAnalysis.starDist.empty")}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("totalAnalysis.starDist.title")}</CardTitle>
        <span className="ba-dim ba-small ml-auto">
          {t("totalAnalysis.starDist.basis").replace("{n}", latestRaidName)}
        </span>
      </CardHeader>
      <CardContent className="flex flex-1 items-center justify-center">
        {/* PC: 가로 배치, 모바일: 세로 배치 */}
        <div className="ba-section sm:flex sm:items-center">
          {/* Pie Chart - 모바일에서 크기 축소 */}
          <div className="h-[140px] w-[140px] sm:h-[180px] sm:w-[180px] flex-shrink-0 justify-self-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={72}
                  paddingAngle={2}
                  dataKey="value"
                  label={false}
                  labelLine={false}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      style={{ fill: STAR_COLORS[entry.key] }}
                      stroke="transparent"
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0)
                      return null;
                    const data = payload[0].payload;
                    return (
                      <div className="ba-box rounded-sm bg-popover shadow-(--popup-shadow)">
                        <p>{data.name}</p>
                        <p>
                          {data.value}% (
                          {t("totalAnalysis.starDist.persons").replace(
                            "{n}",
                            data.count.toLocaleString(),
                          )}
                          )
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend - 색깔과 퍼센트 붙임 */}
          <div className="ba-row ba-row-wrap justify-center sm:flex-col sm:items-start sm:justify-start">
            {chartData.map((entry) => (
              <div key={entry.name} className="ba-item flex items-center">
                <div
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: STAR_COLORS[entry.key] }}
                />
                <span className="ba-label">{entry.name}</span>
                <span className="ba-small">{entry.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
