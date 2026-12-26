"use client";

import {
  AtSign,
  Briefcase,
  Check,
  Mail,
  MessageCircle,
  Music2,
  QrCode,
  Share2,
} from "lucide-react";
import { useState } from "react";

interface ShareInsightProps {
  title: string;
  slug: string;
}

export function ShareInsight({ title, slug }: ShareInsightProps) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/articles/${slug}`;
    }
    return `/articles/${slug}`;
  };

  const announce = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 2500);
  };

  const copyLink = async (label = "Link copied to clipboard") => {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      announce(label);
    } catch {
      announce("Copy failed — use browser address bar");
    }
  };

  const openShare = (targetUrl: string) => {
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    const url = getShareUrl();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to copy.
      }
    }
    await copyLink();
  };

  const encodedUrl = () => encodeURIComponent(getShareUrl());
  const encodedTitle = () => encodeURIComponent(title);

  const buttons = [
    {
      label: "Share on WhatsApp",
      icon: MessageCircle,
      onClick: () =>
        openShare(`https://wa.me/?text=${encodedTitle()}%20${encodedUrl()}`),
    },
    {
      label: "Share via Email",
      icon: Mail,
      onClick: () => {
        window.location.href = `mailto:?subject=${encodedTitle()}&body=${encodedUrl()}`;
      },
    },
    {
      label: "Share on Facebook",
      icon: QrCode,
      onClick: () =>
        openShare(
          `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl()}`
        ),
    },
    {
      label: "Share on X",
      icon: AtSign,
      onClick: () =>
        openShare(
          `https://twitter.com/intent/tweet?text=${encodedTitle()}&url=${encodedUrl()}`
        ),
    },
    {
      label: "Copy link for TikTok",
      icon: Music2,
      onClick: () => copyLink("Link copied for TikTok"),
    },
    {
      label: "Share on LinkedIn",
      icon: Briefcase,
      onClick: () =>
        openShare(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl()}`
        ),
    },
  ];

  return (
    <section className="mb-12 border-b border-t border-on-surface py-6">
      <h3 className="mb-4 text-center font-label-caps text-label-caps text-on-surface-variant">
        Share this Insight
      </h3>

      <div className="flex flex-wrap justify-center gap-4">
        {buttons.map(({ label, icon: Icon, onClick }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            title={label}
            onClick={onClick}
            className="group flex h-10 w-10 cursor-pointer items-center justify-center border border-on-surface transition-colors duration-200 hover:bg-surface-container"
          >
            <Icon className="h-5 w-5 text-on-surface transition-colors group-hover:text-primary" />
          </button>
        ))}

        <button
          type="button"
          aria-label="Share or copy link"
          title="Share or copy link"
          onClick={handleNativeShare}
          className="flex h-10 w-10 cursor-pointer items-center justify-center bg-primary text-on-primary transition-colors duration-200 hover:bg-primary-container"
        >
          {feedback ? (
            <Check className="h-5 w-5" />
          ) : (
            <Share2 className="h-5 w-5" />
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
