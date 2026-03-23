"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface TokenInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function TokenInput({ value, onChange, disabled }: TokenInputProps) {
  const t = useTranslations("TokenStep");
  const [visible, setVisible] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Label htmlFor="api-key">{t("label")}</Label>
        <div className="flex gap-2">
          <Input
            id="api-key"
            type={visible ? "text" : "password"}
            value={value}
            placeholder={t("placeholder")}
            onChange={(event) => onChange(event.target.value)}
            autoComplete="off"
            disabled={disabled}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setVisible((current) => !current)}
            disabled={disabled}
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span className="sr-only">{t("toggleVisibility")}</span>
          </Button>
        </div>
        <Alert>
          <AlertDescription>{t("privacy")}</AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
