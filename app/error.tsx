"use client";

import { useEffect } from "react";

import { StatusPage } from "@/components/StatusPage";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
}

/** Shown instead of a blank page if a component crashes while rendering. */
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      title="Something broke"
      message="That’s on us, not your code. Trying again usually fixes it."
    >
      <Button variant="brand" onClick={retry}>
        Try again
      </Button>
    </StatusPage>
  );
}
