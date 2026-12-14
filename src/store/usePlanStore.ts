import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/** A party picked for one raid: the party itself, so it holds when ranks move. */
export interface PlannedParty {
  raidId: string;
  score: number;
  partyData: number[][];
  videoId?: string;
}

interface PlanState {
  /** One party a raid. */
  parties: PlannedParty[];
  pick: (party: PlannedParty) => void;
  drop: (raidId: string) => void;
  setAll: (parties: PlannedParty[]) => void;
}

const usePlanStore = create(
  persist<PlanState>(
    (set) => ({
      parties: [],
      pick: (party) =>
        set((state) => ({
          parties: [
            ...state.parties.filter(({ raidId }) => raidId !== party.raidId),
            party,
          ],
        })),
      drop: (raidId) =>
        set((state) => ({
          parties: state.parties.filter((party) => party.raidId !== raidId),
        })),
      setAll: (parties) => set({ parties }),
    }),
    { name: "BA_PLAN_V1", storage: createJSONStorage(() => localStorage) },
  ),
);

export default usePlanStore;

const BASE = 36;

/**
 * A plan as an address's values, one a party: the raid, the score, the video
 * and each team's students, numbers in base 36 to keep the address short.
 */
export const planLink = (parties: PlannedParty[]) =>
  parties.map(({ raidId, score, partyData, videoId = "" }) =>
    [
      raidId,
      score.toString(BASE),
      videoId,
      ...partyData.map((team) =>
        team.map((code) => code.toString(BASE)).join("-"),
      ),
    ].join("."),
  );

export const readPlanLink = (values: string[]): PlannedParty[] =>
  values.map((value) => {
    const [raidId, score, videoId, ...teams] = value.split(".");
    return {
      raidId,
      score: parseInt(score, BASE),
      partyData: teams.map((team) =>
        team.split("-").map((code) => parseInt(code, BASE)),
      ),
      videoId: videoId || undefined,
    };
  });
