import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const buttonVariants = {
  default: "bg-ae-accent hover:bg-ae-accent-hover text-white shadow-sm",
  destructive: "bg-red-600 hover:bg-red-700 text-white shadow-sm",
  outline: "border border-ae-border-subtle bg-transparent hover:bg-ae-bg-hover text-white",
  secondary: "bg-ae-bg-elevated hover:bg-ae-bg-hover text-white shadow-sm",
  ghost: "hover:bg-ae-bg-hover text-white/80 hover:text-white",
  link: "text-ae-accent hover:text-ae-accent underline-offset-4 hover:underline",
  success: "bg-green-600 hover:bg-green-700 text-white shadow-sm",
  warning: "bg-yellow-600 hover:bg-yellow-700 text-white shadow-sm",
};

const buttonSizes = {
  default: "h-11 px-6 py-2.5 text-sm",
  sm: "h-9 px-4 py-2 text-xs",
  lg: "h-13 px-8 py-3 text-base",
  xl: "h-16 px-10 py-4 text-lg",
  icon: "h-11 w-11 p-0",
};

export const Button = React.forwardRef(({ 
  className, 
  variant = "default", 
  size = "default", 
  loading = false,
  disabled,
  children,
  ...props 
}, ref) => {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ae-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ae-bg-base disabled:pointer-events-none disabled:opacity-50",
        buttonVariants[variant],
        buttonSizes[size],
        className
      )}
      ref={ref}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      )}
      {children}
    </button>
  )
})
Button.displayName = "Button"
