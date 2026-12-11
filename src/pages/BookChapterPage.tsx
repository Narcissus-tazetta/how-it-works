import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { LIVEWALLPAPER_CHAPTERS } from "../books/livewallpaper";
import { XAERONAV_CHAPTERS } from "../books/xaeronav";
import { findBook } from "../content/books";

export function BookChapterPage() {
    const { bookSlug, chapterSlug } = useParams<{ bookSlug: string; chapterSlug: string }>();

    if (bookSlug === "livewallpaper" && chapterSlug) {
        const entry = LIVEWALLPAPER_CHAPTERS[chapterSlug];
        if (entry) {
            const ChapterComponent = entry.Component;
            return <ChapterComponent />;
        }
    }

    if (bookSlug === "xaeronav" && chapterSlug) {
        const entry = XAERONAV_CHAPTERS[chapterSlug];
        if (entry) {
            const ChapterComponent = entry.Component;
            return <ChapterComponent />;
        }
    }

    const book = bookSlug ? findBook(bookSlug) : undefined;

    return (
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
                <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    チャプターが見つかりませんでした
                </h1>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    指定された章はまだ公開されていないか、URL が誤っています。
                </p>
                <Link
                    to={book ? `/books/${book.slug}` : "/"}
                    className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    {book ? "Book 目次に戻る" : "Book 一覧に戻る"}
                </Link>
            </div>
        </div>
    );
}
