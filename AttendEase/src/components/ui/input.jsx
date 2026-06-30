import * as React from "react";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";

const Input = React.forwardRef(({ className, type, error, label, icon, ...props }, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  return (
    <div className="relative w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-200 mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50">
            {icon}
          </div>
        )}
        <input
          type={inputType}
          className={cn(
            "flex h-11 w-full rounded-xl border border-ae-border-subtle bg-ae-bg-surface px-4 py-2 text-sm text-white placeholder:text-gray-400 transition-colors",
            "focus:border-ae-accent focus:ring-1 focus:ring-ae-accent focus:bg-ae-bg-hover focus:outline-none",
            "hover:border-gray-500 hover:bg-ae-bg-hover",
            "disabled:cursor-not-allowed disabled:opacity-50",
            icon && "pl-11",
            isPassword && "pr-11",
            error && "border-red-400 focus:border-red-400 focus:ring-red-400",
            className
          )}
          ref={ref}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-ae-accent focus:ring-offset-2 focus:ring-offset-ae-bg-base rounded-md p-1"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
});

Input.displayName = "Input";

export { Input };
