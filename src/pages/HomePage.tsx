import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ceyradCover from "../assets/covers/ceyrad.png";
import livewallpaperCover from "../assets/covers/livewallpaper.jpg";
import xaeronavCover from "../assets/covers/xaeronav.jpg";
import curstyleIcon from "../assets/icons/curstyle.svg";
import { getBooks } from "../content/books";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLocale } from "../i18n/LocaleContext";

const COVERS: Record<string, string> = {
    ceyrad: ceyradCover,
    curstyle: curstyleIcon,
    livewallpaper: livewallpaperCover,
    xaeronav: xaeronavCover,
};

export function HomePage() {
    const { locale } = useLocale();
    const isJa = locale === "ja";
    const books = getBooks(locale);

    useDocumentMeta({ path: "/" });

    return (
        <div className="pb-20">
            <header className="mx-auto max-w-5xl px-4 pt-14 pb-10 sm:px-6 sm:pt-20">
                <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {isJa ? "設計図で紐解く技術 Book" : "Visual Architecture Books"}
                </p>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                    {isJa
                        ? "自作アプリの裏側を、設計図から丸ごと理解する。"
                        : "Understand how real apps work under the hood, starting from the blueprint."}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                    {isJa
                        ? "システム全体マップと構造図、短い重要コードの噛み砕き注釈で、素人でも仕組みの繋がりが描けるレベルまで解説します。"
                        : "Interactive system maps, architectural diagrams, and annotated code excerpts that connect every moving piece end to end."}
                </p>
            </header>

            <main className="mx-auto max-w-5xl px-4 sm:px-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {books.map((book) => {
                        const diagrams = book.chapters.reduce((sum, c) => sum + c.diagramCount, 0);
                        const cover = COVERS[book.slug];
                        const published = book.status === "published";

                        const body = (
                            <>
                                <div
                                    className={`size-24 shrink-0 overflow-hidden rounded-xl ${
                                        cover ? "" : "bg-slate-100 dark:bg-slate-800"
                                    }`}
                                >
                                    {cover ? (
                                        <img
                                            src={cover}
                                            alt=""
                                            loading="lazy"
                                            className={`h-full w-full object-cover ${published ? "" : "grayscale"}`}
                                        />
                                    ) : (
                                        <div
                                            className="flex h-full items-center justify-center text-4xl"
                                            aria-hidden="true"
                                        >
                                            {book.emoji}
                                        </div>
                                    )}
                                </div>
                                <div className="flex min-w-0 flex-1 flex-col">
                                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                        {published ? (
                                            <>
                                                {book.targetVersion && (
                                                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                                        {book.targetVersion}
                                                    </span>
                                                )}
                                                <span>
                                                    {isJa
                                                        ? `全 ${book.chapters.length} 章 / 図解 ${diagrams} 枚`
                                                        : `${book.chapters.length} Chapters / ${diagrams} Diagrams`}
                                                </span>
                                            </>
                                        ) : (
                                            <span className="rounded-full bg-slate-200 px-2 py-0.5 font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                                {isJa ? "執筆予定" : "Planned"}
                                            </span>
                                        )}
                                    </div>
                                    <h2 className="mt-1.5 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
                                        {book.title}
                                    </h2>
                                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                        {book.subtitle}
                                    </p>
                                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                                        <div className="flex flex-wrap gap-1.5">
                                            {book.tags.slice(0, 3).map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                        {published && (
                                            <ArrowRight
                                                className="h-4 w-4 shrink-0 text-indigo-600 transition-transform group-hover:translate-x-0.5 dark:text-indigo-400"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </div>
                                </div>
                            </>
                        );

                        return published ? (
                            <Link
                                key={book.slug}
                                to={`/books/${book.slug}`}
                                className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                            >
                                {body}
                            </Link>
                        ) : (
                            <div
                                key={book.slug}
                                className="flex gap-4 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-4 opacity-80 dark:border-slate-700 dark:bg-slate-900/40"
                            >
                                {body}
                            </div>
                        );
                    })}
                </div>
            </main>
        </div>
    );
}
