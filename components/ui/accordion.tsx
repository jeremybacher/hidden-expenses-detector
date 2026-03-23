import * as React from "react";
import { cn } from "@/lib/utils";

function Accordion({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { type?: "single" | "multiple" }) {
  return <div className={cn("space-y-3", className)} {...props} />;
}

function AccordionItem({
  className,
  ...props
}: React.DetailsHTMLAttributes<HTMLDetailsElement>) {
  return <details className={cn("rounded-lg border bg-card px-4 py-3", className)} {...props} />;
}

function AccordionTrigger({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return <summary className={cn("cursor-pointer list-none font-medium", className)} {...props} />;
}

function AccordionContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("pt-3 text-sm text-muted-foreground", className)} {...props} />;
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
