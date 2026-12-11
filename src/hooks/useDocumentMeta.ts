import { useEffect } from "react";

export const SITE_ORIGIN = "https://how-it-works.prason.dev";
export const SITE_NAME = "How It Works";
export const DEFAULT_TITLE = "How It Works — Visual Architecture Guides / 仕組みがわかる技術解説";
export const DEFAULT_DESCRIPTION =
    "Visual architecture guides and annotated code walkthroughs for LiveWallpaper, XaeroNav, and more. 自作アプリの裏側を設計図とコード注釈で解説する技術 Book サイト。";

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
    useEffect(() => {
        const nextTitle = title ?? DEFAULT_TITLE;
        const nextDescription = description ?? DEFAULT_DESCRIPTION;
        const normalizedPath = path ? (path.startsWith("/") ? path : `/${path}`) : "/";
        const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;

        document.title = nextTitle;
        setMetaContent('meta[name="description"]', nextDescription);
        setMetaContent('meta[property="og:title"]', nextTitle);
        setMetaContent('meta[property="og:description"]', nextDescription);
        setMetaContent('meta[property="og:url"]', canonicalUrl);
        setMetaContent('meta[name="twitter:title"]', nextTitle);
        setMetaContent('meta[name="twitter:description"]', nextDescription);

        const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (canonicalLink) {
            canonicalLink.href = canonicalUrl;
        }
    }, [title, description, path]);
}
