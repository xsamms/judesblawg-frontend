"use client";

import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  useAdminCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "@/hooks/use-admin-categories";
import {
  createCategorySchema,
  updateCategorySchema,
  type AdminCategoriesResponse,
  type AdminCategory,
} from "@/schemas/category";

interface CategoriesManagerProps {
  initialData: AdminCategoriesResponse;
  canManage: boolean;
}

export function CategoriesManager({
  initialData,
  canManage,
}: CategoriesManagerProps) {
  const router = useRouter();
  const { data } = useAdminCategories(initialData);
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [listError, setListError] = useState<string | null>(null);

  const categories = data?.categories ?? initialData.categories;

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFeedback(null);

    const parsed = createCategorySchema.safeParse({
      name: newName,
      description: newDescription.trim() || undefined,
    });

    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Please enter a valid label."
      );
      return;
    }

    createCategory.mutate(parsed.data, {
      onSuccess: (res) => {
        setNewName("");
        setNewDescription("");
        setFeedback(`Created classification "${res.category.name}".`);
        router.refresh();
      },
      onError: (err) => {
        setFormError(err.message);
      },
    });
  };

  const startEdit = (category: AdminCategory) => {
    setListError(null);
    setFeedback(null);
    setEditingId(category.id);
    setEditName(category.name);
    setEditDescription(category.description ?? "");
  };

  const handleSaveEdit = (id: string) => {
    setListError(null);
    setFeedback(null);

    const parsed = updateCategorySchema.safeParse({
      name: editName,
      description: editDescription.trim() || null,
    });

    if (!parsed.success) {
      setListError(
        parsed.error.issues[0]?.message ?? "Please enter a valid label."
      );
      return;
    }

    updateCategory.mutate(
      { id, input: parsed.data },
      {
        onSuccess: (res) => {
          setEditingId(null);
          setFeedback(`Updated classification "${res.category.name}".`);
          router.refresh();
        },
        onError: (err) => {
          setListError(err.message);
        },
      }
    );
  };

  const handleDelete = (category: AdminCategory) => {
    setListError(null);
    setFeedback(null);

    deleteCategory.mutate(category.id, {
      onSuccess: () => {
        setFeedback(`Deleted classification "${category.name}".`);
        router.refresh();
      },
      onError: (err) => {
        setListError(err.message);
      },
    });
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="mx-auto w-full max-w-container-max border-b border-on-surface/20 px-margin-mobile pb-8 pt-12 md:px-gutter">
        <h1 className="mb-2 font-headline-lg text-headline-lg text-on-surface">
          Category Management
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Organize and maintain the structural taxonomy of legal insights.
        </p>
      </header>

      <div className="mx-auto flex w-full max-w-container-max flex-1 flex-col gap-gutter px-margin-mobile py-12 md:px-gutter lg:flex-row">
        {/* Add New Category Section */}
        <section className="shrink-0 lg:w-1/3">
          <div className="sticky top-8 border border-[#1A1A1A] bg-surface-container-lowest p-6">
            <h2 className="mb-6 border-b border-[#1A1A1A] pb-4 font-headline-md text-headline-md text-on-surface">
              Add Taxonomy
            </h2>

            <form onSubmit={handleCreate} className="flex flex-col gap-6" noValidate>
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="new-category-name"
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant"
                >
                  Classification Label
                </label>
                <input
                  id="new-category-name"
                  type="text"
                  disabled={!canManage}
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  placeholder="e.g., Intellectual Property"
                  className="border border-[#1A1A1A] bg-surface px-4 py-3 font-body-md text-body-md text-on-surface transition-all focus:border-b-2 focus:border-primary-container focus:outline-none disabled:opacity-60"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="new-category-desc"
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant"
                >
                  Scope Description (Optional)
                </label>
                <textarea
                  id="new-category-desc"
                  rows={3}
                  disabled={!canManage}
                  value={newDescription}
                  onChange={(event) => setNewDescription(event.target.value)}
                  placeholder="Define the parameters of this classification..."
                  className="resize-none border border-[#1A1A1A] bg-surface px-4 py-3 font-body-md text-body-md text-on-surface transition-all focus:border-b-2 focus:border-primary-container focus:outline-none disabled:opacity-60"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="border border-error bg-error-container px-3 py-2 text-sm text-on-error-container"
                >
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={!canManage || createCategory.isPending}
                className="mt-2 flex cursor-pointer items-center justify-center gap-2 border border-[#1A1A1A] bg-primary-container px-6 py-4 font-label-caps text-label-caps uppercase tracking-wider text-on-primary transition-colors duration-200 hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus aria-hidden="true" className="h-5 w-5" />
                <span>
                  {createCategory.isPending
                    ? "Creating..."
                    : "Instantiate Classification"}
                </span>
              </button>

              {!canManage && (
                <p className="text-xs text-on-surface-variant">
                  You need the <strong>Manage Categories</strong> permission to
                  modify taxonomy entries.
                </p>
              )}
            </form>
          </div>
        </section>

        {/* Existing Categories Section */}
        <section className="flex flex-col gap-6 lg:w-2/3">
          <div className="flex items-end justify-between border-b border-[#1A1A1A] pb-4">
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Active Classifications
            </h2>
            <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
              {categories.length}{" "}
              {categories.length === 1 ? "Entry" : "Entries"} Found
            </span>
          </div>

          {(feedback || listError) && (
            <div
              role={listError ? "alert" : "status"}
              className={
                listError
                  ? "border border-error bg-error-container px-4 py-3 font-body-md text-body-md text-on-error-container"
                  : "border border-on-surface bg-surface-container-low px-4 py-3 font-body-md text-body-md text-on-surface"
              }
            >
              {listError ?? feedback}
            </div>
          )}

          {categories.map((category, index) => {
            const isEditing = editingId === category.id;

            return (
              <article
                key={category.id}
                className="group relative flex flex-col justify-between gap-4 overflow-hidden border border-[#1A1A1A] bg-surface p-6 transition-colors duration-200 hover:bg-surface-container sm:flex-row sm:items-center"
              >
                {index === 0 && (
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 top-0 w-1 bg-primary-container"
                  />
                )}

                {isEditing ? (
                  <div className="ml-2 flex flex-1 flex-col gap-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      className="border border-[#1A1A1A] bg-surface-container-lowest px-3 py-2 font-headline-md text-headline-md text-on-surface focus:border-primary-container focus:outline-none"
                    />
                    <input
                      type="text"
                      value={editDescription}
                      onChange={(event) => setEditDescription(event.target.value)}
                      placeholder="Scope description..."
                      className="border border-[#1A1A1A] bg-surface-container-lowest px-3 py-2 font-body-md text-body-md text-on-surface-variant focus:border-primary-container focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="ml-2 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-3">
                      <h3 className="font-headline-md text-headline-md text-on-surface">
                        {category.name}
                      </h3>
                      <span className="border border-[#1A1A1A] bg-surface-container-high px-2 py-1 font-label-caps text-label-caps text-on-surface-variant">
                        {category.postCount}{" "}
                        {category.postCount === 1 ? "Post" : "Posts"}
                      </span>
                    </div>
                    <p className="font-body-md text-body-md text-secondary">
                      {category.description ?? "No scope description provided."}
                    </p>
                  </div>
                )}

                {canManage && (
                  <div className="flex items-center gap-3 sm:ml-auto">
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          title="Save"
                          disabled={updateCategory.isPending}
                          onClick={() => handleSaveEdit(category.id)}
                          className="flex cursor-pointer items-center justify-center border border-[#1A1A1A] bg-primary-container p-2 text-on-primary transition-all hover:bg-primary"
                        >
                          <Check className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          title="Cancel"
                          onClick={() => {
                            setEditingId(null);
                            setListError(null);
                          }}
                          className="flex cursor-pointer items-center justify-center border border-[#1A1A1A] bg-surface p-2 text-on-surface transition-all hover:bg-surface-container-high"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          title="Rename"
                          aria-label={`Rename ${category.name}`}
                          onClick={() => startEdit(category)}
                          className="flex cursor-pointer items-center justify-center border border-transparent bg-surface p-2 text-on-surface-variant transition-all hover:border-[#1A1A1A] hover:bg-surface-container-high hover:text-on-surface"
                        >
                          <Pencil className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          aria-label={`Delete ${category.name}`}
                          disabled={deleteCategory.isPending}
                          onClick={() => handleDelete(category)}
                          className="flex cursor-pointer items-center justify-center border border-transparent bg-surface p-2 text-on-surface-variant transition-all hover:border-error hover:bg-error-container hover:text-error disabled:opacity-50"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
