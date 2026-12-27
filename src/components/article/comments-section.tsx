"use client";

import { Reply, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useComments, useCreateComment } from "@/hooks/use-comments";
import { cn } from "@/lib/cn";
import { formatRelativeTime } from "@/lib/format";
import {
  createCommentSchema,
  type Comment,
  type CommentListResponse,
} from "@/schemas/comment";

interface CommentsSectionProps {
  postSlug: string;
  initialData: CommentListResponse;
}

export function CommentsSection({
  postSlug,
  initialData,
}: CommentsSectionProps) {
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState("");
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const { data } = useComments(postSlug, initialData);
  const createComment = useCreateComment(postSlug);

  const comments = data?.comments ?? [];
  const topLevelComments = comments.filter((comment) => !comment.parentId);
  const repliesByParent = new Map<string, Comment[]>();

  for (const comment of comments) {
    if (comment.parentId) {
      const existing = repliesByParent.get(comment.parentId) ?? [];
      existing.push(comment);
      repliesByParent.set(comment.parentId, existing);
    }
  }

  // Sort replies oldest-first so threaded exchanges read chronologically.
  for (const replies of repliesByParent.values()) {
    replies.sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    setStatusMessage(null);
    createComment.reset();

    const parsed = createCommentSchema.safeParse({
      authorName: authorName.trim() || undefined,
      content,
      parentId: replyingTo?.id ?? null,
      website,
    });

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Please check your response."
      );
      return;
    }

    createComment.mutate(parsed.data, {
      onSuccess: (result) => {
        setContent("");
        setWebsite("");
        setReplyingTo(null);
        setStatusMessage(
          result.mode === "preview"
            ? "Response posted in preview mode. Set DATABASE_URL to persist comments via Prisma."
            : "Your response has been published."
        );
      },
    });
  };

  return (
    <section id="discourse" className="mb-12">
      <div className="mb-6 flex items-baseline justify-between border-b border-on-surface pb-2">
        <h3 className="font-headline-md text-headline-md text-on-surface">
          Professional Discourse
        </h3>
        <span className="font-label-caps text-label-caps text-on-surface-variant">
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mb-8" noValidate>
        {/* Hidden honeypot field against automated spam bots */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="comment-website">Website</label>
          <input
            id="comment-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>

        {replyingTo && (
          <div className="mb-3 flex items-center justify-between border border-primary bg-surface-container-low px-3 py-2">
            <span className="font-label-caps text-label-caps text-primary">
              Replying to {replyingTo.authorName}
            </span>
            <button
              type="button"
              aria-label="Cancel reply"
              onClick={() => setReplyingTo(null)}
              className="cursor-pointer text-on-surface-variant hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="mb-3">
          <label
            htmlFor="comment-author"
            className="mb-1.5 block font-label-caps text-label-caps text-on-surface-variant"
          >
            Your Name (Optional)
          </label>
          <input
            id="comment-author"
            type="text"
            maxLength={80}
            value={authorName}
            onChange={(event) => setAuthorName(event.target.value)}
            placeholder="e.g., Kemi Ojo, Esq."
            className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md text-on-surface outline-none transition-all focus:border-2 focus:border-primary"
          />
        </div>

        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="comment"
            className="block font-label-caps text-label-caps text-on-surface"
          >
            Contribute to the discussion
          </label>
          <span className="text-xs text-on-surface-variant">
            {content.length}/2000
          </span>
        </div>

        <textarea
          id="comment"
          rows={4}
          maxLength={2000}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Draft your response..."
          className="w-full resize-none border border-on-surface bg-transparent p-3 font-body-md text-body-md text-on-surface outline-none transition-all focus:border-2 focus:border-primary focus:ring-0"
        />

        {(validationError || createComment.error) && (
          <p
            role="alert"
            className="mt-3 border border-error bg-error-container px-3 py-2 font-body-md text-body-md text-on-error-container"
          >
            {validationError ?? createComment.error?.message}
          </p>
        )}

        {statusMessage && (
          <p
            role="status"
            className="mt-3 border border-on-surface bg-surface-container px-3 py-2 font-body-md text-body-md text-on-surface"
          >
            {statusMessage}
          </p>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={createComment.isPending}
            className="cursor-pointer rounded bg-primary px-6 py-2 font-label-caps text-label-caps text-on-primary transition-colors duration-200 hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createComment.isPending
              ? "Submitting..."
              : replyingTo
                ? "Post Reply"
                : "Submit Contribution"}
          </button>
        </div>
      </form>

      {topLevelComments.length === 0 ? (
        <p className="border-l border-on-surface py-2 pl-4 font-body-md text-body-md text-on-surface-variant">
          No contributions yet. Start the discussion above.
        </p>
      ) : (
        <div className="space-y-6">
          {topLevelComments.map((comment, index) => {
            const replies = repliesByParent.get(comment.id) ?? [];
            return (
              <div
                key={comment.id}
                className={cn(
                  "py-2 pl-4",
                  index === 0
                    ? "border-l-2 border-primary"
                    : "border-l border-on-surface"
                )}
              >
                <div className="mb-2 flex flex-wrap items-center gap-3">
                  <span className="font-body-md text-body-md font-bold text-on-surface">
                    {comment.authorName}
                  </span>
                  <span
                    suppressHydrationWarning
                    className="font-label-caps text-label-caps text-on-surface-variant"
                  >
                    {formatRelativeTime(comment.createdAt)}
                  </span>
                </div>

                <p className="whitespace-pre-line break-words font-body-md text-body-md text-on-surface-variant">
                  {comment.content}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setReplyingTo(comment);
                    document.getElementById("comment")?.focus();
                  }}
                  className="mt-2 flex cursor-pointer items-center gap-1 font-label-caps text-label-caps text-primary hover:underline"
                >
                  <Reply className="h-4 w-4" /> Reply
                </button>

                {replies.length > 0 && (
                  <div className="mt-4 space-y-4">
                    {replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="border-l border-surface-dim py-1 pl-4"
                      >
                        <div className="mb-1 flex flex-wrap items-center gap-3">
                          <span className="font-body-md text-body-md font-bold text-on-surface">
                            {reply.authorName}
                          </span>
                          <span
                            suppressHydrationWarning
                            className="font-label-caps text-label-caps text-on-surface-variant"
                          >
                            {formatRelativeTime(reply.createdAt)}
                          </span>
                        </div>
                        <p className="whitespace-pre-line break-words font-body-md text-body-md text-on-surface-variant">
                          {reply.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
