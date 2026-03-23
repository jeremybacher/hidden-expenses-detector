"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { AIProvider } from "@/lib/types";

interface ProviderSelectorProps {
  value: AIProvider;
  onChange: (provider: AIProvider) => void;
  disabled?: boolean;
}

const PROVIDERS: AIProvider[] = ["openai", "claude", "gemini"];

export function ProviderSelector({ value, onChange, disabled }: ProviderSelectorProps) {
  const t = useTranslations("ProviderStep");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup>
          {PROVIDERS.map((provider) => {
            const id = `provider-${provider}`;
            return (
              <Label
                key={provider}
                htmlFor={id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border p-4"
              >
                <RadioGroupItem
                  id={id}
                  name="provider"
                  value={provider}
                  checked={value === provider}
                  onChange={() => onChange(provider)}
                  disabled={disabled}
                />
                <div>
                  <p className="text-sm font-medium">{t(`providers.${provider}.label`)}</p>
                  <p className="text-xs text-muted-foreground">
                    {t(`providers.${provider}.description`)}
                  </p>
                </div>
              </Label>
            );
          })}
        </RadioGroup>
      </CardContent>
    </Card>
  );
}
