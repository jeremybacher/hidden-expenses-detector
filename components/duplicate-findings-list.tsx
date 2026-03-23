"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { DuplicateFinding } from "@/lib/types";

function findingTitle(finding: DuplicateFinding): string {
  if (finding.merchantB) {
    return `${finding.merchantA} + ${finding.merchantB}`;
  }
  return finding.merchantA;
}

export function DuplicateFindingsList({ findings }: { findings: DuplicateFinding[] }) {
  const t = useTranslations("ResultsStep.findings");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description", { count: findings.length })}</CardDescription>
      </CardHeader>
      <CardContent>
        {findings.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <Accordion type="single">
            {findings.map((finding) => (
              <AccordionItem key={finding.id}>
                <AccordionTrigger>
                  <div className="flex items-center gap-2">
                    <span>{findingTitle(finding)}</span>
                    <Badge variant="secondary">{t("duplicateBadge")}</Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2">
                    <p>
                      <span className="font-medium">{t("reasonLabel")}:</span>{" "}
                      {t(`reasons.${finding.reason}`)}
                    </p>
                    <p>
                      <span className="font-medium">{t("recommendationLabel")}:</span>{" "}
                      {t(`recommendations.${finding.recommendation}`)}
                    </p>
                    <p>
                      <span className="font-medium">{t("confidenceLabel")}:</span>{" "}
                      {(finding.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
