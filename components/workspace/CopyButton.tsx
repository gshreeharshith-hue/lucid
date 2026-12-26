"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

interface CopyButtonProps {
  text: string;
  label: string;
  disabled?: boolean;
}

export function CopyButton({ text, label, disabled }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // The browser can refuse, for example on a non-HTTPS page.
      toast.error("Couldn’t copy. Select the text and copy it manually.");
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={copy}
      disabled={disabled}
      aria-label={copied ? "Copied" : label}
      title={label}
    >
      {copied ? <Check className="text-success" /> : <Copy />}
    </Button>
  );
}
