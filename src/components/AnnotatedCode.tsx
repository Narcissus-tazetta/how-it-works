import { FileCode2 } from "lucide-react";
import { useLocale } from "../i18n/LocaleContext";

export interface CodeAnnotation {
    label: string;
    text: string;
}

export type CodeKindLabel = "実コード抜粋" | "構造イメージ（擬似コード）" | "Source Excerpt" | "Pseudocode";

export function AnnotatedCode({
    file,
    title,
    kindLabel,
    code,
    annotations,
}: {
    file: string;
    title: string;
    kindLabel?: CodeKindLabel;
    code: string;
    annotations: CodeAnnotation[];
}) {
    const { locale } = useLocale();
    const resolvedKindLabel: CodeKindLabel = kindLabel ?? (locale === "ja" ? "実コード抜粋" : "Source Excerpt");
    const isExcerpt = resolvedKindLabel === "実コード抜粋" || resolvedKindLabel === "Source Excerpt";
    const lines = code.trimEnd().split("\n");

    return (
        <div className="my-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-xs dark:border-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/70 px-4 py-2.5 text-xs">
                <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 font-mono text-indigo-300">
                    <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 break-all">{file}</span>
                    <span
                        className={`shrink-0 rounded px-1.5 py-0.5 font-sans text-[10px] font-bold ${
                            isExcerpt ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                        }`}
                    >
                        {resolvedKindLabel}
                    </span>
                </div>
                <span className="text-[11px] font-medium text-slate-400">{title}</span>
            </div>

            <div className="overflow-x-auto px-4 py-3.5">
                <pre className="m-0 font-mono text-[12.5px] leading-relaxed text-slate-100">
                    {lines.map((line, idx) => (
                        <div key={idx} className="flex gap-4">
                            <span className="w-5 shrink-0 select-none text-right text-slate-500">{idx + 1}</span>
                            <span className="whitespace-pre">{line}</span>
                        </div>
                    ))}
                </pre>
            </div>

            {annotations.length > 0 && (
                <div className="border-t border-slate-800 bg-slate-900/95 px-4 py-3.5">
                    <div className="mb-2 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                        {locale === "ja" ? "ここがポイント（噛み砕き注釈）" : "Key Takeaways (Annotated)"}
                    </div>
                    <ul className="m-0 list-none space-y-2 p-0 text-xs leading-relaxed text-slate-300">
                        {annotations.map((item) => (
                            <li key={item.label} className="flex flex-col items-start gap-1 sm:flex-row sm:gap-2">
                                <span className="mt-0.5 shrink-0 rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-indigo-300">
                                    {item.label}
                                </span>
                                <span className="min-w-0">{item.text}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
