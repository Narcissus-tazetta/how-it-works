import { BookOpen, Moon, Sun } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import type { Theme } from "../hooks/useTheme";

interface SiteHeaderProps {
    theme: Theme;
    onToggleTheme: () => void;
}

export function SiteHeader({ theme, onToggleTheme }: SiteHeaderProps) {
    const location = useLocation();
    const isHome = location.pathname === "/";
    // 章ページは左端固定のサイドバーを持つ全幅レイアウトなので、ヘッダーも同じ幅に揃える
    const isChapter = /^\/books\/[^/]+\/[^/]+/.test(location.pathname);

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
                            <BookOpen className="h-4 w-4" />
                        </span>
                        <span className="font-bold tracking-tight">How It Works</span>
                    </Link>
                    {!isHome && (
                        <Link
                            to="/"
                            className="hidden text-sm text-slate-500 transition-colors hover:text-indigo-600 sm:inline dark:text-slate-400 dark:hover:text-indigo-400"
                        >
                            Book 一覧へ
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {!isHome && (
                        <Link
                            to="/"
                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 sm:hidden dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            一覧
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        aria-label={theme === "dark" ? "ライトモードに切り替える" : "ダークモードに切り替える"}
                        className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                        {theme === "dark" ? (
                            <>
                                <Sun className="h-3.5 w-3.5 text-amber-400" />
                                <span className="hidden sm:inline">ライト</span>
                            </>
                        ) : (
                            <>
                                <Moon className="h-3.5 w-3.5 text-slate-600" />
                                <span className="hidden sm:inline">ダーク</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
}
