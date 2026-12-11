import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { BOOKS } from "./src/content/books.ts";

const SITE_ORIGIN = "https://how-it-works.prason.dev";

function sitemapPlugin(): Plugin {
    return {
        name: "generate-sitemap",
        generateBundle() {
            const publishedBooks = BOOKS.filter((book) => book.status === "published");
            const latestPublishedAt = publishedBooks
                .map((book) => book.publishedAt)
                .sort()
                .at(-1);

            const entries: Array<{ loc: string; lastmod?: string }> = [
                { loc: `${SITE_ORIGIN}/`, lastmod: latestPublishedAt },
            ];

            for (const book of publishedBooks) {
                entries.push({
                    loc: `${SITE_ORIGIN}/books/${book.slug}`,
                    lastmod: book.publishedAt,
                });
                for (const chapter of book.chapters) {
                    entries.push({
                        loc: `${SITE_ORIGIN}/books/${book.slug}/${chapter.slug}`,
                        lastmod: book.publishedAt,
                    });
                }
            }

            const xml = [
                '<?xml version="1.0" encoding="UTF-8"?>',
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
                ...entries.map(({ loc, lastmod }) =>
                    lastmod
                        ? `  <url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>`
                        : `  <url><loc>${loc}</loc></url>`,
                ),
                "</urlset>",
                "",
            ].join("\n");

            this.emitFile({
                type: "asset",
                fileName: "sitemap.xml",
                source: xml,
            });
        },
    };
}

export default defineConfig({
    base: process.env.VITE_BASE_PATH ?? "/",
    plugins: [react(), tailwindcss(), sitemapPlugin()],
});
