import type { Metadata } from "next";
import Link from "next/link";

import { StatusPage } from "@/components/StatusPage";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StatusPage
      title="Nothing to see through here"
      message="This page doesn’t exist, or it has moved."
    >
      <Button asChild variant="brand">
        <Link href="/app">Explain some code</Link>
      </Button>
    </StatusPage>
  );
}
