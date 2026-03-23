"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { UploadCard } from "@/components/upload-card";
import { ProviderSelector } from "@/components/provider-selector";
import { TokenInput } from "@/components/token-input";
import { AnalysisProgress } from "@/components/analysis-progress";
import { ExtractedExpensesTable } from "@/components/extracted-expenses-table";
import { DuplicateFindingsList } from "@/components/duplicate-findings-list";
import { RecommendationsPanel } from "@/components/recommendations-panel";
import { RecurringGroupsList } from "@/components/recurring-groups-list";
import { FlowStepper } from "@/components/flow-stepper";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { analyzeResponseSchema, providerSchema } from "@/lib/validation";
import type { AIProvider, AnalysisResult } from "@/lib/types";

const formSchema = z.object({
  provider: providerSchema,
  apiKey: z.string().min(8)
});

type FormValues = z.infer<typeof formSchema>;
type Step = 1 | 2 | 3 | 4;
const uploadErrorCodes = new Set([
  "missing_file",
  "invalid_file_type",
  "file_too_large",
  "pdf_parse_failed",
  "no_expenses_found"
]);

function inferProviderFromApiKey(apiKey: string): AIProvider | null {
  if (!apiKey) {
    return null;
  }

  const value = apiKey.trim();
  if (/^AIza[0-9A-Za-z\-_]{10,}$/.test(value)) {
    return "gemini";
  }
  if (/^sk-ant-/i.test(value)) {
    return "claude";
  }
  if (/^sk-[A-Za-z0-9]/.test(value)) {
    return "openai";
  }

  return null;
}

