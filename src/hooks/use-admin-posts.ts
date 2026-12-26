"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  pendingApprovalsResponseSchema,
  updatePostStatusResponseSchema,
  type PendingApprovalsResponse,
  type UpdatePostStatusInput,
  type UpdatePostStatusResponse,
} from "@/schemas/approvals";
import {
  createPostResponseSchema,
  type CreatePostInput,
  type CreatePostResponse,
} from "@/schemas/post";

async function submitPost(input: CreatePostInput): Promise<CreatePostResponse> {
  const response = await fetch("/api/admin/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to save publication.";
    throw new Error(message);
  }

  return createPostResponseSchema.parse(json);
}

async function fetchApprovals(page: number): Promise<PendingApprovalsResponse> {
  const response = await fetch(`/api/admin/approvals?page=${page}`);
  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to load pending approvals.";
    throw new Error(message);
  }
  return pendingApprovalsResponseSchema.parse(json);
}

async function patchPostStatus(params: {
  id: string;
  status: UpdatePostStatusInput["status"];
}): Promise<UpdatePostStatusResponse> {
  const response = await fetch(
    `/api/admin/posts/${encodeURIComponent(params.id)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: params.status }),
    }
  );

  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to update publication status.";
    throw new Error(message);
  }

  return updatePostStatusResponseSchema.parse(json);
}

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-approvals"] });
    },
  });
}

export function usePendingApprovals(
  page: number,
  initialData?: PendingApprovalsResponse
) {
  return useQuery({
    queryKey: ["admin-approvals", page],
    queryFn: () => fetchApprovals(page),
    initialData,
  });
}

export function useUpdatePostStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patchPostStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-approvals"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}
