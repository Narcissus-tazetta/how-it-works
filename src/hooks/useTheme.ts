import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

const STORAGE_KEY = "how-it-works:theme";

function readInitialTheme(): Theme {
    if (typeof window === "undefined") {
        return "light";
    }
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === "light" || stored === "dark") {
            return stored;
        }
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch {
        return "light";
    }
}

export function useTheme() {
    const [theme, setTheme] = useState<Theme>(readInitialTheme);

    useLayoutEffect(() => {
        const root = document.documentElement;
        const isDark = theme === "dark";
        if (root.classList.contains("dark") === isDark) {
            return;
        }

        root.classList.add("theme-switching");
        root.classList.toggle("dark", isDark);

        // Keep transitions disabled until the new theme has been rendered.
        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => root.classList.remove("theme-switching"));
        });

        return () => {
            cancelAnimationFrame(frame);
            root.classList.remove("theme-switching");
        };
    }, [theme]);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // Ignore storage restrictions (e.g., private mode).
        }
    }, [theme]);

    const toggleTheme = useCallback(() => {
        const updateTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

        if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            updateTheme();
            return;
        }

        document.startViewTransition(() => {
            // React must commit the icon and theme before the browser captures the new view.
            flushSync(updateTheme);
        });
    }, []);

    return { theme, toggleTheme };
}
