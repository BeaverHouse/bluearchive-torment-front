"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/design-system/components/ui/dialog";
import { Button } from "@/design-system/components/ui/button";
import { Input } from "@/design-system/components/ui/input";
import { X } from "lucide-react";
import Image from "next/image";
import { useStudentMaps } from "@/hooks/use-student-maps";
import { matchesStudentSearch } from "@/utils/search";
import useSearchModeStore from "@/store/useSearchModeStore";
import { getModeIcon } from "@/constants/student-aliases";
import { Shield, Sword } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

const STRIKER_MAX = 4;
const SPECIAL_MAX = 2;

function isStrikerCode(code: number): boolean {
  return code >= 10000 && code < 20000;
}

function isSpecialCode(code: number): boolean {
  return code >= 20000 && code < 30000;
}

function StudentSlot({
  code,
  name,
  onClick,
  onClear,
}: {
  code: number | null;
  name?: string;
  onClick: () => void;
  onClear?: () => void;
}) {
  const { t } = useTranslations();
  if (code === null) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="aspect-square w-full max-w-12 rounded border border-dashed border-muted-foreground/40 hover:border-primary hover:bg-primary/5 transition-colors flex items-center justify-center text-muted-foreground"
        aria-label={t("combo.slot.addAria")}
      >
        +
      </button>
    );
  }
  return (
    <div className="relative aspect-square w-full max-w-12">
      <Image
        src={`${
          process.env.NEXT_PUBLIC_CDN_URL || ""
        }/batorment/character/${code}.webp`}
        alt={name ?? String(code)}
        width={48}
        height={48}
        className="object-cover rounded w-full h-full"
        draggable={false}
        unoptimized
      />
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-background border hover:bg-destructive hover:text-destructive-foreground transition-colors"
          aria-label={t("combo.slot.removeAria")}
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

export default function ComboSelector() {
  const { t } = useTranslations();
  const { studentsMap, studentSearchMap, isLoaded } = useStudentMaps();
  const comboCodes = useSearchModeStore((s) => s.comboCodes);
  const toggleComboCode = useSearchModeStore((s) => s.toggleComboCode);
  const clearCombo = useSearchModeStore((s) => s.clearCombo);

  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const strikers = comboCodes.filter(isStrikerCode);
  const specials = comboCodes.filter(isSpecialCode);

  const strikerSlots: (number | null)[] = [
    ...strikers,
    ...Array(STRIKER_MAX - strikers.length).fill(null),
  ].slice(0, STRIKER_MAX);
  const specialSlots: (number | null)[] = [
    ...specials,
    ...Array(SPECIAL_MAX - specials.length).fill(null),
  ].slice(0, SPECIAL_MAX);

  const allStudents = React.useMemo(() => {
    const list: { id: number; name: string }[] = [];
    for (const [idStr, name] of Object.entries(studentsMap)) {
      const id = Number(idStr);
      if (!Number.isFinite(id)) continue;
      list.push({ id, name });
    }
    return list.sort((a, b) => a.name.localeCompare(b.name, "ko"));
  }, [studentsMap]);

  const filtered = React.useMemo(() => {
    if (!searchQuery.trim()) return allStudents;
    return allStudents.filter((s) =>
      matchesStudentSearch(String(s.id), searchQuery, studentSearchMap),
    );
  }, [allStudents, searchQuery, studentSearchMap]);

  const filteredStrikers = filtered.filter((s) => isStrikerCode(s.id));
  const filteredSpecials = filtered.filter((s) => isSpecialCode(s.id));

  const selectedSet = new Set(comboCodes);

  const renderRoleSection = (
    title: string,
    list: { id: number; name: string }[],
    role: "striker" | "special",
  ) => {
    const reachedLimit =
      role === "striker"
        ? strikers.length >= STRIKER_MAX
        : specials.length >= SPECIAL_MAX;
    return (
      <section className="ba-section">
        <h3 className="ba-dim">{title}</h3>
        {list.length > 0 ? (
          <div className="ba-group grid-cols-[repeat(auto-fill,minmax(80px,1fr))]">
            {list.map(({ id, name }) => {
              const selected = selectedSet.has(id);
              const disabled = !selected && reachedLimit;
              const modeIcon = getModeIcon(id);
              return (
                <button
                  key={id}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleComboCode(id)}
                  className={`ba-item justify-items-center rounded border transition-colors ${
                    selected
                      ? "border-primary bg-primary/10"
                      : disabled
                        ? "border-transparent opacity-30 cursor-not-allowed"
                        : "border-transparent hover:border-muted-foreground/30"
                  }`}
                  title={name}
                >
                  <div className="relative w-full aspect-square">
                    <Image
                      src={`${
                        process.env.NEXT_PUBLIC_CDN_URL || ""
                      }/batorment/character/${id}.webp`}
                      alt={name}
                      fill
                      sizes="80px"
                      className={`object-cover rounded ${
                        selected ? "" : "grayscale opacity-70"
                      }`}
                      draggable={false}
                      unoptimized
                    />
                    {modeIcon && (
                      <div className="absolute bottom-0 right-0 flex size-4 items-center justify-center bg-slab text-slab-foreground rounded-sm">
                        {modeIcon === "shield" ? (
                          <Shield className="h-3 w-3" />
                        ) : (
                          <Sword className="h-3 w-3" />
                        )}
                      </div>
                    )}
                  </div>
                  <span className="ba-small text-center w-full truncate">
                    {name}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="ba-small ba-dim">{t("common.noResults")}</div>
        )}
      </section>
    );
  };

  return (
    <div className="ba-group">
      {/* 6 슬롯 (striker 4 | special 2) */}
      <div className="ba-roster">
        {strikerSlots.map((code, i) => (
          <StudentSlot
            key={`s-${i}`}
            code={code}
            name={code ? studentsMap[String(code)] : undefined}
            onClick={() => setOpen(true)}
            onClear={code ? () => toggleComboCode(code) : undefined}
          />
        ))}
        {specialSlots.map((code, i) => (
          <StudentSlot
            key={`sp-${i}`}
            code={code}
            name={code ? studentsMap[String(code)] : undefined}
            onClick={() => setOpen(true)}
            onClear={code ? () => toggleComboCode(code) : undefined}
          />
        ))}
      </div>

      <div className="ba-row">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setOpen(true)}
        >
          {t("common.selectStudents")}
        </Button>
        {comboCodes.length > 0 && (
          <Button type="button" size="sm" variant="ghost" onClick={clearCombo}>
            {t("combo.clearAll")}
          </Button>
        )}
      </div>

      {comboCodes.length === 0 && (
        <p className="ba-small ba-dim">{t("combo.helpText")}</p>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{t("common.selectStudents")}</DialogTitle>
            <DialogDescription>
              {t("combo.dialog.description")
                .replace("{striker}", String(STRIKER_MAX))
                .replace("{special}", String(SPECIAL_MAX))}
            </DialogDescription>
          </DialogHeader>
          <Input
            type="text"
            placeholder={t("common.studentSearchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="overflow-y-auto flex-1">
            {!isLoaded ? (
              <div className="ba-empty">{t("common.loadingStudents")}</div>
            ) : (
              <div className="ba-stack">
                {renderRoleSection(
                  t("combo.dialog.section.striker")
                    .replace("{current}", String(strikers.length))
                    .replace("{max}", String(STRIKER_MAX)),
                  filteredStrikers,
                  "striker",
                )}
                {renderRoleSection(
                  t("combo.dialog.section.special")
                    .replace("{current}", String(specials.length))
                    .replace("{max}", String(SPECIAL_MAX)),
                  filteredSpecials,
                  "special",
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
