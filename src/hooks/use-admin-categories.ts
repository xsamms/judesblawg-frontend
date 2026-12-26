"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminCategoriesResponseSchema,
  categoryMutationResponseSchema,
  type AdminCategoriesResponse,
  type CategoryMutationResponse,
  type CreateCategoryInput,
  type UpdateCategoryInput,
} from "@/schemas/category";

async function fetchCategories(): Promise<AdminCategoriesResponse> {
  const response = await fetch("/api/admin/categories");
  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to load categories.";
    throw new Error(message);
  }
  return adminCategoriesResponseSchema.parse(json);
}

async function postCategory(
  input: CreateCategoryInput
): Promise<CategoryMutationResponse> {
  const response = await fetch("/api/admin/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to create category.";
    throw new Error(message);
  }
  return categoryMutationResponseSchema.parse(json);
}

async function patchCategory(params: {
  id: string;
  input: UpdateCategoryInput;
}): Promise<CategoryMutationResponse> {
  const response = await fetch(
    `/api/admin/categories/${encodeURIComponent(params.id)}`,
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
        : "Failed to update category.";
    throw new Error(message);
  }
  return categoryMutationResponseSchema.parse(json);
}

async function deleteCategoryRequest(id: string): Promise<void> {
  const response = await fetch(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
  if (!response.ok) {
    const json: unknown = await response.json();
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to delete category.";
    throw new Error(message);
  }
}

export function useAdminCategories(initialData?: AdminCategoriesResponse) {
  return useQuery({
    queryKey: ["admin-categories"],
    queryFn: fetchCategories,
    initialData,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: postCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: patchCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCategoryRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    },
  });
}
