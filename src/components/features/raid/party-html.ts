import { palette } from "@/design-system/palette";
import { buildVideoUrl, platformFromVideoId } from "@/types/video";
import { getCharacterName, parseCharacterInfo } from "@/utils/character";

type Translate = (key: string) => string;

export interface CopiedParty {
  /** The rank or the label in its place; empty when the party has neither. */
  standing: string;
  value: number;
  valueSuffix: string;
  parties: number[][];
  videoId?: string;
}

interface Slot {
  name: string;
  growth: string;
  assist: string;
}

function growth(star: number, weapon: number, t: Translate): string {
  if (star === 0) return "";
  if (weapon === 0)
    return t("videoAnalysis.html.starN").replace("{n}", String(star));
  if (star === 5)
    return t("videoAnalysis.html.weaponN").replace("{n}", String(weapon));
  return t("videoAnalysis.html.starWeapon")
    .replace("{star}", String(star))
    .replace("{weapon}", String(weapon));
}

// A short code is the student alone; a long one adds the growth and whether
// the student was borrowed.
function slot(
  char: number,
  studentsMap: Record<string, string>,
  t: Translate,
): Slot {
  const { code, star, weapon, assist } =
    char < 100000
      ? { code: char, star: 0, weapon: 0, assist: 0 }
      : parseCharacterInfo(char)!;
  return {
    name: getCharacterName(code, studentsMap, t),
    growth: growth(star, weapon, t),
    assist: assist ? t("common.assist") : "",
  };
}

const note = (text: string, color: string) =>
  text && `<br><span style="color: ${color}; font-size: 12px;">${text}</span>`;

const cellHtml = (student: Slot | null) =>
  `<td style="border: 1px solid ${palette.paperRule}; padding: 4px 8px; text-align: center;">${
    student
      ? student.name +
        note(student.growth, palette.paperDim) +
        note(student.assist, palette.paperMark)
      : ""
  }</td>`;

const cellText = (student: Slot | null) =>
  student
    ? [student.name, student.growth, student.assist].filter(Boolean).join(" ")
    : "-";

/**
 * A party as it is pasted outside the site, where the site's variables do not
 * reach: a rich editor takes the HTML, which carries the system's paper colors
 * as values, and a plain field takes the same content as lines.
 */
export function partyClipboard(
  party: CopiedParty,
  studentsMap: Record<string, string>,
  t: Translate,
): { html: string; text: string } {
  const heading = [party.standing, `${party.value} ${party.valueSuffix}`]
    .filter(Boolean)
    .join(" ");
  const teams = party.parties.map((team) =>
    team.map((char) => (char === 0 ? null : slot(char, studentsMap, t))),
  );
  const link =
    party.videoId &&
    buildVideoUrl(platformFromVideoId(party.videoId), party.videoId);
  const rows = teams
    .map((team) => `<tr>${team.map(cellHtml).join("")}</tr>`)
    .join("");
  const linkHtml = link
    ? `<p><a href="${link}" style="color: ${palette.paperMark};">${link}</a></p>`
    : "";
  return {
    html: `<div style="font-family: Arial, sans-serif; color: ${palette.paperInk};"><p><b>${heading}</b></p><table style="border-collapse: collapse;">${rows}</table>${linkHtml}</div>`,
    text: [heading, ...teams.map((team) => team.map(cellText).join(", ")), link]
      .filter(Boolean)
      .join("\n"),
  };
}
