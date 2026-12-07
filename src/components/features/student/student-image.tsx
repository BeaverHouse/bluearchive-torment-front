"use client";

import Image from "next/image";
import React from "react";
import { TooltipProvider } from "@/design-system/components/ui/tooltip";
import { useStudentMaps } from "@/hooks/use-student-maps";
import {
  HybridTooltip,
  HybridTooltipTrigger,
  HybridTooltipContent,
} from "@/design-system/components/ui/custom/hybrid-tooltip";
import { categoryMap } from "@/constants/assault";
import { getCharacterName } from "@/utils/character";
import { getModeIcon, getModeLabelKey } from "@/constants/student-aliases";
import { Shield, Sword } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

interface StudentImageProps {
  code: number;
  size?: number;
  showModeBadge?: boolean;
  missing?: boolean;
  skillOrder?: number;
}

// A short code is the student alone; a long one adds the grade and whether the
// student was borrowed.
function parseCode(code: number) {
  if (code < 100000) return { studentID: code, gradeKey: -1, isAssist: false };
  return {
    studentID: Math.floor(code / 1000),
    gradeKey: Math.floor((code % 1000) / 10),
    isAssist: code % 10 === 1,
  };
}

function frameColor(missing: boolean, isAssist: boolean) {
  if (missing) return "border-destructive";
  return isAssist ? "border-primary" : "border-transparent";
}

// The turn a skill takes, from the first to the fifth.
function skillTurn(skillOrder?: number) {
  return skillOrder !== undefined && skillOrder >= 1 && skillOrder <= 5
    ? skillOrder
    : undefined;
}

function ModeBadge({ studentID }: { studentID: number }) {
  const icon = getModeIcon(studentID);
  if (!icon) return null;
  const Mark = icon === "shield" ? Shield : Sword;
  return (
    <div className="absolute right-0 bottom-0 grid size-4 place-items-center rounded-sm bg-slab text-slab-foreground">
      <Mark className="size-3" />
    </div>
  );
}

function Grade({
  gradeKey,
  isAssist,
}: {
  gradeKey: number;
  isAssist: boolean;
}) {
  const { t } = useTranslations();
  if (gradeKey < 10) return null;
  return (
    <div
      className={`ba-small w-full text-center ${isAssist ? "text-primary" : "ba-dim"}`}
    >
      {t(categoryMap[gradeKey])}
    </div>
  );
}

function TurnBadge({ turn, label }: { turn?: number; label: string }) {
  return (
    <div
      aria-label={label}
      role="img"
      className="ba-order"
      data-late={Number(turn) >= 4 || undefined}
    >
      {turn}
    </div>
  );
}

const CDN_URL = process.env.NEXT_PUBLIC_CDN_URL || "";

// What the tooltip says of a student: the name, the mode a badge marks, and
// whether the student was borrowed.
function nameLine(
  name: string,
  modeLabel: string | undefined,
  isAssist: boolean,
) {
  return `${name}${modeLabel ? ` (${modeLabel})` : ""}${isAssist ? " (A)" : ""}`;
}

/**
 * Single student image with tooltip
 * @param code Student code (5-digit or 8-digit)
 */
export function StudentImage({
  code,
  size = 40,
  showModeBadge = true,
  missing = false,
  skillOrder,
}: StudentImageProps) {
  const { t } = useTranslations();
  const { studentsMap } = useStudentMaps();
  const { studentID, gradeKey, isAssist } = parseCode(code);
  const studentName = getCharacterName(studentID, studentsMap, t);
  const modeLabelKey = showModeBadge ? getModeLabelKey(studentID) : undefined;
  const turn = skillTurn(skillOrder);
  const turnLabel =
    turn && t("party.party.skillOrder").replace("{n}", String(turn));

  return (
    <TooltipProvider>
      <HybridTooltip delayDuration={0}>
        <HybridTooltipTrigger asChild>
          <div className="ba-item cursor-pointer justify-items-center select-none">
            <div className="relative">
              <Image
                src={`${CDN_URL}/batorment/character/${studentID}.webp`}
                alt={studentName}
                width={size}
                height={size}
                className={`rounded border-2 object-cover ${frameColor(missing, isAssist)}`}
                draggable={false}
                loading="lazy"
                // The CDN already serves these as webp at icon size, so the
                // optimizer had nothing to gain and every icon still cost a
                // request and its bandwidth on the host: student icons alone
                // were 60% of all requests to the site.
                unoptimized
                placeholder="empty"
              />
              {showModeBadge && <ModeBadge studentID={studentID} />}
              {turnLabel && <TurnBadge turn={turn} label={turnLabel} />}
            </div>
            <Grade gradeKey={gradeKey} isAssist={isAssist} />
          </div>
        </HybridTooltipTrigger>
        <HybridTooltipContent side="top" sideOffset={5}>
          <p>
            {nameLine(studentName, modeLabelKey && t(modeLabelKey), isAssist)}
          </p>
          {turnLabel && <p className="ba-small text-primary">{turnLabel}</p>}
        </HybridTooltipContent>
      </HybridTooltip>
    </TooltipProvider>
  );
}

export default React.memo(StudentImage);
