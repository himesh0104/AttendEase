import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ children, className = "", gradient = false, ...props }) {
  return (
    <div className={cn(
      "bg-ae-bg-surface border border-ae-border-subtle rounded-2xl shadow-sm transition-colors",
      gradient && "bg-ae-bg-surface/50 backdrop-blur-xl border border-white/10 shadow-glass-md",
      className
    )} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "", ...props }) {
  return (
    <div className={cn("p-6 flex flex-col space-y-1.5", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = "", ...props }) {
  return (
    <h3 className={cn("text-lg font-medium leading-none tracking-tight text-white", className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = "", ...props }) {
  return (
    <p className={cn("text-sm text-gray-400", className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = "", ...props }) {
  return (
    <div className={cn("p-6 pt-0", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = "", ...props }) {
  return (
    <div className={cn("flex items-center p-6 pt-0", className)} {...props}>
      {children}
    </div>
  );
}
