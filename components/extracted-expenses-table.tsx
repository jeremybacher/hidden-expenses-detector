"use client";

import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import type { ParsedExpense } from "@/lib/types";

export function ExtractedExpensesTable({ expenses }: { expenses: ParsedExpense[] }) {
  const locale = useLocale();
  const t = useTranslations("ResultsStep.expenses");
  const amountFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD"
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description", { count: expenses.length })}</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-80">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("columns.merchant")}</TableHead>
                <TableHead>{t("columns.amount")}</TableHead>
                <TableHead>{t("columns.date")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell>{expense.merchant}</TableCell>
                  <TableCell>{amountFormatter.format(expense.amount)}</TableCell>
                  <TableCell>{expense.dateRaw ?? t("notAvailable")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
