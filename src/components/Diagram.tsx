import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink, MoveHorizontal, Network } from "lucide-react";
import { useLocale } from "../i18n/LocaleContext";

export type DiagTone = "sky" | "indigo" | "violet" | "emerald" | "amber" | "rose" | "slate";

function estimateLabelWidth(text: string, cjkWidth: number, asciiWidth: number, padding: number, minWidth: number) {
    let total = 0;
    for (const ch of text) {
        total += ch.charCodeAt(0) <= 0x7f ? asciiWidth : cjkWidth;
    }
    return Math.max(minWidth, Math.ceil(total + padding));
}

const NODE_TONE_CLASSES: Record<
    DiagTone,
    {
        fill: string;
        stroke: string;
        title: string;
        sub: string;
        badgeBg: string;
        badgeText: string;
    }
> = {
    sky: {
        fill: "fill-sky-50 dark:fill-sky-950/70",
        stroke: "stroke-sky-400 dark:stroke-sky-500",
        title: "fill-sky-950 dark:fill-sky-100",
        sub: "fill-sky-700 dark:fill-sky-300",
        badgeBg: "fill-sky-500 dark:fill-sky-600",
        badgeText: "fill-white",
    },
    indigo: {
        fill: "fill-indigo-50 dark:fill-indigo-950/70",
        stroke: "stroke-indigo-400 dark:stroke-indigo-500",
        title: "fill-indigo-950 dark:fill-indigo-100",
        sub: "fill-indigo-700 dark:fill-indigo-300",
        badgeBg: "fill-indigo-500 dark:fill-indigo-600",
        badgeText: "fill-white",
    },
    violet: {
        fill: "fill-violet-50 dark:fill-violet-950/70",
        stroke: "stroke-violet-400 dark:stroke-violet-500",
        title: "fill-violet-950 dark:fill-violet-100",
        sub: "fill-violet-700 dark:fill-violet-300",
        badgeBg: "fill-violet-500 dark:fill-violet-600",
        badgeText: "fill-white",
    },
    emerald: {
        fill: "fill-emerald-50 dark:fill-emerald-950/70",
        stroke: "stroke-emerald-400 dark:stroke-emerald-500",
        title: "fill-emerald-950 dark:fill-emerald-100",
        sub: "fill-emerald-700 dark:fill-emerald-300",
        badgeBg: "fill-emerald-600 dark:fill-emerald-600",
        badgeText: "fill-white",
    },
    amber: {
        fill: "fill-amber-50 dark:fill-amber-950/70",
        stroke: "stroke-amber-400 dark:stroke-amber-500",
        title: "fill-amber-950 dark:fill-amber-100",
        sub: "fill-amber-700 dark:fill-amber-300",
        badgeBg: "fill-amber-500 dark:fill-amber-600",
        badgeText: "fill-white",
    },
    rose: {
        fill: "fill-rose-50 dark:fill-rose-950/70",
        stroke: "stroke-rose-400 dark:stroke-rose-500",
        title: "fill-rose-950 dark:fill-rose-100",
        sub: "fill-rose-700 dark:fill-rose-300",
        badgeBg: "fill-rose-500 dark:fill-rose-600",
        badgeText: "fill-white",
    },
    slate: {
        fill: "fill-slate-100 dark:fill-slate-800/90",
        stroke: "stroke-slate-300 dark:stroke-slate-600",
        title: "fill-slate-900 dark:fill-slate-100",
        sub: "fill-slate-600 dark:fill-slate-400",
        badgeBg: "fill-slate-600 dark:fill-slate-600",
        badgeText: "fill-white",
    },
};

export interface LegendItem {
    label: string;
    tone: DiagTone;
}

