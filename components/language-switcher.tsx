"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Language");

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">{t("label")}</span>
      <div className="rounded-md border p-1">
        <Button
          type="button"
          size="sm"
          variant={locale === "en" ? "default" : "ghost"}
          onClick={() => router.replace(pathname, { locale: "en" })}
        >
          {t("en")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={locale === "es" ? "default" : "ghost"}
          onClick={() => router.replace(pathname, { locale: "es" })}
        >
          {t("es")}
        </Button>
      </div>
    </div>
  );
}
