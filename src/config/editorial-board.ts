export interface EditorialBoardMember {
  name: string;
  initials: string;
  designation?: string;
}

export const EDITORIAL_BOARD_MEMBERS: readonly EditorialBoardMember[] = [
  {
    name: "Augustine Alegeh SAN",
    initials: "AA",
    designation: "Senior Advocate of Nigeria",
  },
  {
    name: "Ferdinand Orbih SAN",
    initials: "FO",
    designation: "Senior Advocate of Nigeria",
  },
  {
    name: "Sam Zibiri SAN",
    initials: "SZ",
    designation: "Senior Advocate of Nigeria",
  },
  {
    name: "Adeniji Kazeem SAN",
    initials: "AK",
    designation: "Senior Advocate of Nigeria",
  },
  {
    name: "Williams Onyema Omenuwa",
    initials: "WO",
  },
  {
    name: "Felix Patrick Eghie Sugaba",
    initials: "FS",
  },
] as const;
