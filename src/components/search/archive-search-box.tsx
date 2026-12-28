"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface ArchiveSearchBoxProps {
  defaultQuery?: string;
}

export function ArchiveSearchBox({ defaultQuery = "" }: ArchiveSearchBoxProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultQuery);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/archives?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/archives");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5" role="search">
      <label
        htmlFor="archive-search-input"
        className="flex items-center gap-2 font-label-caps text-label-caps text-on-surface"
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rotate-45 bg-primary-container"
        />
        Search Archives
      </label>
      <div className="relative">
        <input
          id="archive-search-input"
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Keywords, Case Citations..."
          className="w-full rounded-sm border border-rule bg-surface px-4 py-3 pr-11 font-body-md text-body-md text-on-surface transition-all placeholder:text-on-surface-variant/65 focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
        <button
          type="submit"
          aria-label="Search archives"
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm bg-primary-fixed/50 text-primary transition-colors hover:bg-primary hover:text-white"
        >
          <Search className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
