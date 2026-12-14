"use client";

import { useState } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/design-system/components/ui/card";
import { Input } from "@/design-system/components/ui/input";
import { Button } from "@/design-system/components/ui/button";
import { Plus, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/design-system/components/ui/select";
import { scoreInfo } from "@/constants/score";
import { parseTimeToSeconds, formatSecondsToTime } from "@/utils/time";
import { useTranslations } from "@/lib/i18n";
import { ContextHelp } from "@/components/common/context-help";
import { useSeasonScores } from "@/hooks/use-season-scores";
import { RaidScoreRank, SeasonField, type Clear } from "./raid-score-rank";

type Difficulty =
  | "normal"
  | "hard"
  | "veryHard"
  | "hardcore"
  | "extreme"
  | "insane"
  | "torment"
  | "lunatic";
type TimeLimit = "3min" | "4min" | "4min30s";

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  normal: "Normal",
  hard: "Hard",
  veryHard: "Very Hard",
  hardcore: "Hardcore",
  extreme: "Extreme",
  insane: "Insane",
  torment: "Torment",
  lunatic: "Lunatic",
};

const MAX_TIME_SECONDS = 3600; // 60분

interface CalculatorItem {
  id: number;
  difficulty: Difficulty;
  timeLimit: TimeLimit;
  timeInput: string;
  scoreInput: string;
  calculatedTime: string;
  calculatedScore: string;
}

// 기본 점수 계산 (base + HP 점수)
function getBaseScore(difficulty: Difficulty, timeLimit: TimeLimit): number {
  const info = scoreInfo[difficulty];
  if (timeLimit === "3min") return info.threeMinuteBase;
  if (timeLimit === "4min30s") return info.fourAndHalfMinuteBase;
  return info.fourMinuteBase;
}

// 시간으로 점수 계산
function calculateScoreFromTime(
  timeSeconds: number,
  difficulty: Difficulty,
  timeLimit: TimeLimit,
): number {
  if (timeSeconds > MAX_TIME_SECONDS) return 0;

  const baseScore = getBaseScore(difficulty, timeLimit);
  const timeBonus = scoreInfo[difficulty].timeBonus;
  const score = baseScore + (MAX_TIME_SECONDS - timeSeconds) * timeBonus;

  return Math.max(0, Math.floor(score));
}

// 점수로 시간 계산
function calculateTimeFromScore(
  score: number,
  difficulty: Difficulty,
  timeLimit: TimeLimit,
): number {
  const baseScore = getBaseScore(difficulty, timeLimit);
  const timeBonus = scoreInfo[difficulty].timeBonus;
  const timeSeconds = MAX_TIME_SECONDS - (score - baseScore) / timeBonus;

  return Math.max(0, Math.min(MAX_TIME_SECONDS, timeSeconds));
}

// The clear a score comes from: at one time limit each difficulty reaches its
// own band of scores, so the score names its difficulty and its time.
function clearOfScore(score: number, timeLimit: TimeLimit): Clear | undefined {
  const difficulty = (Object.keys(DIFFICULTY_LABELS) as Difficulty[]).find(
    (level) => {
      const base = getBaseScore(level, timeLimit);
      const top = base + MAX_TIME_SECONDS * scoreInfo[level].timeBonus;
      return score >= base && score <= top;
    },
  );
  return (
    difficulty && {
      difficulty: DIFFICULTY_LABELS[difficulty],
      seconds: calculateTimeFromScore(score, difficulty, timeLimit),
    }
  );
}

