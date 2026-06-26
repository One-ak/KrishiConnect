"use client";

import { Languages } from "lucide-react";

import { useLanguage } from "@/components/providers/language-provider";
import { Button } from "@/components/ui/button";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const next = language === "en" ? "hi" : "en";

  return (
    <Button
      aria-label="Toggle language"
      size="sm"
      type="button"
      variant="outline"
      onClick={() => setLanguage(next)}
    >
      <Languages className="size-4" />
      <span className="hidden min-[430px]:inline">{language === "en" ? "हिन्दी" : "English"}</span>
    </Button>
  );
}
