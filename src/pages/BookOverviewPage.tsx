import { lazy, Suspense } from "react";
import { ArrowLeft, ArrowRight, BookOpen, FileCode2, Network } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import ceyradIcon from "../assets/covers/ceyrad.png";
import curstyleIcon from "../assets/icons/curstyle.svg";
import livewallpaperIcon from "../assets/icons/livewallpaper.png";
import xaeronavIcon from "../assets/icons/xaeronav.png";
import { findBook } from "../content/books";
import { SITE_NAME, useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLocale } from "../i18n/LocaleContext";

const BOOK_ICONS: Record<string, string> = {
    ceyrad: ceyradIcon,
    curstyle: curstyleIcon,
    livewallpaper: livewallpaperIcon,
    xaeronav: xaeronavIcon,
};

const SystemArchitectureDiagramJa = lazy(() =>
    import("../books/livewallpaper/diagrams/ArchitectureMap").then((m) => ({
        default: m.SystemArchitectureDiagram,
    })),
);

const SystemArchitectureDiagramEn = lazy(() =>
    import("../books/livewallpaper/en/diagrams/ArchitectureMap").then((m) => ({
        default: m.SystemArchitectureDiagram,
    })),
);

const XaeroNavArchitectureDiagramJa = lazy(() =>
    import("../books/xaeronav/diagrams/ArchitectureMap").then((m) => ({
        default: m.XaeroNavArchitectureDiagram,
    })),
);

const XaeroNavArchitectureDiagramEn = lazy(() =>
    import("../books/xaeronav/en/diagrams/ArchitectureMap").then((m) => ({
        default: m.XaeroNavArchitectureDiagram,
    })),
);

const TimeTreeArchitectureMap = lazy(() =>
    import("../books/timetree-sync/Diagrams").then((m) => ({ default: m.TimeTreeArchitectureMap })),
);

const CeyradArchitectureMap = lazy(() =>
    import("../books/ceyrad/Diagrams").then((m) => ({ default: m.CeyradArchitectureMap })),
);

const CurstyleArchitectureMap = lazy(() =>
    import("../books/curstyle/Diagrams").then((m) => ({ default: m.CurstyleArchitectureMap })),
);

const AiForDiscordArchitectureMap = lazy(() =>
    import("../books/ai-for-discord/Diagrams").then((m) => ({ default: m.AiForDiscordArchitectureMap })),
);

function DiagramFallback({ isJa }: { isJa: boolean }) {
    return (
        <div
            aria-busy="true"
            className="flex h-64 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
        >
            {isJa ? "全体アーキテクチャマップを読み込み中…" : "Loading system architecture map…"}
        </div>
    );
}

