"use client";

import { useMemo } from "react";
import { TotalAnalysisData } from "@/types/total-analysis";
import { categorizeAssault } from "@/utils/total-analysis";
import { useRaids } from "@/hooks/use-raids";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/design-system/components/ui/card";
import { useTranslations } from "@/lib/i18n";
import { bossDisplayName } from "@/utils/total-analysis";

interface LunaticClearChartProps {
  data: TotalAnalysisData;
}

export function LunaticClearChart({ data }: LunaticClearChartProps) {
  const { t } = useTranslations();
  const { raids } = useRaids();

  const chartData = useMemo(() => {
    return data.raidAnalyses
      .filter((raid) => raid.raidId.startsWith("S"))
      .map((raid) => {
        const { boss } = categorizeAssault(raids, raid.raidId);
        // S82 형식으로 시즌 번호 추출 (-0 같은 서브넘버 제거)
        const seasonNum = raid.raidId.replace("S", "").split("-")[0];
        const displayName = boss
          ? `S${seasonNum} ${bossDisplayName(boss, t)}`
          : raid.raidId;
        return {
          name: displayName,
          count: raid.lunaticClearCount,
          raidId: raid.raidId,
        };
      });
  }, [data, raids, t]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("totalAnalysis.lunaticChart.title")}</CardTitle>
      </CardHeader>
      <CardContent className="ba-chart h-[250px] sm:h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--primary)"
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor="var(--primary)"
                  stopOpacity={0.05}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="name"
              interval={0}
              angle={-45}
              textAnchor="end"
              height={90}
            />
            <YAxis />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--popover)",
                border: 0,
                borderRadius: "var(--radius-tile)",
                boxShadow: "var(--popup-shadow)",
                color: "var(--foreground)",
              }}
              itemStyle={{ color: "var(--primary)" }}
              cursor={{ stroke: "var(--key-edge)", strokeWidth: 1 }}
            />
            <Area
              type="linear"
              dataKey="count"
              stroke="var(--primary)"
              strokeWidth={2}
              fill="url(#colorCount)"
              name={t("totalAnalysis.lunaticChart.areaName")}
              dot={{ fill: "var(--card)", stroke: "var(--primary)", r: 3 }}
              activeDot={{ r: 5, fill: "var(--accent)", stroke: "var(--slab)" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
