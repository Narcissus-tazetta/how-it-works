import { lazy, Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { findBook, findChapter } from "../content/books";
import { SITE_NAME, useDocumentMeta } from "../hooks/useDocumentMeta";
import { useLocale } from "../i18n/LocaleContext";

const LiveWallpaperChapterJa = lazy(() =>
    import("../books/livewallpaper").then((m) => ({
        default: function LiveWallpaperChapterViewJa({ chapterSlug }: { chapterSlug: string }) {
            const entry = m.LIVEWALLPAPER_CHAPTERS[chapterSlug];
            if (!entry) {
                return null;
            }
            const ChapterComponent = entry.Component;
            return <ChapterComponent />;
        },
    })),
);

const LiveWallpaperChapterEn = lazy(() =>
    import("../books/livewallpaper/en").then((m) => ({
        default: function LiveWallpaperChapterViewEn({ chapterSlug }: { chapterSlug: string }) {
            const entry = m.LIVEWALLPAPER_CHAPTERS[chapterSlug];
            if (!entry) {
                return null;
            }
            const ChapterComponent = entry.Component;
            return <ChapterComponent />;
        },
    })),
);

const XaeroNavChapterJa = lazy(() =>
    import("../books/xaeronav").then((m) => ({
        default: function XaeroNavChapterViewJa({ chapterSlug }: { chapterSlug: string }) {
            const entry = m.XAERONAV_CHAPTERS[chapterSlug];
            if (!entry) {
                return null;
            }
            const ChapterComponent = entry.Component;
            return <ChapterComponent />;
        },
    })),
);

const XaeroNavChapterEn = lazy(() =>
    import("../books/xaeronav/en").then((m) => ({
        default: function XaeroNavChapterViewEn({ chapterSlug }: { chapterSlug: string }) {
            const entry = m.XAERONAV_CHAPTERS[chapterSlug];
            if (!entry) {
                return null;
            }
            const ChapterComponent = entry.Component;
            return <ChapterComponent />;
        },
    })),
);

const TimeTreeChapter = lazy(() => import("../books/timetree-sync/Chapter"));
const CeyradChapter = lazy(() => import("../books/ceyrad/Chapter"));

const CurstyleChapter = lazy(() => import("../books/curstyle/Chapter"));
const AiForDiscordChapter = lazy(() => import("../books/ai-for-discord/Chapter"));

function ChapterFallback({ isJa }: { isJa: boolean }) {
    return (
        <div
            aria-busy="true"
            className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-slate-500 dark:text-slate-400"
        >
            {isJa ? "チャプターを読み込み中…" : "Loading chapter…"}
        </div>
    );
}

export function BookChapterPage() {
    const { bookSlug, chapterSlug } = useParams<{ bookSlug: string; chapterSlug: string }>();
    const { locale } = useLocale();
    const isJa = locale === "ja";
    const book = bookSlug ? findBook(bookSlug, locale) : undefined;
    const chapter = bookSlug && chapterSlug ? findChapter(bookSlug, chapterSlug, locale) : undefined;
    const isValid = Boolean(
        book &&
        book.status === "published" &&
        chapter &&
        (bookSlug === "livewallpaper" ||
            bookSlug === "xaeronav" ||
            bookSlug === "timetree-sync" ||
            bookSlug === "ceyrad" ||
            bookSlug === "curstyle" ||
            bookSlug === "ai-for-discord"),
    );

    useDocumentMeta(
        isValid && book && chapter
            ? {
                  title: `${chapter.number} ${chapter.shortTitle} — ${book.shortName} | ${SITE_NAME}`,
                  description: chapter.summary,
                  path: `/books/${book.slug}/${chapter.slug}`,
              }
            : {
                  title: isJa ? `チャプターが見つかりませんでした | ${SITE_NAME}` : `Chapter Not Found | ${SITE_NAME}`,
                  path: bookSlug && chapterSlug ? `/books/${bookSlug}/${chapterSlug}` : "/",
              },
    );

    if (isValid && chapterSlug) {
        return (
            <Suspense fallback={<ChapterFallback isJa={isJa} />}>
                {bookSlug === "livewallpaper" &&
                    (isJa ? (
                        <LiveWallpaperChapterJa chapterSlug={chapterSlug} />
                    ) : (
                        <LiveWallpaperChapterEn chapterSlug={chapterSlug} />
                    ))}
                {bookSlug === "ai-for-discord" && <AiForDiscordChapter chapterSlug={chapterSlug} />}
                {bookSlug === "curstyle" && <CurstyleChapter chapterSlug={chapterSlug} />}
                {bookSlug === "ceyrad" && <CeyradChapter chapterSlug={chapterSlug} />}
                {bookSlug === "timetree-sync" && <TimeTreeChapter chapterSlug={chapterSlug} />}
                {bookSlug === "xaeronav" &&
                    (isJa ? (
                        <XaeroNavChapterJa chapterSlug={chapterSlug} />
                    ) : (
                        <XaeroNavChapterEn chapterSlug={chapterSlug} />
                    ))}
            </Suspense>
        );
    }

    return (
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
                <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {isJa ? "チャプターが見つかりませんでした" : "Chapter Not Found"}
                </h1>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    {isJa
                        ? "指定された章はまだ公開されていないか、URL が誤っています。"
                        : "This chapter has not been published yet or the URL is invalid."}
                </p>
                <Link
                    to={book ? `/books/${book.slug}` : "/"}
                    className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600"
                >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    {book
                        ? isJa
                            ? "Book 目次に戻る"
                            : "Back to Book Index"
                        : isJa
                          ? "Book 一覧に戻る"
                          : "Back to All Books"}
                </Link>
            </div>
        </div>
    );
}
