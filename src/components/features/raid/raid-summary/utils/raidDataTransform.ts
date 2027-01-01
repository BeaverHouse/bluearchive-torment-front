import { CharTableType, PartyTableType } from "@/types/raid";
import { getCharacterName } from "@/utils/character";

export function createCharTableData(
  filters: Record<string, Record<string, number>>,
  clearCount: number,
  studentsMap: Record<string, string>,
  filterPrefix?: string,
): CharTableType[] {
  return Object.entries(filters)
    .filter(([key]) => (filterPrefix ? key.startsWith(filterPrefix) : true))
    .sort(
      (a, b) =>
        Object.values(b[1]).reduce((sum, cur) => sum + cur, 0) -
        Object.values(a[1]).reduce((sum, cur) => sum + cur, 0),
    )
    .map(([key, value], idx) => ({
      key: (idx + 1).toString(),
      studentId: key,
      name: getCharacterName(Number(key), studentsMap),
      percent: Number(
        (
          (Object.values(value).reduce((sum, cur) => sum + cur, 0) /
            (clearCount || 1)) *
          100
        ).toFixed(2),
      ),
    }));
}

// One row for each rank bucket the summary holds, the narrowest first. A level
// whose clears all rank below the other level's holds one bucket, the whole
// ranking.
export function createPartyCountData(
  partyCounts: Record<string, number[]> = {},
): PartyTableType[] {
  return Object.keys(partyCounts)
    .map((key) => Number(key.slice(2)))
    .sort((a, b) => a - b)
    .map((count, index) => {
      const shares = partyCounts[`in${count}`];
      const total = shares.reduce((a, b) => a + b, 0);
      const percent = (share = 0) => Number(((share / total) * 100).toFixed(2));
      return {
        key: `In ${count}-${index}`,
        one: percent(shares[0]),
        two: percent(shares[1]),
        three: percent(shares[2]),
        fourOrMore: percent(shares[3]),
      };
    });
}
