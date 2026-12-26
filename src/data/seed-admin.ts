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

export const SEED_PENDING_APPROVALS = {
  totalPending: 3,
  urgentCount: 1,
  categoryMetrics: [
    { name: "Constitutional", count: 1 },
    { name: "Corporate", count: 1 },
  ],
  page: 1,
  totalPages: 1,
  source: "seed" as const,
  items: [
    {
      id: "pending-1",
      slug: "supreme-court-ruling-electoral-act-2022-2027-elections",
      title:
        "The Implication of Recent Supreme Court Rulings on State Autonomy",
      excerpt:
        "Reviewing apex court pronouncements affecting state executive discretion and local government fiscal autonomy.",
      content:
        "Recent Supreme Court pronouncements have sharpened the constitutional boundary between federal oversight, state legislative competence, and local government fiscal autonomy.\n\nCounsel advising public institutions should review statutory remittance procedures and transitional compliance deadlines ahead of upcoming fiscal cycles.",
      categoryName: "Constitutional",
      categorySlug: "constitutional",
      authorName: "Dr. Adebayo O.",
      date: "Oct 24, 2024",
      isUrgent: true,
    },
    {
      id: "pending-2",
      slug: "ma-structuring-cross-border-tech-acquisitions",
      title:
        "Navigating Mergers and Acquisitions in the Tech Sector: A Regulatory Overview",
      excerpt:
        "Key FCCPC clearance thresholds, IP assignment structures, and cross-border tax considerations for technology M&A.",
      content:
        "Technology sector consolidation in West Africa increasingly triggers multi-jurisdictional merger reviews, data-localization covenants, and intellectual property due diligence.\n\nTransaction teams should align FCCPC pre-closing notifications with escrow release milestones to minimize regulatory closing risk.",
      categoryName: "Corporate",
      categorySlug: "corporate",
      authorName: "Chiamaka N.",
      date: "Oct 23, 2024",
      isUrgent: false,
    },
    {
      id: "pending-3",
      slug: "digital-privacy-state-surveillance-fundamental-rights-enforcement",
      title:
        "Digital Privacy Rights in the Age of Surveillance: A Comparative Analysis",
      excerpt:
        "Comparing Section 37 constitutional safeguards and NDPA 2023 obligations against regional human rights standards.",
      content:
        "Balancing lawful state interception powers with fundamental privacy protections under Section 37 of the 1999 Constitution remains an urgent frontier for human rights litigation.\n\nThis comparative review evaluates judicial warrant requirements and remedies before the Federal High Court and regional tribunals.",
      categoryName: "Human Rights",
      categorySlug: "human-rights",
      authorName: "Femi K.",
      date: "Oct 21, 2024",
      isUrgent: false,
    },
  ],
};

export const SEED_STAFF_MEMBERS = [
  {
    id: "staff-amina-yusuf",
    email: "amina.yusuf@judesblawg.com",
    fullName: "Dr. Amina Yusuf, SAN",
    initials: "AY",
    title: "Senior Editor",
    avatarUrl: "/images/staff/amina-yusuf.jpg",
    role: "EDITOR" as const,
    isActive: true,
    lastLoginAt: "2024-10-24T08:30:00.000Z",
  },
  {
    id: "staff-chukwudi-eze",
    email: "chukwudi.eze@judesblawg.com",
    fullName: "Chukwudi Eze",
    initials: "CE",
    title: "Legal Researcher",
    avatarUrl: "/images/staff/chukwudi-eze.jpg",
    role: "CONTRIBUTOR" as const,
    isActive: true,
    lastLoginAt: "2024-10-23T14:15:00.000Z",
  },
  {
    id: "staff-funke-ojo",
    email: "funke.ojo@judesblawg.com",
    fullName: "Funke Ojo",
    initials: "FO",
    title: "Guest Contributor",
    avatarUrl: null,
    role: "CONTRIBUTOR" as const,
    isActive: false,
    lastLoginAt: "2024-08-12T09:00:00.000Z",
  },
];
