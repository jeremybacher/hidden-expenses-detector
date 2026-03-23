"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { AnalysisExplanation } from "@/lib/types";

export function RecommendationsPanel({ explanation }: { explanation: AnalysisExplanation }) {
  const t = useTranslations("ResultsStep.recommendations");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed">{explanation.summary}</p>
        <Separator />
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">{t("duplicatesTitle")}</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {explanation.duplicates.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">{t("changesTitle")}</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {explanation.recommendations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
