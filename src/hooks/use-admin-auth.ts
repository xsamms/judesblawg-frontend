"use client";

import { useMutation } from "@tanstack/react-query";
import {
  adminLoginResponseSchema,
  type AdminLoginInput,
  type AdminLoginResponse,
} from "@/schemas/auth";

async function loginRequest(
  input: AdminLoginInput
): Promise<AdminLoginResponse> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "error" in json
        ? String((json as { error: unknown }).error)
        : "Authentication failed. Please try again.";
    throw new Error(message);
  }

  return adminLoginResponseSchema.parse(json);
}

async function logoutRequest(): Promise<void> {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error("Failed to sign out.");
  }
}

export function useAdminLogin() {
  return useMutation({
    mutationFn: loginRequest,
  });
}

export function useAdminLogout() {
  return useMutation({
    mutationFn: logoutRequest,
  });
}
