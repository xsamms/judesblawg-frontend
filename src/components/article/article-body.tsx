import { isHtmlContent, sanitizeRichText } from "@/lib/sanitize";

interface ArticleBodyProps {
  content: string;
}

/**
 * Safely renders either sanitized rich-text HTML (authored in the Admin Composer)
 * or structured editorial blocks (seed posts using `##`, `>`, `-`, `---`).
 */
export function ArticleBody({ content }: ArticleBodyProps) {
  if (isHtmlContent(content)) {
    const cleanHtml = sanitizeRichText(content);
    return (
      <div
        className="editorial-content space-y-6 font-body-lg text-body-lg text-on-surface"
        dangerouslySetInnerHTML={{ __html: cleanHtml }}
      />
    );
  }

  const blocks = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="editorial-content space-y-6 font-body-lg text-body-lg text-on-surface">
      {blocks.map((block, index) => {
        if (block === "---") {
          return (
            <div
              key={index}
              role="separator"
              className="my-10 flex w-full items-center justify-center"
            >
              <div className="h-px w-full bg-on-surface" />
              <div className="mx-4 h-2 w-2 shrink-0 rotate-45 bg-primary" />
              <div className="h-px w-full bg-on-surface" />
            </div>
          );
        }

        if (block.startsWith("## ")) {
          return (
            <h2
              key={index}
              className="mb-4 mt-10 font-headline-md text-headline-md text-primary"
            >
              {block.slice(3)}
            </h2>
          );
        }

        if (block.startsWith("> ")) {
          return (
            <blockquote
              key={index}
              className="my-8 border-l-2 border-primary bg-surface-container-lowest py-4 pl-6 pr-4 font-quote-serif text-quote-serif italic text-on-surface-variant"
            >
              {block.slice(2)}
            </blockquote>
          );
        }

        const lines = block.split("\n").map((line) => line.trim());
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={index} className="mb-6 list-none space-y-2 pl-4">
              {lines.map((line, itemIndex) => (
                <li key={itemIndex} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-3 inline-block h-1 w-1 shrink-0 rounded-sm bg-primary"
                  />
                  <span>{line.slice(2)}</span>
                </li>
              ))}
            </ul>
          );
        }

        return <p key={index}>{block}</p>;
      })}
    </div>
  );
}
