import type { Metadata } from "next";
import { RequestAccessForm } from "@/components/admin/request-access-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Request Access — Admin",
  description: "Request editorial or contributor access to the Judesblawg dashboard.",
};

export default function RequestAccessPage() {
  return (
    <main className="editorial-auth-backdrop flex min-h-screen items-center justify-center px-gutter py-section-gap">
      <RequestAccessForm />
    </main>
  );
}
