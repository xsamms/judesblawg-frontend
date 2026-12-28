"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, Globe, RotateCcw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  FeaturedArtworkUpload,
  type UploadedArtwork,
} from "@/components/admin/featured-artwork-upload";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import {
  useCreatePost,
  useDeletePost,
  useUpdatePost,
} from "@/hooks/use-admin-posts";
import { parseTagsInput, slugify } from "@/lib/slug";
import { createPostSchema, type Category, type MediaType } from "@/schemas/post";

export interface EditablePost {
  id: string;
  title: string;
  slug: string;
  authorName: string;
  excerpt: string;
  content: string;
  categoryId: string;
  tags: string[];
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  cloudinaryPublicId: string | null;
  mediaType: MediaType;
  isFeatured: boolean;
  publishedAt?: string;
}

function toDateTimeLocalValue(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

interface CreatePostFormProps {
  categories: Category[];
  defaultAuthorName: string;
  canPublishDirectly: boolean;
  canDelete?: boolean;
  initialPost?: EditablePost;
}

export function CreatePostForm({
  categories,
  defaultAuthorName,
  canPublishDirectly,
  canDelete = false,
  initialPost,
}: CreatePostFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialPost);
  const createPost = useCreatePost();
  const updatePost = useUpdatePost();
  const deletePost = useDeletePost();

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [slug, setSlug] = useState(initialPost?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    Boolean(initialPost?.slug)
  );
  const [authorName, setAuthorName] = useState(
    initialPost?.authorName ?? defaultAuthorName
  );
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? "");
  const [categoryId, setCategoryId] = useState(
    initialPost?.categoryId ?? categories[0]?.id ?? ""
  );
  const [tagsRaw, setTagsRaw] = useState(
    initialPost?.tags?.join(", ") ?? ""
  );
  const [artwork, setArtwork] = useState<UploadedArtwork | null>(
    initialPost?.coverImageUrl
      ? {
          url: initialPost.coverImageUrl,
          publicId: initialPost.cloudinaryPublicId ?? "",
          mediaType: initialPost.mediaType,
        }
      : null
  );
  const [coverImageAlt, setCoverImageAlt] = useState(
    initialPost?.coverImageAlt ?? ""
  );
  const [isFeatured, setIsFeatured] = useState(initialPost?.isFeatured ?? false);
  const [publishedAt, setPublishedAt] = useState(() =>
    toDateTimeLocalValue(initialPost?.publishedAt)
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [editorKey, setEditorKey] = useState(0);

  const isPending =
    createPost.isPending || updatePost.isPending || deletePost.isPending;
  const activeError =
    validationError ??
    createPost.error?.message ??
    updatePost.error?.message ??
    deletePost.error?.message ??
    null;
  const savedPost = isEditing ? updatePost.data?.post : createPost.data?.post;

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (!slugManuallyEdited) {
      setSlug(slugify(nextTitle));
    }
  };

  const handleSlugChange = (nextValue: string) => {
    setSlugManuallyEdited(true);
    setSlug(
      nextValue
        .toLowerCase()
        .replace(/[^a-z0-9-\s]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-{2,}/g, "-")
    );
  };

  const handleResetSlug = () => {
    setSlugManuallyEdited(false);
    setSlug(slugify(title));
  };

  const handleSubmit = (
    targetStatus: "draft" | "pending_review" | "published"
  ) => {
    setValidationError(null);
    createPost.reset();
    updatePost.reset();

    const normalizedSlug = slug.trim().replace(/^-+|-+$/g, "");

    let normalizedPublishedAt: string | undefined;
    if (publishedAt.trim()) {
      const parsedDate = new Date(publishedAt);
      if (Number.isNaN(parsedDate.getTime())) {
        setValidationError("Please enter a valid publication date and time.");
        return;
      }
      normalizedPublishedAt = parsedDate.toISOString();
    }

    const parsed = createPostSchema.safeParse({
      title,
      slug: normalizedSlug || undefined,
      authorName: authorName.trim() || undefined,
      excerpt: excerpt.trim() || undefined,
      content,
      categoryId,
      tags: parseTagsInput(tagsRaw),
      coverImageUrl: artwork?.url ?? null,
      coverImageAlt: coverImageAlt.trim() || title.trim() || null,
      cloudinaryPublicId: artwork?.publicId || null,
      mediaType: artwork?.mediaType ?? "image",
      isFeatured,
      status: targetStatus,
      publishedAt: normalizedPublishedAt,
    });

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Please complete required fields."
      );
      return;
    }

    if (initialPost) {
      updatePost.mutate(
        { id: initialPost.id, input: parsed.data },
        {
          onSuccess: (res) => {
            setSlug(res.post.slug);
            router.refresh();
          },
        }
      );
      return;
    }

    createPost.mutate(parsed.data, {
      onSuccess: () => {
        setTitle("");
        setSlug("");
        setSlugManuallyEdited(false);
        setAuthorName(defaultAuthorName);
        setContent("");
        setExcerpt("");
        setTagsRaw("");
        setArtwork(null);
        setCoverImageAlt("");
        setIsFeatured(false);
        setPublishedAt("");
        setEditorKey((prev) => prev + 1);
        router.refresh();
      },
    });
  };

  const handleDelete = () => {
    if (!initialPost) return;
    if (
      !window.confirm(
        `Permanently delete "${initialPost.title}"? This cannot be undone.`
      )
    ) {
      return;
    }

    deletePost.mutate(initialPost.id, {
      onSuccess: () => {
        router.push("/admin");
        router.refresh();
      },
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-container-max flex-col gap-section-gap p-gutter lg:p-10">
      <section className="flex flex-col gap-6">
        {isEditing && (
          <Link
            href="/admin"
            className="inline-flex w-fit items-center gap-2 font-label-caps text-label-caps text-on-surface-variant hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        )}

        <header className="flex flex-col justify-between gap-4 border-b border-on-surface pb-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              {isEditing ? "Edit Publication" : "Draft Publication"}
            </h1>
            <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
              {isEditing
                ? "Update headline, SEO slug, content, or publication status."
                : "Author an official legal insight or editorial."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {isEditing && canDelete && (
              <button
                type="button"
                disabled={isPending}
                onClick={handleDelete}
                className="inline-flex cursor-pointer items-center gap-2 border border-error px-4 py-3 font-label-caps text-label-caps uppercase tracking-widest text-error transition-colors hover:bg-error-container disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            )}

            <button
              type="button"
              disabled={isPending}
              onClick={() => handleSubmit("draft")}
              className="cursor-pointer border border-on-surface px-5 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-60"
            >
              Save Draft
            </button>

            {canPublishDirectly && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleSubmit("pending_review")}
                className="cursor-pointer border border-primary px-5 py-3 font-label-caps text-label-caps uppercase tracking-widest text-primary transition-colors hover:bg-primary-fixed disabled:cursor-not-allowed disabled:opacity-60"
              >
                Queue Review
              </button>
            )}

            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                handleSubmit(
                  canPublishDirectly ? "published" : "pending_review"
                )
              }
              className="cursor-pointer bg-primary-container px-6 py-3 font-label-caps text-label-caps uppercase tracking-widest text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending
                ? "Saving..."
                : canPublishDirectly
                  ? isEditing
                    ? "Save & Publish"
                    : "Publish Now"
                  : "Submit for Review"}
            </button>
          </div>
        </header>

        {activeError && (
          <div
            role="alert"
            className="border border-error bg-error-container px-4 py-3 font-body-md text-body-md text-on-error-container"
          >
            {activeError}
          </div>
        )}

        {savedPost && (
          <div
            role="status"
            className="flex flex-col justify-between gap-3 border border-on-surface bg-surface-container-low px-5 py-4 sm:flex-row sm:items-center"
          >
            <p className="font-body-md text-body-md text-on-surface">
              <span className="font-semibold">{savedPost.title}</span> saved as{" "}
              <span className="font-label-caps text-label-caps uppercase text-primary">
                {savedPost.status.replace("_", " ")}
              </span>
              .
            </p>
            <div className="flex shrink-0 gap-4">
              {savedPost.status === "published" && (
                <Link
                  href={`/articles/${savedPost.slug}`}
                  className="font-label-caps text-label-caps uppercase text-primary hover:underline"
                >
                  View Post
                </Link>
              )}
              {savedPost.status === "pending_review" && (
                <Link
                  href="/admin/approvals"
                  className="font-label-caps text-label-caps uppercase text-primary hover:underline"
                >
                  Approval Queue
                </Link>
              )}
              <Link
                href="/admin"
                className="font-label-caps text-label-caps uppercase text-on-surface hover:underline"
              >
                Dashboard
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
          {/* Left Col: Main Editor */}
          <div className="flex flex-col gap-6 border border-on-surface bg-surface-bright p-6 xl:col-span-2">
            {/* Title Input */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="post-headline"
                className="font-label-caps text-label-caps uppercase text-on-surface"
              >
                Headline
              </label>
              <input
                id="post-headline"
                type="text"
                value={title}
                onChange={(event) => handleTitleChange(event.target.value)}
                placeholder="Enter formal headline..."
                className="w-full border-b border-l-0 border-r-0 border-t-0 border-on-surface bg-transparent px-0 py-2 font-headline-md text-headline-md placeholder:text-surface-dim focus:border-primary-container focus:outline-none focus:ring-0"
              />
            </div>

            {/* Editable SEO Slug */}
            <div className="flex flex-col gap-2 border border-surface-dim bg-surface-container-low p-3.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="post-slug"
                  className="flex items-center gap-1.5 font-label-caps text-label-caps uppercase text-on-surface-variant"
                >
                  <Globe
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-primary"
                  />
                  SEO URL Slug
                </label>

                {slugManuallyEdited && (
                  <button
                    type="button"
                    onClick={handleResetSlug}
                    className="inline-flex cursor-pointer items-center gap-1 font-label-caps text-label-caps uppercase text-primary hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset from headline
                  </button>
                )}
              </div>

              <div className="flex flex-col overflow-hidden border border-on-surface bg-surface-container-lowest sm:flex-row sm:items-center">
                <span className="shrink-0 border-b border-surface-dim bg-surface-container px-3 py-2 font-mono text-xs text-on-surface-variant sm:border-b-0 sm:border-r">
                  /articles/
                </span>
                <input
                  id="post-slug"
                  type="text"
                  value={slug}
                  onChange={(event) => handleSlugChange(event.target.value)}
                  onBlur={() => setSlug((prev) => slugify(prev))}
                  placeholder="electoral-act-2022-supreme-court-analysis"
                  className="w-full bg-transparent px-3 py-2 font-mono text-sm text-on-surface placeholder:text-surface-dim focus:outline-none"
                />
              </div>

              <p className="text-xs text-on-surface-variant">
                Lowercase words separated by hyphens. Customize for cleaner
                search engine URLs.
              </p>
            </div>

            <RichTextEditor
              key={editorKey}
              initialHtml={initialPost?.content}
              onChange={setContent}
            />
          </div>

          {/* Right Col: Metadata / Publishing Options */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 border border-on-surface bg-surface-bright p-6">
              <h3 className="border-b border-on-surface pb-2 font-label-caps text-label-caps font-bold uppercase text-on-surface">
                Classification &amp; SEO
              </h3>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="post-category"
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant"
                >
                  Primary Category
                </label>
                <select
                  id="post-category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  className="w-full rounded-none border border-on-surface bg-transparent p-2 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="post-author"
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant"
                >
                  Author Byline
                </label>
                <input
                  id="post-author"
                  type="text"
                  value={authorName}
                  onChange={(event) => setAuthorName(event.target.value)}
                  placeholder="Chief Editor"
                  className="w-full rounded-none border border-on-surface bg-transparent p-2 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="post-tags"
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant"
                >
                  Tags (Comma separated)
                </label>
                <input
                  id="post-tags"
                  type="text"
                  value={tagsRaw}
                  onChange={(event) => setTagsRaw(event.target.value)}
                  placeholder="e.g. Supreme Court, Appeal"
                  className="w-full rounded-none border border-on-surface bg-transparent p-2 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="post-excerpt"
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant"
                >
                  Meta Summary / Excerpt (Optional)
                </label>
                <textarea
                  id="post-excerpt"
                  rows={3}
                  maxLength={500}
                  value={excerpt}
                  onChange={(event) => setExcerpt(event.target.value)}
                  placeholder="Auto-generated from opening paragraph if blank."
                  className="w-full resize-none rounded-none border border-on-surface bg-transparent p-2 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
                />
                <span className="text-right text-xs text-on-surface-variant">
                  {excerpt.length}/500
                </span>
              </div>

              <div className="flex flex-col gap-2 border-t border-surface-dim pt-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="post-published-at"
                    className="flex items-center gap-1.5 font-label-caps text-label-caps uppercase text-on-surface-variant"
                  >
                    <Calendar
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-primary"
                    />
                    Publish Date &amp; Time
                  </label>
                  {publishedAt && (
                    <button
                      type="button"
                      onClick={() => setPublishedAt("")}
                      className="cursor-pointer font-label-caps text-label-caps uppercase text-primary hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <input
                  id="post-published-at"
                  type="datetime-local"
                  value={publishedAt}
                  onChange={(event) => setPublishedAt(event.target.value)}
                  className="w-full rounded-none border border-on-surface bg-transparent p-2 font-body-md text-body-md text-on-surface focus:border-primary-container focus:outline-none focus:ring-0"
                />
                <p className="text-xs text-on-surface-variant">
                  {publishedAt
                    ? "Saved using your local timezone. Select an earlier date to back-date."
                    : "Leave blank to use the current date and time."}
                </p>
              </div>

              <label className="mt-1 flex cursor-pointer items-center gap-2.5 border-t border-surface-dim pt-3 font-body-md text-body-md text-on-surface">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(event) => setIsFeatured(event.target.checked)}
                  className="h-4 w-4 rounded-sm border-on-surface text-primary focus:ring-primary"
                />
                Feature as homepage hero insight
              </label>
            </div>

            <FeaturedArtworkUpload value={artwork} onChange={setArtwork} />

            {artwork && (
              <div className="flex flex-col gap-2 border border-on-surface bg-surface-bright p-6">
                <label
                  htmlFor="post-cover-alt"
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant"
                >
                  Cover Media Alt Text (SEO)
                </label>
                <input
                  id="post-cover-alt"
                  type="text"
                  value={coverImageAlt}
                  onChange={(event) => setCoverImageAlt(event.target.value)}
                  placeholder="Describe the cover image or video"
                  className="w-full rounded-none border border-on-surface bg-transparent p-2 font-body-md text-body-md focus:border-primary-container focus:outline-none focus:ring-0"
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
