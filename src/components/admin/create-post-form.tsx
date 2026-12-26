"use client";

import Link from "next/link";
import { useState } from "react";
import {
  FeaturedArtworkUpload,
  type UploadedArtwork,
} from "@/components/admin/featured-artwork-upload";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { useCreatePost } from "@/hooks/use-admin-posts";
import { parseTagsInput } from "@/lib/slug";
import type { AdminRole } from "@/schemas/auth";
import { createPostSchema, type Category } from "@/schemas/post";

interface CreatePostFormProps {
  categories: Category[];
  userRole: AdminRole;
}

export function CreatePostForm({ categories, userRole }: CreatePostFormProps) {
  const createPost = useCreatePost();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [tagsRaw, setTagsRaw] = useState("");
  const [artwork, setArtwork] = useState<UploadedArtwork | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [editorKey, setEditorKey] = useState(0);

  const canPublishDirectly =
    userRole === "SUPER_ADMIN" || userRole === "EDITOR";

  const handleSubmit = (targetStatus: "draft" | "published") => {
    setValidationError(null);
    createPost.reset();

    const parsed = createPostSchema.safeParse({
      title,
      excerpt: excerpt.trim() || undefined,
      content,
      categoryId,
      tags: parseTagsInput(tagsRaw),
      coverImageUrl: artwork?.url ?? null,
      coverImageAlt: title.trim() || null,
      cloudinaryPublicId: artwork?.publicId ?? null,
      mediaType: artwork?.mediaType ?? "image",
      status: targetStatus,
    });

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Please complete required fields."
      );
      return;
    }

    createPost.mutate(parsed.data, {
      onSuccess: () => {
        setTitle("");
        setContent("");
        setExcerpt("");
        setTagsRaw("");
        setArtwork(null);
        setEditorKey((prev) => prev + 1);
      },
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-container-max flex-col gap-section-gap p-gutter lg:p-10">
      <section className="flex flex-col gap-6">
        <header className="flex flex-col justify-between gap-4 border-b border-on-surface pb-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Draft Publication
            </h1>
            <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
              Author an official legal insight or editorial.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              disabled={createPost.isPending}
              onClick={() => handleSubmit("draft")}
              className="cursor-pointer border border-on-surface px-6 py-3 font-label-caps text-label-caps uppercase tracking-widest text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-60"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={createPost.isPending}
              onClick={() => handleSubmit("published")}
              className="cursor-pointer bg-primary-container px-6 py-3 font-label-caps text-label-caps uppercase tracking-widest text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createPost.isPending
                ? "Saving..."
                : canPublishDirectly
                  ? "Publish Now"
                  : "Submit for Review"}
            </button>
          </div>
        </header>

        {(validationError || createPost.error) && (
          <div
            role="alert"
            className="border border-error bg-error-container px-4 py-3 font-body-md text-body-md text-on-error-container"
          >
            {validationError ?? createPost.error?.message}
          </div>
        )}

        {createPost.isSuccess && (
          <div
            role="status"
            className="flex flex-col justify-between gap-3 border border-on-surface bg-surface-container-low px-5 py-4 sm:flex-row sm:items-center"
          >
            <p className="font-body-md text-body-md text-on-surface">
              <span className="font-semibold">
                {createPost.data.post.title}
              </span>{" "}
              saved as{" "}
              <span className="font-label-caps text-label-caps uppercase text-primary">
                {createPost.data.post.status.replace("_", " ")}
              </span>
              .
            </p>
            <div className="flex shrink-0 gap-4">
              {createPost.data.post.status === "published" && (
                <Link
                  href={`/articles/${createPost.data.post.slug}`}
                  className="font-label-caps text-label-caps uppercase text-primary hover:underline"
                >
                  View Post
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
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Enter formal headline..."
                className="w-full border-b border-l-0 border-r-0 border-t-0 border-on-surface bg-transparent px-0 py-2 font-headline-md text-headline-md placeholder:text-surface-dim focus:border-primary-container focus:ring-0 focus:outline-none"
              />
            </div>

            <RichTextEditor key={editorKey} onChange={setContent} />
          </div>

          {/* Right Col: Metadata / Publishing Options */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 border border-on-surface bg-surface-bright p-6">
              <h3 className="border-b border-on-surface pb-2 font-label-caps text-label-caps font-bold uppercase text-on-surface">
                Classification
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
                  className="w-full rounded-none border border-on-surface bg-transparent p-2 font-body-md text-body-md focus:border-primary-container focus:ring-0 focus:outline-none"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-2 flex flex-col gap-2">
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
                  className="w-full rounded-none border border-on-surface bg-transparent p-2 font-body-md text-body-md focus:border-primary-container focus:ring-0 focus:outline-none"
                />
              </div>

              <div className="mt-2 flex flex-col gap-2">
                <label
                  htmlFor="post-excerpt"
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant"
                >
                  Summary Excerpt (Optional)
                </label>
                <textarea
                  id="post-excerpt"
                  rows={3}
                  value={excerpt}
                  onChange={(event) => setExcerpt(event.target.value)}
                  placeholder="Auto-generated from opening paragraph if blank."
                  className="w-full resize-none rounded-none border border-on-surface bg-transparent p-2 font-body-md text-body-md focus:border-primary-container focus:ring-0 focus:outline-none"
                />
              </div>
            </div>

            <FeaturedArtworkUpload value={artwork} onChange={setArtwork} />
          </div>
        </div>
      </section>
    </div>
  );
}
