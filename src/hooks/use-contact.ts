"use client";

import { useMutation } from "@tanstack/react-query";
import {
  contactMessageResponseSchema,
  type ContactMessageInput,
  type ContactMessageResponse,
} from "@/schemas/contact";

async function postContactMessage(
  input: ContactMessageInput
): Promise<ContactMessageResponse> {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Could not send your message. Please try again.";
    throw new Error(message);
  }

  return contactMessageResponseSchema.parse(json);
}

export function useSendContactMessage() {
  return useMutation({
    mutationFn: postContactMessage,
  });
}
