"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  aronaCardComment,
  findReportByRaidId,
  type AronaCardSection,
} from "@/lib/wiki";

// Arona's per-card aside on the summary tab. The text comes from the season
// report's "## 아로나 코멘트" section — one bullet per card, written in her
// voice, optionally scoped per difficulty or Grand Assault armor — so the site
// never invents analysis: no matching bullet for this card+scope, no strip.
export function AronaCardComment({
  raidId,
  section,
  lunatic,
}: {
  raidId: string;
  section: AronaCardSection;
  lunatic: boolean;
}) {
  const [text, setText] = useState<string>("");

  useEffect(() => {
    let alive = true;
    setText("");
    findReportByRaidId(raidId).then((doc) => {
      if (!alive || !doc) return;
      setText(aronaCardComment(doc.body, section, lunatic ? "L" : "T", raidId));
    });
    return () => {
      alive = false;
    };
  }, [raidId, section, lunatic]);

  if (!text) return null;

  return (
    <p className="ba-note">
      <Image src="/arona.webp" alt="ARONA" width={28} height={28} />
      {text}
    </p>
  );
}