export function BookOverviewPage() {
    const { bookSlug } = useParams<{ bookSlug: string }>();
    const { locale } = useLocale();
    const isJa = locale === "ja";
    const book = bookSlug ? findBook(bookSlug, locale) : undefined;
    const isPublished = book?.status === "published";

    useDocumentMeta(
        isPublished && book
            ? {
                  title: `${book.title} | ${SITE_NAME}`,
                  description: book.subtitle,
                  path: `/books/${book.slug}`,
              }
            : {
                  title: isJa ? `Book が見つかりませんでした | ${SITE_NAME}` : `Book Not Found | ${SITE_NAME}`,
                  path: bookSlug ? `/books/${bookSlug}` : "/",
              },
    );

    if (!book || !isPublished) {
        return (
            <div className="mx-auto max-w-2xl px-4 py-20 text-center">
                <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
                    <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {isJa ? "Book が見つかりませんでした" : "Book Not Found"}
                    </h1>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        {isJa
                            ? "指定された解説 Book はまだ公開されていないか、URL が誤っています。"
                            : "This book has not been published yet or the URL is invalid."}
                    </p>
                    <Link
                        to="/"
                        className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        {isJa ? "Book 一覧に戻る" : "Back to All Books"}
                    </Link>
                </div>
            </div>
        );
    }

    const totalDiagrams = book.chapters.reduce((sum, c) => sum + c.diagramCount, 0);
    const firstChapter = book.chapters[0];
    const bookIcon = BOOK_ICONS[book.slug];

    return (
        <div className="pb-20">
            {/* Cover Hero */}
            <section className="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70">
                <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
                    <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                {bookIcon ? (
                                    <img src={bookIcon} alt="" className="size-8 shrink-0 rounded-lg object-cover" />
                                ) : (
                                    <span className="text-3xl" aria-hidden="true">
                                        {book.emoji}
                                    </span>
                                )}
                                {book.targetVersion && (
                                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-bold text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800">
                                        {isJa ? `対象 ${book.targetVersion}` : `Target ${book.targetVersion}`}
                                    </span>
                                )}
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    {isJa
                                        ? `全 ${book.chapters.length} 章 / 図解 ${totalDiagrams} 枚`
                                        : `${book.chapters.length} Chapters / ${totalDiagrams} Diagrams`}
                                </span>
                                {book.repoUrl && (
                                    <a
                                        href={book.repoUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="font-medium text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400"
                                    >
                                        {isJa ? "GitHub リポジトリ ↗" : "GitHub Repository ↗"}
                                    </a>
                                )}
                            </div>

                            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                                {book.title}
                            </h1>
                            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                                {book.subtitle}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-1.5">
                                {book.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {firstChapter && (
                            <div className="shrink-0">
                                <Link
                                    to={`/books/${book.slug}/${firstChapter.slug}`}
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-indigo-600"
                                >
                                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                                    <span>{isJa ? "第0章から読み始める" : "Start Reading from Ch. 0"}</span>
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <main className="mx-auto mt-8 max-w-5xl px-4 sm:px-6">
                {/* GitDiagram-style Interactive Overview Map */}
                <section aria-labelledby="overview-map-heading">
                    <div className="mb-2 flex items-center gap-2">
                        <Network className="h-4 w-4 text-indigo-500" aria-hidden="true" />
                        <h2
                            id="overview-map-heading"
                            className="text-lg font-extrabold text-slate-900 dark:text-slate-100"
                        >
                            {isJa
                                ? "全体アーキテクチャマップ（箱をクリックで該当章へ）"
                                : "System Architecture Map (Click any block to jump to its chapter)"}
                        </h2>
                    </div>
                    <p className="mb-4 text-xs text-slate-600 dark:text-slate-400">
                        {isJa
                            ? "まずは全体がどんな部品で組み立てられているかを一目で掴み、気になる箱をクリックして詳しい仕組みへ進めます。"
                            : "See how all subsystems fit together at a glance, then click any component to dive into its chapter."}
                    </p>
                    <Suspense fallback={<DiagramFallback isJa={isJa} />}>
                        {book.slug === "livewallpaper" &&
                            (isJa ? <SystemArchitectureDiagramJa /> : <SystemArchitectureDiagramEn />)}
                        {book.slug === "ai-for-discord" && <AiForDiscordArchitectureMap />}
                        {book.slug === "curstyle" && <CurstyleArchitectureMap />}
                        {book.slug === "ceyrad" && <CeyradArchitectureMap />}
                        {book.slug === "timetree-sync" && <TimeTreeArchitectureMap />}
                        {book.slug === "xaeronav" &&
                            (isJa ? <XaeroNavArchitectureDiagramJa /> : <XaeroNavArchitectureDiagramEn />)}
                    </Suspense>
                </section>

                {/* Chapters Index */}
                <section className="mt-10" aria-labelledby="chapters-heading">
                    <h2
                        id="chapters-heading"
                        className="mb-4 text-lg font-extrabold text-slate-900 dark:text-slate-100"
                    >
                        {isJa
                            ? `チャプター一覧（全 ${book.chapters.length} 章）`
                            : `Chapters (${book.chapters.length} Total)`}
                    </h2>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {book.chapters.map((chapter) => (
                            <Link
                                key={chapter.slug}
                                to={`/books/${book.slug}/${chapter.slug}`}
                                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                            {chapter.number}
                                        </span>
                                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                            {isJa
                                                ? `図解 ${chapter.diagramCount} 枚`
                                                : `${chapter.diagramCount} Diagrams`}
                                        </span>
                                    </div>
                                    <h3 className="mt-2.5 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
                                        {chapter.title}
                                    </h3>
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                        {chapter.summary}
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                                    <div className="flex min-w-0 items-start gap-1.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                                        <FileCode2
                                            className="mt-0.5 h-3 w-3 shrink-0 text-slate-400"
                                            aria-hidden="true"
                                        />
                                        <span className="min-w-0 font-mono [overflow-wrap:anywhere]">
                                            {chapter.files.slice(0, 2).join(", ")}
                                        </span>
                                    </div>
                                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                        {isJa ? "読む" : "Read"}
                                        <ArrowRight
                                            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}
