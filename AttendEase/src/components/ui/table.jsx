import * as React from "react";

export function Table({ children, ...props }) {
  return <div className="w-full overflow-auto"><table className="w-full caption-bottom text-sm" {...props}>{children}</table></div>;
}

export function TableHeader({ children, ...props }) {
  return <thead className="[&_tr]:border-b border-ae-border-subtle" {...props}>{children}</thead>;
}

export function TableBody({ children, ...props }) {
  return <tbody className="[&_tr:last-child]:border-0" {...props}>{children}</tbody>;
}

export function TableRow({ children, ...props }) {
  return <tr className="border-b border-ae-border-subtle transition-colors hover:bg-ae-bg-hover data-[state=selected]:bg-ae-bg-elevated" {...props}>{children}</tr>;
}

export function TableHead({ children, ...props }) {
  return <th className="h-12 px-4 text-left align-middle font-medium text-gray-400 [&:has([role=checkbox])]:pr-0" {...props}>{children}</th>;
}

export function TableCell({ children, ...props }) {
  return <td className="p-4 align-middle text-gray-300 [&:has([role=checkbox])]:pr-0" {...props}>{children}</td>;
}
