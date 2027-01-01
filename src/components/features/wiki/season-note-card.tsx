"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { trackEvent } from "@/utils/analytics";
import {
  aronaSeasonLine,
  findReportByRaidId,
  firstParagraph,
  type WikiDoc,
} from "@/lib/wiki";
import { getRaidTerrain, useRaids } from "@/hooks/use-raids";
import { useTranslations } from "@/lib/i18n";

// Arona's season note, always in view as the lead of the summary. The season →
// report mapping comes from the wiki itself (report frontmatter raid_ids). No
// report → nothing renders (no empty box).
export function SeasonNoteCard({ raidId }: { raidId: string }) {
  const { t, locale } = useTranslations();
  const { raids } = useRaids();
  const [doc, setDoc] = useState<WikiDoc | null>(null);

  useEffect(() => {
    let alive = true;
    setDoc(null);
    findReportByRaidId(raidId).then((d) => {
      if (!alive) return;
      setDoc(d);
      if (d) trackEvent("wiki_note_view", { context: "party", slug: d.slug });
    });
    return () => {
      alive = false;
    };
  }, [raidId]);

  if (!doc) return null;

  // Prefer the report's Arona-voice season line; fall back to the headline
  // definition so seasons without the comment section still show something.
  const excerpt = aronaSeasonLine(doc.body) || firstParagraph(doc.body);
  if (!excerpt) return null;
  const raid = raids.find((item) => item.id === raidId);
  const terrain = raid ? getRaidTerrain(raid, locale) : null;
  // A report's title often names the terrain already.
  const unnamedTerrain =
    terrain && !doc.frontmatter.title?.includes(terrain) && terrain;

  return (
    <div className="ba-lead text-left">
      <Image src="/arona.webp" alt="ARONA" width={40} height={40} />
      <div className="ba-item">
        <div className="ba-row ba-row-wrap ba-small">
          <b>{t("wiki.note.title")}</b>
          <span className="ba-dim">{doc.frontmatter.title}</span>
          {unnamedTerrain && <span className="ba-dim">{unnamedTerrain}</span>}
        </div>
        <p>{excerpt}</p>
        <div className="ba-row ba-row-wrap ba-small">
          <Link href={`/guide/${doc.slug}`} className="ba-link">
            {t("party.note.full")}
          </Link>
          <Link href="/guide" className="ba-link">
            {t("common.askArona")}
          </Link>
        </div>
      </div>
    </div>
  );
}
