"use client";

import { useMutation } from "@tanstack/react-query";
import {
  newsletterSubscribeResponseSchema,
  type NewsletterSubscribeInput,
  type NewsletterSubscribeResponse,
} from "@/schemas/newsletter";

async function postSubscription(
  input: NewsletterSubscribeInput
): Promise<NewsletterSubscribeResponse> {
  const response = await fetch("/api/newsletter", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const json: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Subscription failed. Please try again.";
    throw new Error(message);
  }

  return newsletterSubscribeResponseSchema.parse(json);
}

export function useSubscribe() {
  return useMutation({
    mutationFn: postSubscription,
  });
}
