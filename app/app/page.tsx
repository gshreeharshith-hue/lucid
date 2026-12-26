import type { Metadata } from "next";

import { Workspace } from "@/components/workspace/Workspace";

export const metadata: Metadata = {
  title: "Explain code",
  description:
    "Paste your code, pick a mode and a level, and get a clear AI explanation. Find bugs, check complexity, optimize or convert it. No sign-up needed.",
  alternates: { canonical: "/app" },
};

export default function ExplainPage() {
  return (
    <>
      <h1 className="sr-only">Explain code</h1>
      <Workspace />
    </>
  );
}