export function DiagramCard({
    id,
    number,
    title,
    caption,
    legend,
    viewBox,
    minWidth = 620,
    interactiveHint,
    hasInteractiveNodes = false,
    children,
}: {
    id?: string;
    number?: string;
    title: string;
    caption?: string;
    legend?: LegendItem[];
    viewBox: string;
    minWidth?: number;
    interactiveHint?: string;
    hasInteractiveNodes?: boolean;
    children: ReactNode;
}) {
    const { locale } = useLocale();

    return (
        <figure
            id={id}
            className="my-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-700/90 dark:bg-slate-900/90"
        >
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/90 px-4 py-3 dark:border-slate-700/80 dark:bg-slate-800/70">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        {number && (
                            <span className="inline-flex items-center gap-1 rounded bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                                <Network className="h-3 w-3" aria-hidden="true" />
                                {number}
                            </span>
                        )}
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</span>
                    </div>
                    {caption && <p className="mt-1 mb-0 text-xs text-slate-500 dark:text-slate-400">{caption}</p>}
                </div>
                {interactiveHint && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800">
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        {interactiveHint}
                    </span>
                )}
            </figcaption>

            {legend && legend.length > 0 && (
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-b border-slate-100 bg-slate-50/50 px-4 py-2 text-[11px] dark:border-slate-800 dark:bg-slate-900/60">
                    {legend.map((item) => {
                        const t = NODE_TONE_CLASSES[item.tone];
                        return (
                            <span
                                key={item.label}
                                className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300"
                            >
                                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                                    <rect
                                        x="1"
                                        y="1"
                                        width="12"
                                        height="12"
                                        rx="3"
                                        className={`${t.fill} ${t.stroke}`}
                                        strokeWidth="1.5"
                                    />
                                </svg>
                                <span>{item.label}</span>
                            </span>
                        );
                    })}
                </div>
            )}

            <div className="flex items-center justify-end gap-1 border-b border-slate-100 bg-slate-50/30 px-3 py-1 text-[10.5px] text-slate-500 md:hidden dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
                <MoveHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>
                    {locale === "ja" ? "図は左右にスクロールできます" : "Swipe horizontally to view the full diagram"}
                </span>
            </div>

            <div className="overflow-x-auto bg-[radial-gradient(#cbd5e1_0.8px,transparent_0.8px)] bg-[length:16px_16px] p-3 sm:p-4 dark:bg-[radial-gradient(#1e293b_0.8px,transparent_0.8px)]">
                <svg
                    viewBox={viewBox}
                    style={{ minWidth: `${minWidth}px` }}
                    className="block h-auto w-full select-none"
                    role={hasInteractiveNodes ? "region" : "img"}
                    aria-label={title}
                >
                    {children}
                </svg>
            </div>
        </figure>
    );
}

const ARROW_MARKER_COLORS: Record<DiagTone, string> = {
    slate: "fill-slate-400 dark:fill-slate-500",
    sky: "fill-sky-500 dark:fill-sky-400",
    indigo: "fill-indigo-500 dark:fill-indigo-400",
    violet: "fill-violet-500 dark:fill-violet-400",
    emerald: "fill-emerald-500 dark:fill-emerald-400",
    amber: "fill-amber-500 dark:fill-amber-400",
    rose: "fill-rose-500 dark:fill-rose-400",
};

const ARROW_STROKE_CLASSES: Record<DiagTone, string> = {
    slate: "stroke-slate-400 dark:stroke-slate-500",
    sky: "stroke-sky-500 dark:stroke-sky-400",
    indigo: "stroke-indigo-500 dark:stroke-indigo-400",
    violet: "stroke-violet-500 dark:stroke-violet-400",
    emerald: "stroke-emerald-500 dark:stroke-emerald-400",
    amber: "stroke-amber-500 dark:stroke-amber-400",
    rose: "stroke-rose-500 dark:stroke-rose-400",
};

export function DiagDefs({ prefix = "diag" }: { prefix?: string }) {
    const tones: DiagTone[] = ["slate", "sky", "indigo", "violet", "emerald", "amber", "rose"];
    return (
        <defs>
            {tones.map((tone) => (
                <marker
                    key={tone}
                    id={`${prefix}-arrow-${tone}`}
                    viewBox="0 0 10 10"
                    refX="8.5"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto-start-reverse"
                >
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" className={ARROW_MARKER_COLORS[tone]} />
                </marker>
            ))}
        </defs>
    );
}

export function DiagGroup({
    x,
    y,
    w,
    h,
    label,
    tone = "slate",
}: {
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    tone?: DiagTone;
}) {
    const t = NODE_TONE_CLASSES[tone];
    const badgeW = Math.min(w - 24, estimateLabelWidth(label, 10.5, 6.6, 22, 96));
    return (
        <g>
            <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx={12}
                strokeWidth={1.25}
                strokeDasharray="5 4"
                className="fill-white/75 stroke-slate-300 dark:fill-slate-900/55 dark:stroke-slate-700"
            />
            <rect x={x + 12} y={y - 10} width={badgeW} height={20} rx={6} className={t.badgeBg} />
            <text x={x + 22} y={y + 3.5} className={`text-[10.5px] font-bold ${t.badgeText}`}>
                {label}
            </text>
        </g>
    );
}

