export interface EditorialBoardMember {
  name: string;
  initials: string;
  image: string;
  designation?: string;
}

export const EDITORIAL_BOARD_MEMBERS: readonly EditorialBoardMember[] = [
  {
    name: "Augustine Alegeh SAN",
    initials: "AA",
    image: "/images/editorial-board/Augustine Alegeh SAN.jpg",
    designation: "Senior Advocate of Nigeria",
  },
  {
    name: "Ferdinand Orbih SAN",
    initials: "FO",
    image: "/images/editorial-board/Ferdinand Orbih SAN.jpeg",
    designation: "Senior Advocate of Nigeria",
  },
  {
    name: "Sam Zibiri SAN",
    initials: "SZ",
    image: "/images/editorial-board/Sam Zibiri SAN.jpeg",
    designation: "Senior Advocate of Nigeria",
  },
  {
    name: "Adeniji Kazeem SAN",
    initials: "AK",
    image: "/images/editorial-board/Adeniji Kazeem SAN.jpg",
    designation: "Senior Advocate of Nigeria",
  },
  {
    name: "Williams Onyema Omenuwa",
    initials: "WO",
    image: "/images/editorial-board/Williams Onyema Omenuwa.jpg.jpeg",
  },
  {
    name: "Felix Patrick Eghie Sugaba",
    initials: "FS",
    image: "/images/editorial-board/Felix Patrick Eghie Sugaba.jpeg",
  },
] as const;
