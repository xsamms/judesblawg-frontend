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
    <form onSubmit={handleSubmit} className="flex flex-col gap-2" role="search">
      <label
        htmlFor="archive-search-input"
        className="font-label-caps text-label-caps text-on-surface"
      >
        Search Archives
      </label>
      <div className="relative">
        <input
          id="archive-search-input"
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Keywords, Case Citations..."
          className="w-full border border-on-surface bg-transparent px-4 py-3 pr-11 font-body-md text-body-md transition-all placeholder:text-on-surface-variant/70 focus:border-2 focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Search archives"
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-on-surface transition-colors hover:text-primary"
        >
          <Search className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
}
