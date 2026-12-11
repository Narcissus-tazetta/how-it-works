import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { SiteHeader } from "./components/SiteHeader";
import { useTheme } from "./hooks/useTheme";
import { LocaleProvider } from "./i18n/LocaleContext";
import { BookChapterPage } from "./pages/BookChapterPage";
import { BookOverviewPage } from "./pages/BookOverviewPage";
import { HomePage } from "./pages/HomePage";

function ScrollToTop() {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (hash) {
            return;
        }
        window.scrollTo(0, 0);
    }, [pathname, hash]);

    return null;
}

export function App() {
    const { theme, toggleTheme } = useTheme();

    return (
        <LocaleProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
                <ScrollToTop />
                <div className="min-h-screen bg-[#edf2f7] text-slate-800 transition-colors dark:bg-[#0b1120] dark:text-slate-200">
                    <SiteHeader theme={theme} onToggleTheme={toggleTheme} />
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/books/:bookSlug" element={<BookOverviewPage />} />
                        <Route path="/books/:bookSlug/:chapterSlug" element={<BookChapterPage />} />
                        <Route
                            path="/projects/livewallpaper"
                            element={<Navigate to="/books/livewallpaper" replace />}
                        />
                        <Route path="*" element={<BookOverviewPage />} />
                    </Routes>
                </div>
            </BrowserRouter>
        </LocaleProvider>
    );
}
