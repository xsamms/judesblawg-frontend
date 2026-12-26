"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  updateStaffPermissionsResponseSchema,
  type StaffPermissions,
  type UpdateStaffPermissionsResponse,
} from "@/schemas/permissions";
import {
  staffListResponseSchema,
  staffMutationResponseSchema,
  type CreateStaffInput,
  type StaffListResponse,
  type StaffMutationResponse,
  type UpdateStaffInput,
} from "@/schemas/staff";

async function fetchStaff(
  limit: number,
  offset: number
): Promise<StaffListResponse> {
  const response = await fetch(
    `/api/admin/staff?limit=${limit}&offset=${offset}`
  );
  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to load staff directory.";
    throw new Error(message);
  }
  return staffListResponseSchema.parse(json);
}

async function postStaff(
  input: CreateStaffInput
): Promise<StaffMutationResponse> {
  const response = await fetch("/api/admin/staff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to create staff member.";
    throw new Error(message);
  }
  return staffMutationResponseSchema.parse(json);
}

async function patchStaff(params: {
  id: string;
  input: UpdateStaffInput;
}): Promise<StaffMutationResponse> {
  const response = await fetch(
    `/api/admin/staff/${encodeURIComponent(params.id)}`,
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
        : "Failed to update staff member.";
    throw new Error(message);
  }
  return staffMutationResponseSchema.parse(json);
}

export function useStaffDirectory(
  limit: number,
  initialData?: StaffListResponse
) {
  return useQuery({
    queryKey: ["admin-staff", limit],
    queryFn: () => fetchStaff(limit, 0),
    initialData,
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: postStaff,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-staff"] });
    },
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: patchStaff,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-staff"] });
    },
  });
}

async function patchStaffPermissions(params: {
  id: string;
  permissions: StaffPermissions;
}): Promise<UpdateStaffPermissionsResponse> {
  const response = await fetch(
    `/api/admin/staff/${encodeURIComponent(params.id)}/permissions`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params.permissions),
    }
  );
  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to save permissions.";
    throw new Error(message);
  }
  return updateStaffPermissionsResponseSchema.parse(json);
}

export function useUpdateStaffPermissions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: patchStaffPermissions,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-staff"] });
    },
  });
}
