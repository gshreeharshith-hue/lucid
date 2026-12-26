import type { Metadata } from "next";

import { Features } from "@/components/landing/Features";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LanguageStrip } from "@/components/landing/LanguageStrip";

export const metadata: Metadata = {
  // The one address search engines should list, whatever the visitor typed.
  alternates: { canonical: "/" },
};

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <LanguageStrip />
      <FinalCta />
    </>
  );
}
