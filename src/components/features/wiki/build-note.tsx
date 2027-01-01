"use client";

import { useState } from "react";
import { Loader2, Megaphone } from "lucide-react";
import {
  submitWikiFeedback,
  type BuildSlot,
  type StudentBuild,
} from "@/lib/wiki";
import { useTranslations } from "@/lib/i18n";

const SLOT_LABEL: Record<string, string> = {
  ex: "EX",
  basic: "기본",
  enhanced: "강화",
  sub: "서브",
};

// The 스작 doc names the enhanced slot "패시브" and the basic slot "노말"; map
// those words (from compromise-row prose) onto the site's slot keys.
function slotKeyFromText(text: string): BuildSlot["key"] | null {
  const head = text.trim();
  if (/^EX/i.test(head)) return "ex";
  if (/^(기본|노말)/.test(head)) return "basic";
  if (/^(강화|패시브)/.test(head)) return "enhanced";
  if (/^서브/.test(head)) return "sub";
  return null;
}

const ALL_MAX: BuildSlot[] = (["ex", "basic", "enhanced", "sub"] as const).map(
  (key) => ({ key, level: "M", low: false }),
);

function SlotTable({ slots }: { slots: BuildSlot[] }) {
  return (
    <table className="ba-table">
      <thead>
        <tr>
          {slots.map((s) => (
            <th key={s.key}>{SLOT_LABEL[s.key]}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {slots.map((s) => (
            <td key={s.key} className={s.low ? "bg-mark/25" : undefined}>
              {s.level === "M" ? "MAX" : s.level}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

// No-sample state: say so explicitly and collect a tip instead of hiding the
// card — an absent card reads as "we forgot", not "no data yet".
function NoSample({ studentName }: { studentName: string }) {
  const { t } = useTranslations();
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "fail">(
    "idle",
  );

  const send = async () => {
    if (!text.trim() || state === "sending") return;
    setState("sending");
    const ok = await submitWikiFeedback({
      slug: "notes/skill_build_trends",
      comment: `[스작 제보 — ${studentName}] ${text.trim()}`,
    });
    setState(ok ? "done" : "fail");
  };

  if (state === "done") {
    return <p className="text-primary">{t("feedback.thanks")}</p>;
  }

  return (
    <div className="ba-group">
      <p>{t("students.build.noData")}</p>
      <div className="ba-row">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={t("feedback.buildPlaceholder")}
          className="ba-field min-w-0 flex-1"
        />
        <button
          type="button"
          onClick={send}
          disabled={!text.trim() || state === "sending"}
          className="ba-key shrink-0"
        >
          {state === "sending" ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Megaphone />
          )}
          {t("feedback.submit")}
        </button>
      </div>
      {state === "fail" && (
        <p className="ba-small text-destructive">{t("feedback.error")}</p>
      )}
    </div>
  );
}

type Build = NonNullable<StudentBuild>;

/** The slots to show for a build, with the line and its tag over them and the reason under them. */
function buildSummary(build: Build, t: (key: string) => string) {
  if (build.kind === "low-invest") {
    return {
      slots: build.slots,
      headline: t("students.build.recommend"),
      tag:
        build.freq && t("students.build.observed").replace("{n}", build.freq),
      reason: build.reason,
    };
  }
  if (build.kind === "compromise") {
    const key = slotKeyFromText(build.slot);
    return {
      slots: ALL_MAX.map((s) => (s.key === key ? { ...s, low: true } : s)),
      headline: t("students.build.compromise"),
      tag: build.role,
      reason: `${t("students.build.compromiseSlot")}: ${build.slot}`,
    };
  }
  return {
    slots: ALL_MAX,
    headline: t("students.build.full"),
    tag: undefined,
    reason: t(
      build.group === "healer"
        ? "students.build.fullHealer"
        : "students.build.fullDealer",
    ),
  };
}

/** What the student's own weapon does to the enhanced skill, when that skill is held back. */
function WeaponNote({ build, slots }: { build: Build; slots: BuildSlot[] }) {
  const { t } = useTranslations();
  const effect = build.kind === "full-invest" ? undefined : build.weaponEffect;
  const enhancedHeldBack = slots.some(
    (slot) => slot.key === "enhanced" && slot.low,
  );
  if (!effect || !enhancedHeldBack) return null;
  return (
    <div className="ba-item">
      <p>{t("students.build.weaponTitle")}</p>
      <p className="ba-dim ba-small">
        {t(
          effect === "beneficial"
            ? "students.build.weaponBeneficial"
            : "students.build.weaponHarmful",
        )}
      </p>
    </div>
  );
}

// One layout for every case: the 4-slot table is always shown (all-MAX when the
// corpus shows no under-invested slot), followed by the reason line. A student
// with no sample at all gets an explicit no-data state with a tip form.
export function BuildNote({
  build,
  studentName,
}: {
  build: StudentBuild;
  studentName: string;
}) {
  const { t } = useTranslations();

  if (!build) return <NoSample studentName={studentName} />;

  const { slots, headline, tag, reason } = buildSummary(build, t);
  const hasLow = slots.some((s) => s.low);

  return (
    <div className="ba-section">
      <div className="ba-group">
        <div className="ba-row ba-label">
          {headline}
          {tag && <span className="ba-tag">{tag}</span>}
        </div>
        <SlotTable slots={slots} />
        {hasLow && <p className="ba-label">{t("students.build.lowHint")}</p>}
      </div>
      {reason && <p>{reason}</p>}
      <WeaponNote build={build} slots={slots} />
    </div>
  );
}
