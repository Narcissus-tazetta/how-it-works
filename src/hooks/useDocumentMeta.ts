import { useEffect } from "react";
import { useLocale } from "../i18n/LocaleContext";

export const SITE_ORIGIN = "https://how-it-works.prason.dev";
export const SITE_NAME = "How It Works";
export const DEFAULT_TITLE_JA = "How It Works — 仕組みがわかる技術解説 Book";
export const DEFAULT_TITLE_EN = "How It Works — Visual Architecture Guides";
export const DEFAULT_DESCRIPTION_JA =
    "自作アプリの裏側を設計図とコード注釈で解説する技術 Book サイト。LiveWallpaper や XaeroNav の仕組みを図解で丸ごと理解できます。";
export const DEFAULT_DESCRIPTION_EN =
    "Visual architecture guides and annotated code walkthroughs for LiveWallpaper, XaeroNav, and more.";

interface DocumentMetaOptions {
    title?: string;
    description?: string;
    path?: string;
}

function setMetaContent(selector: string, content: string) {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) {
        el.content = content;
    }
}

export function useDocumentMeta({ title, description, path }: DocumentMetaOptions) {
    const { locale } = useLocale();

    useEffect(() => {
        const nextTitle = title ?? (locale === "ja" ? DEFAULT_TITLE_JA : DEFAULT_TITLE_EN);
        const nextDescription = description ?? (locale === "ja" ? DEFAULT_DESCRIPTION_JA : DEFAULT_DESCRIPTION_EN);
        const normalizedPath = path ? (path.startsWith("/") ? path : `/${path}`) : "/";
        const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;

        document.title = nextTitle;
        setMetaContent('meta[name="description"]', nextDescription);
        setMetaContent('meta[property="og:locale"]', locale === "ja" ? "ja_JP" : "en_US");
        setMetaContent('meta[property="og:title"]', nextTitle);
        setMetaContent('meta[property="og:description"]', nextDescription);
        setMetaContent('meta[property="og:url"]', canonicalUrl);
        setMetaContent('meta[name="twitter:title"]', nextTitle);
        setMetaContent('meta[name="twitter:description"]', nextDescription);

        const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (canonicalLink) {
            canonicalLink.href = canonicalUrl;
        }
    }, [title, description, path, locale]);
}
