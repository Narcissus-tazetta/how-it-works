import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, FileCode2, List } from "lucide-react";
import { Link } from "react-router-dom";
import type { BookMeta, ChapterMeta } from "../content/books";
import { useLocale } from "../i18n/LocaleContext";

export interface ChapterTocItem {
    id: string;
    title: string;
}

export function BookLayout({
    book,
    chapter,
    toc,
    children,
}: {
    book: BookMeta;
    chapter: ChapterMeta;
    toc: ChapterTocItem[];
    children: ReactNode;
}) {
    const { locale } = useLocale();
    const isJa = locale === "ja";
    const [activeSectionId, setActiveSectionId] = useState(toc[0]?.id ?? "");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const chapterIndex = book.chapters.findIndex((c) => c.slug === chapter.slug);
    const prevChapter = chapterIndex > 0 ? book.chapters[chapterIndex - 1] : undefined;
    const nextChapter = chapterIndex >= 0 ? book.chapters[chapterIndex + 1] : undefined;

    useEffect(() => {
        setActiveSectionId(toc[0]?.id ?? "");
        if (toc.length === 0) {
            return;
        }
        const elements = toc.map((item) => document.getElementById(item.id)).filter(Boolean) as HTMLElement[];
        if (elements.length === 0) {
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible[0]?.target.id) {
                    setActiveSectionId(visible[0].target.id);
                }
            },
            { rootMargin: "-80px 0px -65% 0px", threshold: 0 },
        );
        for (const el of elements) {
            observer.observe(el);
        }
        return () => observer.disconnect();
    }, [toc, chapter.slug]);

    const stats = isJa
        ? [
              { label: "図解", value: chapter.diagramCount },
              { label: "見出し", value: toc.length },
              { label: "担当ファイル", value: chapter.files.length },
          ]
        : [
              { label: "Diagrams", value: chapter.diagramCount },
              { label: "Sections", value: toc.length },
              { label: "Source Files", value: chapter.files.length },
          ];

    return (
        <div className="lg:flex">
            {/* Left chapter navigation (Desktop) */}
            <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-slate-200 bg-white px-3.5 py-6 lg:block dark:border-slate-800 dark:bg-slate-900/60">
                <div className="px-2.5 text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400">
                    <Link
                        to={`/books/${book.slug}`}
                        className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                        <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{book.shortName}</span>
                    </Link>
                </div>
                <div
                    className="mx-2.5 mt-2.5 mb-3.5 h-[3px] rounded-full bg-slate-200 dark:bg-slate-700"
                    role="progressbar"
                    aria-label={isJa ? "Book の進捗" : "Book progress"}
                    aria-valuemin={1}
                    aria-valuemax={book.chapters.length}
                    aria-valuenow={chapterIndex + 1}
                >
                    <div
                        className="h-full rounded-full bg-indigo-500 dark:bg-indigo-400"
                        style={{ width: `${((chapterIndex + 1) / book.chapters.length) * 100}%` }}
                    />
                </div>
                <nav aria-label={isJa ? "Book チャプター一覧" : "Book chapters"}>
                    <ul className="space-y-0.5">
                        {book.chapters.map((item) => {
                            const current = item.slug === chapter.slug;
                            return (
                                <li key={item.slug}>
                                    <Link
                                        to={`/books/${book.slug}/${item.slug}`}
                                        aria-current={current ? "page" : undefined}
                                        className={`block rounded-lg px-2.5 py-2 text-[13.5px] leading-snug transition-colors ${
                                            current
                                                ? "bg-indigo-50 font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                                        }`}
                                    >
                                        <span className="mr-2 font-mono text-[11px] opacity-70">{item.number}</span>
                                        <span>{item.shortTitle}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </aside>

            <div className="flex min-w-0 flex-1 justify-center gap-10 px-4 pt-8 pb-24 sm:px-8 lg:pt-12">
                <article className="min-w-0 max-w-[820px] flex-1">
                    <div className="text-[13px] font-semibold text-indigo-600 dark:text-indigo-400">
                        {chapter.number} · {chapter.shortTitle}
                    </div>
                    <h1 className="mt-2 text-3xl leading-snug font-extrabold tracking-tight text-slate-900 sm:text-[2.15rem] dark:text-slate-50">
                        {chapter.title}
                    </h1>

                    <dl className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
                        {stats.map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900"
                            >
                                <dt className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</dt>
                                <dd className="text-2xl font-extrabold text-slate-900 dark:text-slate-50">
                                    {stat.value}
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <section className="mt-5 rounded-2xl bg-indigo-50 px-5 py-4 dark:bg-indigo-950/50">
                        <h2 className="text-[13px] font-bold text-indigo-700 dark:text-indigo-300">
                            {isJa ? "この章でわかること" : "What You'll Learn"}
                        </h2>
                        <p className="mt-1.5 text-[15px] leading-[1.9] text-slate-800 dark:text-slate-200">
                            {chapter.summary}
                        </p>
                    </section>

                    {/* Mobile Chapter & Section Drawer */}
                    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 lg:hidden dark:border-slate-700 dark:bg-slate-800/60">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-expanded={mobileMenuOpen}
                            className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-200"
                        >
                            <span className="flex items-center gap-1.5">
                                <List className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                                <span>
                                    {isJa ? "目次・チャプター" : "Contents & Chapters"} ({chapterIndex + 1} /{" "}
                                    {book.chapters.length})
                                </span>
                            </span>
                            <ChevronDown
                                className={`h-4 w-4 transition-transform ${mobileMenuOpen ? "rotate-180" : ""}`}
                                aria-hidden="true"
                            />
                        </button>
                        {mobileMenuOpen && (
                            <nav
                                aria-label={isJa ? "モバイル目次" : "Mobile table of contents"}
                                className="space-y-3 border-t border-slate-200 px-3 py-3 dark:border-slate-700"
                            >
                                {toc.length > 0 && (
                                    <div>
                                        <div className="mb-1 px-2 text-[10.5px] font-bold tracking-wide text-slate-400 uppercase">
                                            {isJa ? "この章の見出し" : "On This Page"}
                                        </div>
                                        <ul className="space-y-1 text-xs">
                                            {toc.map((item) => {
                                                const active = activeSectionId === item.id;
                                                return (
                                                    <li key={item.id}>
                                                        <a
                                                            href={`#${item.id}`}
                                                            aria-current={active ? "location" : undefined}
                                                            onClick={() => setMobileMenuOpen(false)}
                                                            className={`block rounded-lg px-2.5 py-1.5 ${
                                                                active
                                                                    ? "bg-sky-50 font-bold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
                                                                    : "text-slate-600 dark:text-slate-300"
                                                            }`}
                                                        >
                                                            {item.title}
                                                        </a>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                )}

                                <div className="border-t border-slate-200 pt-2.5 dark:border-slate-700">
                                    <div className="mb-1 flex items-center justify-between px-2 text-[10.5px] font-bold tracking-wide text-slate-400 uppercase">
                                        <span>{isJa ? "全チャプター" : "All Chapters"}</span>
                                        <Link
                                            to={`/books/${book.slug}`}
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="text-sky-600 dark:text-sky-400"
                                        >
                                            {isJa ? "全体図へ" : "Overview"}
                                        </Link>
                                    </div>
                                    <ul className="space-y-1 text-xs">
                                        {book.chapters.map((item) => {
                                            const current = item.slug === chapter.slug;
                                            return (
                                                <li key={item.slug}>
                                                    <Link
                                                        to={`/books/${book.slug}/${item.slug}`}
                                                        aria-current={current ? "page" : undefined}
                                                        onClick={() => setMobileMenuOpen(false)}
                                                        className={`block rounded-lg px-2.5 py-1.5 ${
                                                            current
                                                                ? "bg-sky-50 font-bold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
                                                                : "text-slate-600 dark:text-slate-300"
                                                        }`}
                                                    >
                                                        <span className="mr-1.5 font-mono text-[10px] opacity-75">
                                                            {item.number}
                                                        </span>
                                                        {item.shortTitle}
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            </nav>
                        )}
                    </div>

                    {/* Referenced source files */}
                    <div className="mt-5 mb-8 flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="inline-flex items-center gap-1 font-bold text-slate-500 dark:text-slate-400">
                            <FileCode2 className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                            <span>{isJa ? "担当ファイル:" : "Source files:"}</span>
                        </span>
                        {chapter.files.map((file) => (
                            <code
                                key={file}
                                className="max-w-full rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium [overflow-wrap:anywhere] text-slate-700 dark:bg-slate-800 dark:text-indigo-300"
                            >
                                {file}
                            </code>
                        ))}
                    </div>

                    <div className="article-prose text-[16.5px] text-slate-800 dark:text-slate-200">{children}</div>

                    {/* Prev / Next Chapter */}
                    <div className="mt-12 grid grid-cols-1 gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-slate-800">
                        {prevChapter ? (
                            <Link
                                to={`/books/${book.slug}/${prevChapter.slug}`}
                                className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3.5 transition-colors hover:border-sky-300 hover:bg-sky-50/40 dark:border-slate-700 dark:hover:border-sky-700 dark:hover:bg-sky-950/30"
                            >
                                <ArrowLeft
                                    className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-500"
                                    aria-hidden="true"
                                />
                                <div className="min-w-0">
                                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        {isJa ? `前の章 (${prevChapter.number})` : `Previous (${prevChapter.number})`}
                                    </div>
                                    <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                                        {prevChapter.shortTitle}
                                    </div>
                                </div>
                            </Link>
                        ) : (
                            <Link
                                to={`/books/${book.slug}`}
                                className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3.5 transition-colors hover:border-sky-300 hover:bg-sky-50/40 dark:border-slate-700 dark:hover:border-sky-700 dark:hover:bg-sky-950/30"
                            >
                                <ArrowLeft
                                    className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-500"
                                    aria-hidden="true"
                                />
                                <div className="min-w-0">
                                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        {isJa ? "Book トップへ" : "Book Overview"}
                                    </div>
                                    <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                                        {isJa ? "全体アーキテクチャ図を見る" : "View Architecture Map"}
                                    </div>
                                </div>
                            </Link>
                        )}

                        {nextChapter ? (
                            <Link
                                to={`/books/${book.slug}/${nextChapter.slug}`}
                                className="group flex items-center justify-end gap-3 rounded-xl border border-slate-200 p-3.5 text-right transition-colors hover:border-sky-300 hover:bg-sky-50/40 dark:border-slate-700 dark:hover:border-sky-700 dark:hover:bg-sky-950/30"
                            >
                                <div className="min-w-0">
                                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        {isJa ? `次の章 (${nextChapter.number})` : `Next (${nextChapter.number})`}
                                    </div>
                                    <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                                        {nextChapter.shortTitle}
                                    </div>
                                </div>
                                <ArrowRight
                                    className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-500"
                                    aria-hidden="true"
                                />
                            </Link>
                        ) : (
                            <Link
                                to={`/books/${book.slug}`}
                                className="group flex items-center justify-end gap-3 rounded-xl border border-slate-200 p-3.5 text-right transition-colors hover:border-sky-300 hover:bg-sky-50/40 dark:border-slate-700 dark:hover:border-sky-700 dark:hover:bg-sky-950/30"
                            >
                                <div className="min-w-0">
                                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        {isJa ? "読了！" : "Completed!"}
                                    </div>
                                    <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                                        {isJa ? "Book 目次へ戻る" : "Back to Book Index"}
                                    </div>
                                </div>
                                <BookOpen
                                    className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-500"
                                    aria-hidden="true"
                                />
                            </Link>
                        )}
                    </div>
                </article>

                {/* Right in-chapter TOC (Wide desktop) */}
                {toc.length > 0 && (
                    <aside className="sticky top-24 hidden h-fit w-44 shrink-0 xl:block">
                        <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                            <List className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                            <span>{isJa ? "この章の見出し" : "On This Page"}</span>
                        </div>
                        <nav aria-label={isJa ? "章内目次" : "In-chapter table of contents"}>
                            <ul>
                                {toc.map((item) => {
                                    const active = activeSectionId === item.id;
                                    return (
                                        <li key={item.id}>
                                            <a
                                                href={`#${item.id}`}
                                                aria-current={active ? "location" : undefined}
                                                className={`block border-l-2 py-1.5 pl-3.5 text-[13px] leading-snug transition-colors ${
                                                    active
                                                        ? "border-indigo-500 font-semibold text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                                                        : "border-slate-200 text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-slate-100"
                                                }`}
                                            >
                                                {item.title}
                                            </a>
                                        </li>
                                    );
                                })}
                            </ul>
                        </nav>
                    </aside>
                )}
            </div>
        </div>
    );
}
