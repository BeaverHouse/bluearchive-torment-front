"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/design-system/components/ui/card";
import { Input } from "@/design-system/components/ui/input";
import { Textarea } from "@/design-system/components/ui/textarea";
import { BasicInfoEditorProps } from "./types";
import { useTranslations } from "@/lib/i18n";

export function BasicInfoEditor({
  score,
  description,
  onUpdateScore,
  onUpdateDescription,
}: BasicInfoEditorProps) {
  const { t } = useTranslations();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("videoAnalysis.edit.basicInfo")}</CardTitle>
      </CardHeader>
      <CardContent className="ba-list">
        <div className="ba-group">
          <label className="ba-label">{t("common.score")}</label>
          <Input
            type="number"
            value={score}
            onChange={(e) => onUpdateScore(parseInt(e.target.value) || 0)}
            placeholder={t("videoAnalysis.edit.scorePlaceholder")}
            className="h-9 w-full"
          />
        </div>
        <div className="ba-group">
          <label className="ba-label">{t("common.description")}</label>
          <Textarea
            value={description || ""}
            onChange={(e) => onUpdateDescription(e.target.value)}
            placeholder={t("videoAnalysis.edit.descriptionPlaceholder")}
            rows={3}
            className="w-full resize-none"
          />
        </div>
      </CardContent>
    </Card>
  );
}
