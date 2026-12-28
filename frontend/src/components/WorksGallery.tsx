import { useState } from "react";

import { type Language, type TranslationKey, useTranslation } from "../i18n";
import I18nProvider from "../i18n/I18nProvider";
import { CATEGORIES, type Category, WORKS } from "../data/works";
import BeforeAfter from "./BeforeAfter";

type Filter = Category | "all";

const filterLabel = (filter: Filter): TranslationKey =>
    filter === "all" ? "works.all" : (`works.cat.${filter}` as TranslationKey);

function Gallery() {
    const { t } = useTranslation();
    const [filter, setFilter] = useState<Filter>("all");
    const works = WORKS.filter(
        (work) => filter === "all" || work.category === filter,
    );

    return (
        <section id="works" className="my-16 scroll-mt-8">
            <h2 className="text-3xl lg:text-5xl font-bold text-center lg:text-left">
                {t("works.galleryTitle")}
            </h2>
            <div className="flex flex-wrap justify-center lg:justify-start gap-3 my-8">
                {(["all", ...CATEGORIES] as Filter[]).map((item) => (
                    <button
                        key={item}
                        type="button"
                        onClick={() => setFilter(item)}
                        className={`btn btn-ghost border-2 border-primary rounded-3xl font-bold ${
                            filter === item
                                ? "bg-primary text-primary-content"
                                : ""
                        }`}>
                        {t(filterLabel(item))}
                    </button>
                ))}
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {works.map((work) => (
                    <article key={work.id} className="flex flex-col gap-3">
                        <BeforeAfter work={work} />
                        <h3 className="text-xl font-bold">
                            <span className="text-accent">
                                {t(filterLabel(work.category))}
                            </span>{" "}
                            - {t(work.title)}
                        </h3>
                        <p>{t(work.description)}</p>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default function WorksGallery(props: { lang: Language }) {
    return (
        <I18nProvider lang={props.lang}>
            <Gallery />
        </I18nProvider>
    );
}
