import type { ReactNode } from "react";

export function CodeBadge({ children }: { children: ReactNode }) {
    return (
        <code className="mx-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[0.86em] font-medium [overflow-wrap:anywhere] text-slate-800 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-indigo-300 dark:ring-slate-700">
            {children}
        </code>
    );
}