export function DiagNode({
    x,
    y,
    w,
    h,
    title,
    subtitle,
    lines,
    tone = "slate",
    badge,
    to,
}: {
    x: number;
    y: number;
    w: number;
    h: number;
    title: string;
    subtitle?: string;
    lines?: string[];
    tone?: DiagTone;
    badge?: string;
    to?: string;
}) {
    const navigate = useNavigate();
    const { locale } = useLocale();
    const t = NODE_TONE_CLASSES[tone];
    const cx = x + w / 2;
    const isClickable = Boolean(to);
    const hasBodyLines = Boolean(lines && lines.length > 0);
    const titleY = hasBodyLines ? y + 21 : subtitle ? (isClickable ? y + h / 2 - 8 : y + h / 2 - 4) : y + h / 2 + 4;
    const subtitleY = hasBodyLines ? y + 37 : isClickable ? y + h / 2 + 8 : y + h / 2 + 13;
    const badgeW = badge ? estimateLabelWidth(badge, 9.5, 5.8, 12, 54) : 0;

    const inner = (
        <>
            <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx={10}
                strokeWidth={1.6}
                className={`${t.fill} ${t.stroke} ${
                    isClickable
                        ? "transition-all group-hover:stroke-[2.4] group-hover:brightness-95 dark:group-hover:brightness-110"
                        : ""
                }`}
            />
            {badge && (
                <>
                    <rect x={x + w - badgeW - 8} y={y + 6} width={badgeW} height={16} rx={5} className={t.badgeBg} />
                    <text
                        x={x + w - badgeW / 2 - 8}
                        y={y + 17}
                        textAnchor="middle"
                        className={`text-[9px] font-bold ${t.badgeText}`}
                    >
                        {badge}
                    </text>
                </>
            )}
            <text
                x={badge ? x + 12 : cx}
                y={titleY}
                textAnchor={badge ? "start" : "middle"}
                className={`text-[12.5px] font-bold ${t.title}`}
            >
                {title}
            </text>
            {subtitle && (
                <text
                    x={badge ? x + 12 : cx}
                    y={subtitleY}
                    textAnchor={badge ? "start" : "middle"}
                    className={`font-mono text-[10px] ${t.sub}`}
                >
                    {subtitle}
                </text>
            )}
            {lines?.map((line, i) => (
                <text
                    key={line}
                    x={badge ? x + 12 : cx}
                    y={y + (subtitle ? 53 : 39) + i * 15}
                    textAnchor={badge ? "start" : "middle"}
                    className={`text-[10.5px] ${t.sub}`}
                >
                    {line}
                </text>
            ))}
            {isClickable && (
                <text
                    x={x + w - 10}
                    y={y + h - 7}
                    textAnchor="end"
                    className="fill-indigo-600 text-[9.5px] font-bold opacity-85 group-hover:opacity-100 dark:fill-indigo-400"
                >
                    {locale === "ja" ? "章を開く →" : "Open →"}
                </text>
            )}
        </>
    );

    if (to) {
        return (
            <a
                href={`${import.meta.env.BASE_URL}${to.replace(/^\//, "")}`}
                onClick={(e) => {
                    e.preventDefault();
                    navigate(to);
                }}
                aria-label={locale === "ja" ? `${title} の章を開く` : `Open chapter: ${title}`}
                className="group cursor-pointer focus:outline-none [&:focus-visible_rect:first-child]:stroke-indigo-500 [&:focus-visible_rect:first-child]:stroke-[2.8]"
            >
                {inner}
            </a>
        );
    }

    return <g>{inner}</g>;
}

export function DiagArrow({
    d,
    tone = "slate",
    prefix = "diag",
    dashed = false,
    label,
    labelX,
    labelY,
}: {
    d: string;
    tone?: DiagTone;
    prefix?: string;
    dashed?: boolean;
    label?: string;
    labelX?: number;
    labelY?: number;
}) {
    const strokeClass = ARROW_STROKE_CLASSES[tone];
    const labelWidth = label ? estimateLabelWidth(label, 8.2, 5.6, 16, 44) : 0;

    return (
        <g>
            <path
                d={d}
                fill="none"
                strokeWidth={1.7}
                strokeDasharray={dashed ? "5 4" : undefined}
                markerEnd={`url(#${prefix}-arrow-${tone})`}
                className={strokeClass}
            />
            {label && labelX !== undefined && labelY !== undefined && (
                <g>
                    <rect
                        x={labelX - labelWidth / 2}
                        y={labelY - 10}
                        width={labelWidth}
                        height={18}
                        rx={5}
                        className="fill-white/95 stroke-slate-200 dark:fill-slate-900/95 dark:stroke-slate-700"
                        strokeWidth={1}
                    />
                    <text
                        x={labelX}
                        y={labelY + 2.5}
                        textAnchor="middle"
                        className="fill-slate-600 text-[9.5px] font-semibold dark:fill-slate-300"
                    >
                        {label}
                    </text>
                </g>
            )}
        </g>
    );
}
