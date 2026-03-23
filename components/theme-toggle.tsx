"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function ThemeToggle() {
  const t = useTranslations("Theme");
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-9 w-32 rounded-md border bg-muted/30" />;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">{t("label")}</span>
      <div className="rounded-md border p-1">
        <Button
          type="button"
          size="sm"
          variant={theme === "light" ? "default" : "ghost"}
          onClick={() => setTheme("light")}
        >
          {t("light")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={theme === "dark" ? "default" : "ghost"}
          onClick={() => setTheme("dark")}
        >
          {t("dark")}
        </Button>
      </div>
    </div>
  );
}
