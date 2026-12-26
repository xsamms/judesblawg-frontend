import type { Comment } from "@/schemas/comment";

export const SEED_COMMENTS: Comment[] = [
  {
    id: "comment-kemi-ojo",
    postSlug: "implications-new-corporate-governance-code-emerging-startups",
    parentId: null,
    authorName: "Kemi Ojo, Esq.",
    content:
      "Excellent analysis on the ESG reporting metrics. The administrative friction you mentioned is already a major point of contention for Series A startups. We need more clarity from the regulatory bodies on tiered compliance.",
    createdAt: "2024-10-24T16:00:00.000Z",
  },
  {
    id: "comment-chike-obi",
    postSlug: "implications-new-corporate-governance-code-emerging-startups",
    parentId: null,
    authorName: "Chike Obi",
    content:
      "I agree with the strategic advantage premise. However, finding qualified independent board members who understand the startup ecosystem remains a significant challenge.",
    createdAt: "2024-10-23T18:00:00.000Z",
  },
];
