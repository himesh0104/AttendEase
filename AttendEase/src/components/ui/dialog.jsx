import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import * as DialogPrimitive from "@radix-ui/react-dialog";

// Main Dialog Root
export function Dialog({ open, onOpenChange, children }) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </DialogPrimitive.Root>
  );
}

// Dialog Trigger (optional, for button that opens dialog)
export const DialogTrigger = DialogPrimitive.Trigger;

// Dialog Portal and Overlay
export function DialogPortal({ children }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      {children}
    </DialogPrimitive.Portal>
  );
}

// Enhanced Dialog Content with modern styling
export function DialogContent({ className, children, ...props }) {
  return (
    <DialogPortal>
      <DialogPrimitive.Content
        className={cn(
          "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 bg-gradient-to-br from-purple-900/95 to-blue-900/95 backdrop-blur-xl border border-white/20 shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] rounded-2xl p-6",
          className
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close className="absolute right-4 top-4 rounded-full p-2 text-white/70 hover:text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-purple-900 disabled:pointer-events-none transition-all duration-200">
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

// Dialog Header with improved spacing
export function DialogHeader({ className, children, ...props }) {
  return (
    <div className={cn("flex flex-col space-y-2 text-left mb-4", className)} {...props}>
      {children}
    </div>
  );
}

// Dialog Title with better typography
export function DialogTitle({ className, children, ...props }) {
  return (
    <DialogPrimitive.Title
      className={cn("text-2xl font-bold text-white leading-none tracking-tight", className)}
      {...props}
    >
      {children}
    </DialogPrimitive.Title>
  );
}

// Dialog Description with improved readability
export function DialogDescription({ className, children, ...props }) {
  return (
    <DialogPrimitive.Description
      className={cn("text-sm text-purple-200/80 leading-relaxed", className)}
      {...props}
    >
      {children}
    </DialogPrimitive.Description>
  );
}

// Dialog Footer with better button spacing
export function DialogFooter({ className, children, ...props }) {
  return (
    <div
      className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2 mt-6", className)}
      {...props}
    >
      {children}
    </div>
  );
}


