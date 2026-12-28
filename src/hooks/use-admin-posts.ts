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
  adminPostsListSchema,
  dashboardOverviewSchema,
  type AdminPostsListData,
  type DashboardOverviewData,
  type DashboardStatusFilter,
} from "@/schemas/dashboard";
import {
  createPostResponseSchema,
  type CreatePostInput,
  type CreatePostResponse,
} from "@/schemas/post";

async function fetchDashboard(
  statusFilter: DashboardStatusFilter
): Promise<DashboardOverviewData> {
  const response = await fetch(
    `/api/admin/dashboard?status=${encodeURIComponent(statusFilter)}`
  );
  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to load dashboard overview.";
    throw new Error(message);
  }
  return dashboardOverviewSchema.parse(json);
}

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

async function patchPost(params: {
  id: string;
  input: CreatePostInput;
}): Promise<CreatePostResponse> {
  const response = await fetch(
    `/api/admin/posts/${encodeURIComponent(params.id)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params.input),
    }
  );

  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to update publication.";
    throw new Error(message);
  }

  return createPostResponseSchema.parse(json);
}

async function deletePostRequest(id: string): Promise<void> {
  const response = await fetch(
    `/api/admin/posts/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
  if (!response.ok) {
    const json: unknown = await response.json();
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to delete publication.";
    throw new Error(message);
  }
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

async function fetchAdminPostsList(params: {
  status: DashboardStatusFilter;
  q: string;
  limit: number;
}): Promise<AdminPostsListData> {
  const search = new URLSearchParams({
    status: params.status,
    limit: String(params.limit),
    offset: "0",
  });
  if (params.q) {
    search.set("q", params.q);
  }
  const response = await fetch(`/api/admin/posts?${search.toString()}`);
  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to load publications.";
    throw new Error(message);
  }
  return adminPostsListSchema.parse(json);
}

export function useAdminPostsList(
  params: { status: DashboardStatusFilter; q: string; limit: number },
  initialData?: AdminPostsListData
) {
  return useQuery({
    queryKey: ["admin-posts", params.status, params.q, params.limit],
    queryFn: () => fetchAdminPostsList(params),
    initialData,
  });
}

export function useDashboardOverview(
  statusFilter: DashboardStatusFilter,
  initialData?: DashboardOverviewData
) {
  return useQuery({
    queryKey: ["admin-dashboard", statusFilter],
    queryFn: () => fetchDashboard(statusFilter),
    initialData,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-approvals"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
}

export function useUpdatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patchPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-approvals"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePostRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-approvals"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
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
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}
