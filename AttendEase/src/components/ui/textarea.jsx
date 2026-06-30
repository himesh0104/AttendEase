import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[80px] w-full rounded-xl border border-ae-border-subtle bg-ae-bg-surface px-3 py-2 text-sm text-white shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-ae-accent focus:border-ae-accent disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
