export type DashboardPostStatus = "Published" | "Pending Review" | "Draft";

export interface DashboardPublication {
  id: string;
  slug: string;
  title: string;
  category: string;
  author: string;
  status: DashboardPostStatus;
  date: string;
}

export interface EditorialActivityItem {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
  highlight: boolean;
}

export interface DashboardOverviewData {
  kpis: {
    publishedBriefs: number;
    publishedDelta: string;
    pendingApprovals: number;
    activeContributors: number;
    practiceAreasCount: number;
    monthlyReadership: string;
    readershipDelta: string;
  };
  publications: DashboardPublication[];
  activity: EditorialActivityItem[];
  source: "database" | "seed";
}

export const SEED_DASHBOARD_DATA: DashboardOverviewData = {
  kpis: {
    publishedBriefs: 142,
    publishedDelta: "+8 this month",
    pendingApprovals: 3,
    activeContributors: 12,
    practiceAreasCount: 4,
    monthlyReadership: "24.8k",
    readershipDelta: "+14.2% vs. last month",
  },
  publications: [
    {
      id: "dash-1",
      slug: "supreme-court-ruling-electoral-act-2022-2027-elections",
      title: "Supreme Court Clarifies Jurisdiction in Pre-Election Disputes",
      category: "Constitutional",
      author: "A. Ogunleye",
      status: "Pending Review",
      date: "Oct 24, 2024",
    },
    {
      id: "dash-2",
      slug: "navigating-new-cama-regulations-tech-startups",
      title: "CAMA 2020: Navigating Beneficial Ownership Disclosures",
      category: "Corporate",
      author: "C. Nwosu",
      status: "Published",
      date: "Oct 22, 2024",
    },
    {
      id: "dash-3",
      slug: "electronic-evidence-nigerian-courts-admissibility-hurdles",
      title: "Enforcement of Foreign Arbitral Awards in Nigerian Courts",
      category: "Litigation",
      author: "T. Ibrahim",
      status: "Pending Review",
      date: "Oct 21, 2024",
    },
    {
      id: "dash-4",
      slug: "right-to-privacy-digital-age-ndpa-2023",
      title: "Digital Rights and Data Privacy Under the NDPA 2023",
      category: "Human Rights",
      author: "E. Adebayo",
      status: "Draft",
      date: "Oct 19, 2024",
    },
    {
      id: "dash-5",
      slug: "tax-implications-remote-work-nigerian-entities",
      title: "Taxation of Cross-Border Digital Services in Nigeria",
      category: "Corporate",
      author: "F. Balogun",
      status: "Published",
      date: "Oct 16, 2024",
    },
  ],
  activity: [
    {
      id: "act-1",
      actor: "A. Ogunleye",
      action: "submitted a brief for review.",
      timestamp: "2 HOURS AGO",
      highlight: true,
    },
    {
      id: "act-2",
      actor: "Chief Editor",
      action: "published CAMA 2020 analysis.",
      timestamp: "OCT 22, 2024",
      highlight: false,
    },
    {
      id: "act-3",
      actor: "T. Ibrahim",
      action: "updated Arbitration draft.",
      timestamp: "OCT 21, 2024",
      highlight: false,
    },
  ],
  source: "seed",
};
