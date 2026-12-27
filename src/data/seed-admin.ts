export const SEED_PENDING_APPROVALS = {
  totalPending: 0,
  urgentCount: 0,
  categoryMetrics: [
    { name: "Constitutional", count: 0 },
    { name: "Corporate", count: 0 },
  ],
  page: 1,
  totalPages: 1,
  source: "seed" as const,
  items: [] as {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    categoryName: string;
    categorySlug: string;
    authorName: string;
    date: string;
    isUrgent: boolean;
  }[],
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
