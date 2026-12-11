import { BookOpen, Globe, Moon, Sun } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import type { Theme } from "../hooks/useTheme";
import { useLocale } from "../i18n/LocaleContext";

interface SiteHeaderProps {
    theme: Theme;
    onToggleTheme: () => void;
}

export function SiteHeader({ theme, onToggleTheme }: SiteHeaderProps) {
    const location = useLocation();
    const { locale, toggleLocale } = useLocale();
    const isHome = location.pathname === "/";
    // 章ページは左端固定のサイドバーを持つ全幅レイアウトなので、ヘッダーも同じ幅に揃える
    const isChapter = /^\/books\/[^/]+\/[^/]+/.test(location.pathname);

    const themeLabel =
        locale === "ja"
            ? theme === "dark"
                ? "ライトモードに切り替える"
                : "ダークモードに切り替える"
            : theme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode";

    const localeLabel = locale === "ja" ? "Switch to English" : "日本語に切り替える";

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
            <div
                className={`flex h-14 items-center justify-between px-4 sm:px-6 ${isChapter ? "" : "mx-auto max-w-5xl"}`}
            >
                <div className="flex items-center gap-4">
                    <Link
                        to="/"
                        className="flex items-center gap-2 text-slate-900 transition-opacity hover:opacity-80 dark:text-slate-100"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white shadow-xs">
                            <BookOpen className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="font-bold tracking-tight">How It Works</span>
                    </Link>
                    {!isHome && (
                        <Link
                            to="/"
                            className="hidden text-sm text-slate-500 transition-colors hover:text-indigo-600 sm:inline dark:text-slate-400 dark:hover:text-indigo-400"
                        >
                            {locale === "ja" ? "Book 一覧へ" : "All Books"}
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {!isHome && (
                        <Link
                            to="/"
                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 sm:hidden dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            {locale === "ja" ? "一覧" : "Books"}
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={toggleLocale}
                        aria-label={localeLabel}
                        title={localeLabel}
                        className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                        <Globe className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                        <span>{locale === "ja" ? "JA" : "EN"}</span>
                    </button>

                    <button
                        type="button"
                        onClick={onToggleTheme}
                        aria-label={themeLabel}
                        title={themeLabel}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                        {theme === "dark" ? (
                            <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                        ) : (
                            <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
}
