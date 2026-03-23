"use client";

import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import type { RecurringGroup } from "@/lib/types";

export function RecurringGroupsList({ groups }: { groups: RecurringGroup[] }) {
  const locale = useLocale();
  const t = useTranslations("ResultsStep.recurring");
  const amountFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD"
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description", { count: groups.length })}</CardDescription>
      </CardHeader>
      <CardContent>
        {groups.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("columns.merchant")}</TableHead>
                <TableHead>{t("columns.count")}</TableHead>
                <TableHead>{t("columns.average")}</TableHead>
                <TableHead>{t("columns.total")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groups.slice(0, 10).map((group) => (
                <TableRow key={group.merchantKey}>
                  <TableCell>{group.displayMerchant}</TableCell>
                  <TableCell>{group.count}</TableCell>
                  <TableCell>{amountFormatter.format(group.averageAmount)}</TableCell>
                  <TableCell>{amountFormatter.format(group.totalAmount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
