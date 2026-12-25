"use client";

import { useQuery } from "@tanstack/react-query";
import {
  postListResponseSchema,
  type PostListQuery,
  type PostListResponse,
} from "@/schemas/post";

async function fetchPosts(
  params: Partial<PostListQuery>
): Promise<PostListResponse> {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set("q", params.q);
  if (params.category) searchParams.set("category", params.category);
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.offset) searchParams.set("offset", String(params.offset));

  const qs = searchParams.toString();
  const response = await fetch(`/api/posts${qs ? `?${qs}` : ""}`);

  if (!response.ok) {
    throw new Error("Unable to load publications.");
  }

  const json: unknown = await response.json();
  return postListResponseSchema.parse(json);
}

export function usePosts(
  params: Partial<PostListQuery> = {},
  options?: { initialData?: PostListResponse; enabled?: boolean }
) {
  return useQuery({
    queryKey: ["posts", params],
    queryFn: () => fetchPosts(params),
    initialData: options?.initialData,
    enabled: options?.enabled ?? true,
  });
}
