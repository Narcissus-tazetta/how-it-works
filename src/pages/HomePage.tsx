import { ArrowRight, BookOpen, Layers, Network } from "lucide-react";
import { Link } from "react-router-dom";
import { BOOKS } from "../content/books";

export function HomePage() {
    return (
        <div className="pb-20">
            <section className="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70">
                <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800">
                        <Network className="h-3.5 w-3.5" />
                        <span>設計図で紐解く技術 Book</span>
                    </div>
                    <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                        自作アプリの裏側を、設計図から丸ごと理解する。
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                        「どうしてそんな動きができるのか」「中はどう組まれているのか」を、システム全体マップ（クリックで各章へ移動）と複数の構造図・短い重要コードの噛み砕き注釈で、素人でも仕組みの繋がりが描けるレベルまで解説します。
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                            <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                            Zenn Book 形式（章ごとの構造図解）
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                            <Layers className="h-3.5 w-3.5 text-emerald-500" />
                            実コードと実測データに裏付けられた深掘り
                        </span>
                    </div>
                </div>
            </section>

            <main className="mx-auto mt-9 max-w-5xl px-4 sm:px-6">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">公開中の技術 Book</h2>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                        公開中 {BOOKS.filter((b) => b.status === "published").length} 冊
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {BOOKS.map((book) => {
                        const totalDiagrams = book.chapters.reduce((sum, c) => sum + c.diagramCount, 0);

                        if (book.status !== "published") {
                            return (
                                <div
                                    key={book.slug}
                                    className="flex flex-col justify-between rounded-2xl border border-dashed border-slate-300 bg-white/60 p-6 opacity-80 dark:border-slate-700 dark:bg-slate-900/40"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-3xl" aria-hidden="true">
                                                {book.emoji}
                                            </span>
                                            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                                執筆予定 (Coming Soon)
                                            </span>
                                        </div>
                                        <h3 className="mt-3 text-lg font-bold leading-snug text-slate-800 dark:text-slate-200">
                                            {book.title}
                                        </h3>
                                        <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                            {book.subtitle}
                                        </p>
                                    </div>
                                    <div className="mt-5 flex flex-wrap gap-1.5">
                                        {book.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        return (
                            <Link
                                key={book.slug}
                                to={`/books/${book.slug}`}
                                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-3xl" aria-hidden="true">
                                            {book.emoji}
                                        </span>
                                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                            {book.targetVersion && (
                                                <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                                    {book.targetVersion}
                                                </span>
                                            )}
                                            <span className="font-medium">
                                                全 {book.chapters.length} 章 / 図解 {totalDiagrams} 枚
                                            </span>
                                        </div>
                                    </div>
                                    <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
                                        {book.title}
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                        {book.subtitle}
                                    </p>
                                </div>

                                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                                    <div className="flex flex-wrap gap-1.5">
                                        {book.tags.slice(0, 4).map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                        Book を開く
                                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </main>
        </div>
    );
}
