import * as React from "react";
import { cn } from "@/lib/utils";

const variantClasses = {
  default: "bg-ae-accent text-white",
  secondary: "bg-ae-bg-elevated text-white",
  destructive: "bg-red-600 text-white",
  outline: "border border-ae-border-subtle text-white"
};

const Badge = ({ children, className, variant = "default", ...props }) => {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export { Badge };
