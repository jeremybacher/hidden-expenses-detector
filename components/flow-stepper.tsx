"use client";

import { Check, FileUp, KeyRound, Sparkles, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

type StepStatus = "completed" | "active" | "upcoming";

interface FlowStepperProps {
  labels: string[];
  currentStep: number;
}

function getStatus(stepNumber: number, currentStep: number): StepStatus {
  if (stepNumber < currentStep) {
    return "completed";
  }
  if (stepNumber === currentStep) {
    return "active";
  }
  return "upcoming";
}

function StepIcon({ index, status }: { index: number; status: StepStatus }) {
  if (status === "completed") {
    return <Check className="h-4 w-4" />;
  }

  const icons = [FileUp, KeyRound, Sparkles, Lightbulb] as const;
  const Icon = icons[index] ?? Lightbulb;
  return <Icon className="h-4 w-4" />;
}

export function FlowStepper({ labels, currentStep }: FlowStepperProps) {
  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[680px] rounded-xl border bg-muted/30 px-4 py-4">
        <ol className="grid grid-cols-4 gap-2">
          {labels.map((label, index) => {
            const stepNumber = index + 1;
            const status = getStatus(stepNumber, currentStep);
            const isActive = status === "active";
            const isCompleted = status === "completed";
            const lineActive = currentStep > stepNumber;

            return (
              <li key={label} className="relative flex flex-col items-center gap-2 text-center">
                {index < labels.length - 1 ? (
                  <div className="pointer-events-none absolute left-1/2 top-[18px] z-0 h-[2px] w-full bg-border">
                    <div
                      className={cn(
                        "h-full transition-all duration-300",
                        lineActive ? "w-full bg-primary" : "w-0 bg-primary"
                      )}
                    />
                  </div>
                ) : null}

                <div
                  className={cn(
                    "relative z-10 flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                    isCompleted && "border-primary bg-primary text-primary-foreground",
                    isActive &&
                      "border-primary bg-primary text-primary-foreground shadow-[0_0_0_4px_hsl(var(--primary)/0.15)]",
                    status === "upcoming" && "border-border bg-background text-muted-foreground"
                  )}
                >
                  <StepIcon index={index} status={status} />
                </div>

                <span
                  className={cn(
                    "text-xs md:text-sm",
                    isActive || isCompleted ? "font-semibold text-foreground" : "font-medium text-muted-foreground"
                  )}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
