import { BookLayout } from "../../components/BookLayout";
import { CURSTYLE_BOOKS } from "../../content/books";
import { useLocale } from "../../i18n/LocaleContext";
import { CurstyleChapterDiagram } from "./Diagrams";
import { sectionsByChapter } from "./content";

export default function CurstyleChapter({ chapterSlug }: { chapterSlug: string }) {
    const { locale } = useLocale();
    const language = locale === "ja" ? 0 : 1;
    const book = CURSTYLE_BOOKS[locale];
    const index = book.chapters.findIndex(({ slug }) => slug === chapterSlug);
    const chapter = book.chapters[index];
    const sections = sectionsByChapter[chapterSlug];
    return (
        <BookLayout
            book={book}
            chapter={chapter}
            toc={sections.map(({ id, title }) => ({ id, title: title[language] }))}
        >
            {sections.map(({ id, title, paragraphs }, sectionIndex) => (
                <section key={id}>
                    <h2 id={id}>{title[language]}</h2>
                    {paragraphs.map(([ja, en]) => (
                        <p key={en}>{locale === "ja" ? ja : en}</p>
                    ))}
                    {sectionIndex === 0 && (
                        <CurstyleChapterDiagram slug={chapterSlug} number={index} title={chapter.shortTitle} />
                    )}
                </section>
            ))}
        </BookLayout>
    );
}
