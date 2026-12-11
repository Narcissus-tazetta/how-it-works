import type { ReactNode } from "react";
import { BarChart3, Info, Lightbulb, TriangleAlert } from "lucide-react";
import { useLocale } from "../i18n/LocaleContext";

export function IntuitionBox({ title, children }: { title?: string; children: ReactNode }) {
    const { locale } = useLocale();
    const resolvedTitle = title ?? (locale === "ja" ? "この章の設計ポイント" : "Key Design Takeaway");

    return (
        <div className="my-5 rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-3.5 text-[15px] leading-relaxed text-slate-800 dark:border-indigo-800/70 dark:bg-indigo-950/40 dark:text-slate-200">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wide text-indigo-700 uppercase dark:text-indigo-300">
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{resolvedTitle}</span>
            </div>
            <div className="space-y-1.5 [&>p]:my-0">{children}</div>
        </div>
    );
}

type CalloutVariant = "note" | "measurement" | "pitfall";

const CALLOUT_STYLE: Record<
    CalloutVariant,
    {
        wrapper: string;
        badge: string;
        defaultTitleJa: string;
        defaultTitleEn: string;
        Icon: typeof Info;
    }
> = {
    note: {
        wrapper:
            "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300",
        badge: "text-slate-600 dark:text-slate-300",
        defaultTitleJa: "補足",
        defaultTitleEn: "Note",
        Icon: Info,
    },
    measurement: {
        wrapper:
            "border-emerald-200 bg-emerald-50/70 text-slate-800 dark:border-emerald-800/70 dark:bg-emerald-950/30 dark:text-slate-200",
        badge: "text-emerald-700 dark:text-emerald-300",
        defaultTitleJa: "実測データ",
        defaultTitleEn: "Benchmarks",
        Icon: BarChart3,
    },
    pitfall: {
        wrapper:
            "border-amber-200 bg-amber-50/80 text-slate-800 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-slate-200",
        badge: "text-amber-700 dark:text-amber-300",
        defaultTitleJa: "ハマりどころ",
        defaultTitleEn: "Pitfall",
        Icon: TriangleAlert,
    },
};

export function Callout({
    variant = "note",
    title,
    children,
}: {
    variant?: CalloutVariant;
    title?: string;
    children: ReactNode;
}) {
    const { locale } = useLocale();
    const style = CALLOUT_STYLE[variant];
    const Icon = style.Icon;
    const defaultTitle = locale === "ja" ? style.defaultTitleJa : style.defaultTitleEn;

    return (
        <aside className={`my-5 rounded-xl border px-4 py-3.5 text-[14.5px] leading-relaxed ${style.wrapper}`}>
            <div className={`mb-1.5 flex items-center gap-1.5 text-xs font-bold ${style.badge}`}>
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{title ?? defaultTitle}</span>
            </div>
            <div className="space-y-2 [&>p]:my-1 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">{children}</div>
        </aside>
    );
}

export function StepList({ items }: { items: { title: string; detail: string }[] }) {
    return (
        <ol className="my-5 list-none space-y-2.5 pl-0!">
            {items.map((item, idx) => (
                <li
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 dark:border-slate-700/80 dark:bg-slate-800/50"
                >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500 font-mono text-xs font-bold text-white">
                        {idx + 1}
                    </span>
                    <div className="min-w-0 text-sm">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{item.title}</div>
                        <p className="mt-0.5 mb-0 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                            {item.detail}
                        </p>
                    </div>
                </li>
            ))}
        </ol>
    );
}