export function RaidScoreCalculator() {
  const { t } = useTranslations();
  const [season, setSeason] = useState("");
  const { scores, isLoading, isError } = useSeasonScores(season);
  const [items, setItems] = useState<CalculatorItem[]>([
    {
      id: 1,
      difficulty: "torment",
      timeLimit: "3min",
      timeInput: "",
      scoreInput: "",
      calculatedTime: "",
      calculatedScore: "",
    },
  ]);

  const addItem = () => {
    if (items.length >= 3) return;

    setItems([
      ...items,
      {
        id: Date.now(),
        difficulty: "torment",
        timeLimit: "3min",
        timeInput: "",
        scoreInput: "",
        calculatedTime: "",
        calculatedScore: "",
      },
    ]);
  };

  const removeItem = (id: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const updateDifficulty = (id: number, difficulty: Difficulty) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          // 난이도가 변경되면 입력값 초기화
          return {
            ...item,
            difficulty,
            timeInput: "",
            scoreInput: "",
            calculatedTime: "",
            calculatedScore: "",
          };
        }
        return item;
      }),
    );
  };

  const updateTimeLimit = (id: number, timeLimit: TimeLimit) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          // 시간 제한이 변경되면 입력값 초기화
          return {
            ...item,
            timeLimit,
            timeInput: "",
            scoreInput: "",
            calculatedTime: "",
            calculatedScore: "",
          };
        }
        return item;
      }),
    );
  };

  const updateTime = (id: number, timeInput: string) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const seconds = parseTimeToSeconds(timeInput);
          let scoreInput = "";

          if (seconds !== null) {
            const score = calculateScoreFromTime(
              seconds,
              item.difficulty,
              item.timeLimit,
            );
            scoreInput = score.toString();
          }

          return {
            ...item,
            timeInput,
            scoreInput,
            calculatedScore: "",
            calculatedTime: "",
          };
        }
        return item;
      }),
    );
  };

  const updateScore = (id: number, scoreInput: string) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const score = parseInt(scoreInput);
          let timeInput = "";

          if (!isNaN(score)) {
            const seconds = calculateTimeFromScore(
              score,
              item.difficulty,
              item.timeLimit,
            );
            timeInput = formatSecondsToTime(seconds);
          }

          return {
            ...item,
            scoreInput,
            timeInput,
            calculatedTime: "",
            calculatedScore: "",
          };
        }
        return item;
      }),
    );
  };

  // 총 점수 계산
  const getTotalScore = () => {
    return items.reduce((total, item) => {
      if (item.scoreInput) {
        const score = parseInt(item.scoreInput);
        return total + (isNaN(score) ? 0 : score);
      }
      return total;
    }, 0);
  };

  const totalScore = getTotalScore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("calc.raid.cardTitle")}</CardTitle>
        <ContextHelp
          label={t("common.contextHelp")}
          title={t("calc.help.raid.title")}
          items={[
            t("calc.help.raid.elapsed"),
            t("calc.help.raid.limit"),
            t("calc.help.raid.total"),
            t("calc.help.reset"),
          ]}
          align="start"
        />
        {totalScore > 0 && (
          <span className="ba-value ml-auto">
            <small>{t("calc.totalScore")}</small>
            {totalScore.toLocaleString()}
          </span>
        )}
        <CardDescription>{t("calc.raid.cardDesc")}</CardDescription>
      </CardHeader>
      <div className="ba-rows">
        <SeasonField value={season} onChange={setSeason} />
        {items.map((item, index) => (
          <div key={item.id} className="ba-list">
            <div className="ba-row ba-row-apart">
              {t("calc.itemTitle").replace("{n}", String(index + 1))}
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="ba-flat"
                >
                  <X />
                </button>
              )}
            </div>
            <div className="ba-list grid-cols-2">
              <div className="ba-group">
                <label className="ba-label">{t("calc.field.difficulty")}</label>
                <Select
                  value={item.difficulty}
                  onValueChange={(value) =>
                    updateDifficulty(item.id, value as Difficulty)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(DIFFICULTY_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="ba-group">
                <label className="ba-label">{t("calc.field.timeLimit")}</label>
                <Select
                  value={item.timeLimit}
                  onValueChange={(value) =>
                    updateTimeLimit(item.id, value as TimeLimit)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3min">
                      {t("calc.timeLimit.3min")}
                    </SelectItem>
                    <SelectItem value="4min">
                      {t("calc.timeLimit.4min")}
                    </SelectItem>
                    <SelectItem value="4min30s">
                      {t("calc.timeLimit.4min30s")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="ba-list md:grid-cols-2">
              <div className="ba-group">
                <label className="ba-label">{t("calc.field.timeInput")}</label>
                <Input
                  placeholder={t("calc.placeholder.time")}
                  value={item.timeInput}
                  onChange={(e) => updateTime(item.id, e.target.value)}
                  inputMode="text"
                />
              </div>

              <div className="ba-group">
                <label className="ba-label">{t("common.score")}</label>
                <Input
                  type="number"
                  placeholder={t("calc.placeholder.scoreRaid")}
                  value={item.scoreInput}
                  onChange={(e) => updateScore(item.id, e.target.value)}
                  inputMode="numeric"
                />
              </div>
            </div>

            <div className="ba-dim ba-small">
              <p>
                {t("calc.raid.baseScore").replace(
                  "{n}",
                  getBaseScore(
                    item.difficulty,
                    item.timeLimit,
                  ).toLocaleString(),
                )}
              </p>
              <p>
                {t("calc.raid.timeBonus").replace(
                  "{n}",
                  scoreInfo[item.difficulty].timeBonus.toLocaleString(),
                )}
              </p>
            </div>

            {season &&
              (isLoading ? (
                <p className="ba-dim ba-small">{t("common.loading")}</p>
              ) : isError ? (
                <p className="text-destructive">{t("calc.rank.loadError")}</p>
              ) : (
                <RaidScoreRank
                  scores={scores}
                  score={parseInt(item.scoreInput)}
                  toClear={(score) => clearOfScore(score, item.timeLimit)}
                />
              ))}
          </div>
        ))}

        {items.length < 3 && (
          <div>
            <Button onClick={addItem} variant="outline" className="w-full">
              <Plus />
              {t("calc.add")} ({items.length}/3)
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
