import { lazy, Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { findBook, findChapter } from "../content/books";
import { SITE_NAME, useDocumentMeta } from "../hooks/useDocumentMeta";

const LiveWallpaperChapter = lazy(() =>
    import("../books/livewallpaper").then((m) => ({
        default: function LiveWallpaperChapterView({ chapterSlug }: { chapterSlug: string }) {
            const entry = m.LIVEWALLPAPER_CHAPTERS[chapterSlug];
            if (!entry) {
                return null;
            }
            const ChapterComponent = entry.Component;
            return <ChapterComponent />;
        },
    })),
);

const XaeroNavChapter = lazy(() =>
    import("../books/xaeronav").then((m) => ({
        default: function XaeroNavChapterView({ chapterSlug }: { chapterSlug: string }) {
            const entry = m.XAERONAV_CHAPTERS[chapterSlug];
            if (!entry) {
                return null;
            }
            const ChapterComponent = entry.Component;
            return <ChapterComponent />;
        },
    })),
);

function ChapterFallback() {
    return (
        <div
            aria-busy="true"
            className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-slate-500 dark:text-slate-400"
        >
            チャプターを読み込み中…
        </div>
    );
}

export function BookChapterPage() {
    const { bookSlug, chapterSlug } = useParams<{ bookSlug: string; chapterSlug: string }>();
    const book = bookSlug ? findBook(bookSlug) : undefined;
    const chapter = bookSlug && chapterSlug ? findChapter(bookSlug, chapterSlug) : undefined;
    const isValid = Boolean(
        book && book.status === "published" && chapter && (bookSlug === "livewallpaper" || bookSlug === "xaeronav"),
    );

    useDocumentMeta(
        isValid && book && chapter
            ? {
                  title: `${chapter.number} ${chapter.shortTitle} — ${book.shortName} | ${SITE_NAME}`,
                  description: chapter.summary,
                  path: `/books/${book.slug}/${chapter.slug}`,
              }
            : {
                  title: `チャプターが見つかりませんでした | ${SITE_NAME}`,
                  path: bookSlug && chapterSlug ? `/books/${bookSlug}/${chapterSlug}` : "/",
              },
    );

    if (isValid && chapterSlug) {
        return (
            <Suspense fallback={<ChapterFallback />}>
                {bookSlug === "livewallpaper" && <LiveWallpaperChapter chapterSlug={chapterSlug} />}
                {bookSlug === "xaeronav" && <XaeroNavChapter chapterSlug={chapterSlug} />}
            </Suspense>
        );
    }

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
