export interface RaidInfo {
  id: string;
  /** Legacy single-language title; equals name_ko when produced by data-process. */
  name: string;
  /** Per-locale titles (data-process feat/raids-multilang). May be absent on older payloads. */
  name_ko?: string;
  name_en?: string;
  name_zh?: string;
  top_level: string;
  party_updated: boolean;
  /** ISO timestamp of the season start. Absent on payloads data-process wrote before it added the field. */
  start_date?: string;
  /** ISO timestamp of the season's start on the Korean and global servers; absent until announced. */
  ko_start_date?: string;
}

export interface PartyData {
  rank: number;
  score: number;
  partyData: number[][];
  skillOrders?: number[][];
  video_id?: string;
  raid_id?: string;
}

export interface RaidData {
  parties: PartyData[];
  minPartys: number;
  maxPartys: number;
}

export interface YoutubeLinkInfo {
  userId: number;
  youtubeUrl: string;
  score: number;
}

export interface FilterData {
  filters: Record<string, Record<string, number>>;
  assistFilters: Record<string, Record<string, number>>;
}

export interface FilterOption {
  value: number;
  label: string;
  children?: FilterOption[];
}

export interface RaidComponentProps {
  season: string;
  studentsMap: Record<string, string>;
  studentSearchMap?: Record<
    string,
    { nameJa: string; nameKo: string; searchKeywords: string[] | null }
  >;
  level: string;
  seasonDescription?: string;
  seasonNameKo?: string;
}

// Summary 관련 타입
export interface PlatinumCut {
  rank: number;
  score: number;
}

export interface EssentialCharacter {
  studentId: number;
  ratio: number;
}

export interface HighImpactCharacter {
  studentId: number;
  rankGap: number;
  topRank: number;
  withoutBestRank: number;
}

export interface CharTableType {
  key: string;
  studentId: string;
  name: string;
  percent: number;
}

export interface Assistant {
  studentId: string;
  name: string;
  percent: number;
}

export interface PartyTableType {
  key: string;
  one: number;
  two: number;
  three: number;
  fourOrMore: number;
}

export interface RaidSummaryData {
  clearCount: number;
  filters: Record<string, Record<string, number>>;
  assistFilters: Record<string, Record<string, number>>;
  partyCounts: Record<string, number[]>;
  top5Partys: Array<[string, number]>;
  platinumCuts?: PlatinumCut[];
  partPlatinumCuts?: PlatinumCut[];
  essentialCharacters?: EssentialCharacter[];
  highImpactCharacters?: HighImpactCharacter[];
  minUEUser?: {
    rank: number;
    score: number;
    ueCount: number;
    partyData: number[][];
    skillOrders?: number[][];
  };
  maxPartyUser?: {
    rank: number;
    score: number;
    partyData: number[][];
    skillOrders?: number[][];
  };
}
