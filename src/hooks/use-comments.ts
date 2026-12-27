"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  commentListResponseSchema,
  createCommentResponseSchema,
  type CommentListResponse,
  type CreateCommentInput,
  type CreateCommentResponse,
} from "@/schemas/comment";

const commentsKey = (slug: string) => ["post-comments", slug] as const;

async function fetchComments(slug: string): Promise<CommentListResponse> {
  const response = await fetch(
    `/api/posts/${encodeURIComponent(slug)}/comments`
  );
  if (!response.ok) {
    throw new Error("Unable to load discussion.");
  }
  const json: unknown = await response.json();
  return commentListResponseSchema.parse(json);
}

async function postComment(
  slug: string,
  input: CreateCommentInput
): Promise<CreateCommentResponse> {
  const response = await fetch(
    `/api/posts/${encodeURIComponent(slug)}/comments`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }
  );

  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Failed to submit your response.";
    throw new Error(message);
  }

  return createCommentResponseSchema.parse(json);
}

export function useComments(slug: string, initialData?: CommentListResponse) {
  return useQuery({
    queryKey: commentsKey(slug),
    queryFn: () => fetchComments(slug),
    initialData,
  });
}

export function useCreateComment(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCommentInput) => postComment(slug, input),
    onSuccess: (result) => {
      if (result.mode === "preview") {
        queryClient.setQueryData<CommentListResponse>(
          commentsKey(slug),
          (previous) => ({
            source: previous?.source ?? "seed",
            comments: [result.comment, ...(previous?.comments ?? [])],
          })
        );
      } else {
        queryClient.invalidateQueries({ queryKey: commentsKey(slug) });
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      }
    },
  });
}
