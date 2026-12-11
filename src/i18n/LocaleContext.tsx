import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Locale = "ja" | "en";

const STORAGE_KEY = "how-it-works:locale";

function detectBrowserLocale(): Locale {
    if (typeof navigator === "undefined") {
        return "en";
    }
    const primary = navigator.languages?.[0] ?? navigator.language ?? "";
    return /^ja(?:-|$)/i.test(primary.trim()) ? "ja" : "en";
}

function readInitialLocale(): Locale {
    if (typeof window === "undefined") {
        return "en";
    }
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === "ja" || stored === "en") {
            return stored;
        }
    } catch {
        // Ignore storage restrictions (e.g., private mode).
    }
    return detectBrowserLocale();
}

interface LocaleContextValue {
    locale: Locale;
    setLocale: (next: Locale) => void;
    toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>(readInitialLocale);

    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    const setLocale = useCallback((next: Locale) => {
        setLocaleState(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Ignore storage restrictions (e.g., private mode).
        }
    }, []);

    const toggleLocale = useCallback(() => {
        setLocaleState((prev) => {
            const next: Locale = prev === "ja" ? "en" : "ja";
            try {
                localStorage.setItem(STORAGE_KEY, next);
            } catch {
                // Ignore storage restrictions (e.g., private mode).
            }
            return next;
        });
    }, []);

    return <LocaleContext.Provider value={{ locale, setLocale, toggleLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
    const ctx = useContext(LocaleContext);
    if (!ctx) {
        throw new Error("useLocale must be used within a LocaleProvider");
    }
    return ctx;
}
