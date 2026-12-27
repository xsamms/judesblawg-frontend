"use client";

import { Check, Link2, Mail, Share2 } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

interface ShareInsightProps {
  title: string;
  slug: string;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .17 5.33.17 11.89c0 2.1.55 4.14 1.59 5.95L0 24l6.34-1.66a11.86 11.86 0 0 0 5.71 1.46h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.17-1.24-6.16-3.43-8.42ZM12.06 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.67-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.46 4.44-9.9 9.9-9.9 2.65 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.47-4.44 9.91-9.89 9.91Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.5 22v-8.25h2.77l.42-3.22H13.5V8.48c0-.93.26-1.56 1.6-1.56h1.7V4.04A22.7 22.7 0 0 0 14.32 3.9c-2.46 0-4.14 1.5-4.14 4.26v2.37H7.4v3.22h2.78V22h3.32Z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117Z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1 0-5.78c.27 0 .54.04.8.12V8.94a6.34 6.34 0 0 0-.8-.05A6.34 6.34 0 1 0 15.82 15V8.36a8.28 8.28 0 0 0 4.84 1.56V6.47a4.85 4.85 0 0 1-1.07.22Z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14ZM8.34 17.34v-7H6.01v7h2.33Zm-1.17-7.97a1.35 1.35 0 1 0 0-2.7 1.35 1.35 0 0 0 0 2.7ZM18 17.34v-3.84c0-2.06-1.1-3.02-2.57-3.02-1.18 0-1.71.65-2.01 1.11v-.95h-2.32c.03.65 0 7 0 7h2.32v-3.91c0-.21.02-.42.08-.57.17-.42.55-.85 1.2-.85.85 0 1.19.64 1.19 1.59v3.74H18Z" />
    </svg>
  );
}

const noopSubscribe = () => () => {};

export function ShareInsight({ title, slug }: ShareInsightProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ?? ""
  );

  const shareUrl = `${origin}/articles/${encodeURIComponent(slug)}`;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const announce = (message: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setFeedback(message);
    timerRef.current = setTimeout(() => setFeedback(null), 2600);
  };

  const getCurrentUrl = () =>
    typeof window !== "undefined"
      ? `${window.location.origin}/articles/${encodeURIComponent(slug)}`
      : shareUrl;

  const copyLink = async (label = "Link copied to clipboard") => {
    const url = getCurrentUrl();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        announce(label);
        return;
      }
    } catch {
      // Fall through to legacy copy method.
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      announce(label);
    } catch {
      announce("Copy failed — please copy from your address bar");
    }
  };

  const handleNativeShare = async () => {
    const url = getCurrentUrl();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: title, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
      }
    }
    await copyLink();
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedWhatsAppText = encodeURIComponent(`${title}\n${shareUrl}`);
  const encodedMailBody = encodeURIComponent(`${title}\n\nRead the full brief:\n${shareUrl}`);

  const buttonClass =
    "group flex h-10 w-10 cursor-pointer items-center justify-center border border-on-surface text-on-surface transition-colors duration-200 hover:bg-surface-container hover:text-primary";

  return (
    <section className="mb-12 border-b border-t border-on-surface py-6">
      <h3 className="mb-4 text-center font-label-caps text-label-caps text-on-surface-variant">
        Share this Insight
      </h3>

      <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
        <a
          href={`https://wa.me/?text=${encodedWhatsAppText}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on WhatsApp"
          title="Share on WhatsApp"
          className={buttonClass}
        >
          <WhatsAppIcon className="h-[18px] w-[18px]" />
        </a>

        <a
          href={`mailto:?subject=${encodedTitle}&body=${encodedMailBody}`}
          aria-label="Share via Email"
          title="Share via Email"
          className={buttonClass}
        >
          <Mail className="h-[18px] w-[18px]" />
        </a>

        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          title="Share on Facebook"
          className={buttonClass}
        >
          <FacebookIcon className="h-[18px] w-[18px]" />
        </a>

        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          title="Share on X"
          className={buttonClass}
        >
          <XIcon className="h-4 w-4" />
        </a>

        <button
          type="button"
          aria-label="Copy link for TikTok"
          title="Copy link for TikTok"
          onClick={() => void copyLink("Link copied — paste in TikTok")}
          className={buttonClass}
        >
          <TikTokIcon className="h-[18px] w-[18px]" />
        </button>

        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          title="Share on LinkedIn"
          className={buttonClass}
        >
          <LinkedInIcon className="h-[18px] w-[18px]" />
        </a>

        <button
          type="button"
          aria-label="Copy link"
          title="Copy link"
          onClick={() => void copyLink()}
          className={buttonClass}
        >
          <Link2 className="h-[18px] w-[18px]" />
        </button>

        <button
          type="button"
          aria-label="Share via device menu"
          title="Share"
          onClick={() => void handleNativeShare()}
          className="flex h-10 w-10 cursor-pointer items-center justify-center bg-primary text-on-primary transition-colors duration-200 hover:bg-primary-container"
        >
          {feedback ? (
            <Check className="h-[18px] w-[18px]" />
          ) : (
            <Share2 className="h-[18px] w-[18px]" />
          )}
        </button>
      </div>

      {feedback && (
        <p
          role="status"
          className="mt-3 text-center font-label-caps text-label-caps text-primary"
        >
          {feedback}
        </p>
      )}
    </section>
  );
}
