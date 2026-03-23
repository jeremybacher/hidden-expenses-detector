"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface UploadCardProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  parseStatus: "idle" | "ready" | "parsing" | "error";
  progress: number;
  errorMessage?: string | null;
}

function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(2)} MB`;
}

export function UploadCard({
  file,
  onFileChange,
  parseStatus,
  progress,
  errorMessage
}: UploadCardProps) {
  const t = useTranslations("UploadStep");
  const inputRef = useRef<HTMLInputElement>(null);

  const onPickFile = (nextFile?: File | null) => {
    if (!nextFile) {
      return;
    }

    onFileChange(nextFile);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          accept=".pdf,application/pdf"
          onChange={(event) => onPickFile(event.target.files?.[0])}
        />

        <button
          type="button"
          className="w-full rounded-xl border border-dashed bg-muted/30 p-8 text-left transition hover:border-primary/60 hover:bg-muted/60"
          onClick={() => inputRef.current?.click()}
          onDrop={(event) => {
            event.preventDefault();
            onPickFile(event.dataTransfer.files?.[0]);
          }}
          onDragOver={(event) => event.preventDefault()}
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <UploadCloud className="h-8 w-8 text-primary" />
            <p className="text-sm font-medium">{t("dropzoneCta")}</p>
            <p className="text-xs text-muted-foreground">{t("fileHint")}</p>
          </div>
        </button>

        {file ? (
          <div className="flex items-center justify-between rounded-lg border bg-card p-3">
            <div>
              <p className="text-sm font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => onFileChange(null)}>
              <X className="h-4 w-4" />
              <span className="sr-only">{t("removeFile")}</span>
            </Button>
          </div>
        ) : null}

        {parseStatus === "parsing" ? (
          <div className="space-y-2">
            <Progress value={progress} />
            <p className="text-xs text-muted-foreground">{t("parsingStatus")}</p>
          </div>
        ) : null}

        {parseStatus === "ready" && file ? (
          <Alert>
            <AlertTitle>{t("readyTitle")}</AlertTitle>
            <AlertDescription>{t("readyDescription")}</AlertDescription>
          </Alert>
        ) : null}

        {parseStatus === "error" && errorMessage ? (
          <Alert variant="destructive">
            <AlertTitle>{t("errorTitle")}</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  );
}
