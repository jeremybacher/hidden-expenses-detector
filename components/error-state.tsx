"use client";

import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function ErrorState({ errorCode }: { errorCode: string }) {
  const t = useTranslations("Errors");
  return (
    <Alert variant="destructive">
      <AlertTitle>{t("title")}</AlertTitle>
      <AlertDescription>{t(errorCode)}</AlertDescription>
    </Alert>
  );
}
