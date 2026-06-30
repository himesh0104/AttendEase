// alert.jsx
import * as React from "react";

export function Alert({ children, className = "" }) {
  return (
    <div className={`p-4 rounded-xl border border-ae-border-subtle bg-ae-bg-surface ${className}`}>
      {children}
    </div>
  );
}

export function AlertDescription({ children, className = "" }) {
  return <p className={`text-sm text-gray-400 ${className}`}>{children}</p>;
}