export function AppShell() {
  const t = useTranslations("App");
  const tErrors = useTranslations("Errors");
  const [step, setStep] = useState<Step>(1);
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisWarningCode, setAnalysisWarningCode] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      provider: "openai",
      apiKey: ""
    }
  });

  const steps = [t("steps.upload"), t("steps.provider"), t("steps.analyze"), t("steps.results")];
  const uploadError = errorCode && uploadErrorCodes.has(errorCode) ? errorCode : null;
  const selectedProvider = form.watch("provider");
  const apiKeyValue = form.watch("apiKey");
  const inferredProvider = inferProviderFromApiKey(apiKeyValue);
  const providerMismatch = inferredProvider !== null && inferredProvider !== selectedProvider;

  useEffect(() => {
    if (!isAnalyzing) {
      return;
    }

    const interval = setInterval(() => {
      setProgress((current) => Math.min(92, current + 7));
    }, 450);

    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const onFileChange = (nextFile: File | null) => {
    if (!nextFile) {
      setFile(null);
      setErrorCode(null);
      return;
    }

    const isPdf =
      nextFile.type === "application/pdf" || nextFile.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setErrorCode("invalid_file_type");
      setFile(null);
      return;
    }

    setFile(nextFile);
    setErrorCode(null);
  };

  const resetFlow = () => {
    setStep(1);
    setFile(null);
    setAnalysis(null);
    setAnalysisWarningCode(null);
    setProgress(0);
    setErrorCode(null);
    form.reset({
      provider: "openai",
      apiKey: ""
    });
  };

  const analyze = form.handleSubmit(
    async (values) => {
      if (!file) {
        setErrorCode("missing_file");
        setStep(1);
        return;
      }

      setIsAnalyzing(true);
      setProgress(18);
      setStep(3);
      setErrorCode(null);

      try {
        const body = new FormData();
        body.append("file", file);
        body.append("provider", values.provider);
        body.append("apiKey", values.apiKey);

        const response = await fetch("/api/analyze", {
          method: "POST",
          body
        });

        const payload = await response.json();
        if (!response.ok) {
          setErrorCode(payload?.error?.code ?? "analysis_failed");
          setStep(2);
          return;
        }

        const validated = analyzeResponseSchema.parse(payload);
        setAnalysis(validated.data);
        setAnalysisWarningCode(validated.meta?.warningCode ?? null);
        setProgress(100);
        setStep(4);
        form.setValue("apiKey", "");
      } catch {
        setErrorCode("analysis_failed");
        setStep(2);
      } finally {
        setTimeout(() => {
          setIsAnalyzing(false);
          setProgress(0);
        }, 300);
      }
    },
    () => {
      setErrorCode("invalid_input");
    }
  );

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 p-4 md:p-8">
      <Card className="bg-gradient-to-r from-card via-card to-accent/30">
        <CardHeader className="gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <CardTitle className="text-3xl">{t("title")}</CardTitle>
            <CardDescription className="max-w-3xl text-sm md:text-base">
              {t("subtitle")}
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </CardHeader>
        <CardContent>
          <FlowStepper labels={steps} currentStep={step} />
        </CardContent>
      </Card>

      {step === 1 ? (
        <section className="space-y-4">
          <UploadCard
            file={file}
            onFileChange={onFileChange}
            parseStatus={uploadError ? "error" : file ? "ready" : "idle"}
            progress={progress}
            errorMessage={uploadError ? tErrors(uploadError) : null}
          />
          <div className="flex justify-end">
            <Button type="button" onClick={() => setStep(2)} disabled={!file}>
              {t("actions.continue")}
            </Button>
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/20 px-3 py-2">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">{t("selectedFile.title")}:</span>
              <span className="rounded-md border bg-background px-2 py-1">{file?.name ?? t("selectedFile.none")}</span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setStep(1)} disabled={isAnalyzing}>
              {t("selectedFile.change")}
            </Button>
          </div>
          <ProviderSelector
            value={selectedProvider}
            onChange={(provider) => {
              form.setValue("provider", provider);
              setErrorCode(null);
            }}
            disabled={isAnalyzing}
          />
          <TokenInput
            value={apiKeyValue}
            onChange={(value) => {
              form.setValue("apiKey", value);
              setErrorCode(null);
            }}
            disabled={isAnalyzing}
          />
          {providerMismatch ? (
            <Alert>
              <AlertTitle>{t("providerMismatch.title")}</AlertTitle>
              <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  {t("providerMismatch.description", {
                    provider: t(`providerLabels.${inferredProvider}`)
                  })}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => form.setValue("provider", inferredProvider)}
                >
                  {t("providerMismatch.action", {
                    provider: t(`providerLabels.${inferredProvider}`)
                  })}
                </Button>
              </AlertDescription>
            </Alert>
          ) : null}
          {errorCode ? <ErrorState errorCode={errorCode} /> : null}
          <div className="flex flex-wrap justify-between gap-3">
            <Button type="button" variant="outline" onClick={() => setStep(1)} disabled={isAnalyzing}>
              {t("actions.back")}
            </Button>
            <Button
              type="button"
              onClick={() => void analyze()}
              disabled={isAnalyzing || !file || apiKeyValue.trim().length < 8 || providerMismatch}
            >
              {t("actions.analyze")}
            </Button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="space-y-4">
          <AnalysisProgress progress={progress} />
        </section>
      ) : null}

      {step === 4 ? (
        <section className="space-y-4">
          {analysis ? (
            <>
              {analysisWarningCode ? (
                <Alert>
                  <AlertTitle>{t("warnings.title")}</AlertTitle>
                  <AlertDescription>{t(`warnings.${analysisWarningCode}`)}</AlertDescription>
                </Alert>
              ) : null}
              <RecommendationsPanel explanation={analysis.explanation} />
              <DuplicateFindingsList findings={analysis.duplicateFindings} />
              <RecurringGroupsList groups={analysis.recurringGroups} />
              <ExtractedExpensesTable expenses={analysis.parsedExpenses} />
            </>
          ) : (
            <EmptyState />
          )}
          <div className="flex justify-end">
            <Button type="button" onClick={resetFlow}>
              {t("actions.reset")}
            </Button>
          </div>
        </section>
      ) : null}
    </main>
  );
}
