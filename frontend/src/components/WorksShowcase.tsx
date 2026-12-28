import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { FaAnglesDown } from "react-icons/fa6";

import { type Language, type TranslationKey, useTranslation } from "../i18n";
import I18nProvider from "../i18n/I18nProvider";
import { CATEGORIES, type Category, firstWorkOf } from "../data/works";
import BeforeAfter from "./BeforeAfter";

// The 3D code (three.js) is a separate chunk. It loads only when this section scrolls into view.
// If the download fails, only the house is missing. Without the catch the whole section would disappear.
const HouseScene = lazy(() =>
    import("./HouseScene").catch(() => ({ default: () => null })),
);

/** Height of the scroll track for one category, in screen heights. */
const STEP_HEIGHT = 0.5;
/** The first category gets half a step, because it is already visible while the section scrolls in. */
const TRACK_STEPS = CATEGORIES.length - 0.5;
/** Leaves more room for the house on phones with a low screen. */
const HIDE_ON_SHORT_PHONE = "max-lg:[@media(max-height:42rem)]:hidden";

const categoryLabel = (category: Category) =>
    `works.cat.${category}` as TranslationKey;

/** Index of the active category, taken from how far the track has been scrolled. */
function useScrollStep(track: React.RefObject<HTMLElement | null>) {
    const [index, setIndex] = useState(0);
    useEffect(() => {
        const update = () => {
            const element = track.current;
            if (!element) return;
            const rect = element.getBoundingClientRect();
            const scrollable = rect.height - window.innerHeight;
            const progress = scrollable > 0 ? -rect.top / scrollable : 0;
            const clamped = Math.min(Math.max(progress, 0), 0.9999);
            setIndex(Math.floor(clamped * TRACK_STEPS + 0.5));
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, [track]);
    return index;
}

function Showcase() {
    const { t } = useTranslation();
    // The 3D scene needs the browser, so it is left out of the server HTML.
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const track = useRef<HTMLElement>(null);
    const index = useScrollStep(track);
    const active = CATEGORIES[index];
    const work = firstWorkOf(active);

    // Scrolls the page to a category: the first one is at the start of the track, the others in the middle of their part.
    const goTo = (target: number) => {
        const element = track.current;
        if (!element) return;
        const top = element.getBoundingClientRect().top + window.scrollY;
        const scrollable = element.offsetHeight - window.innerHeight;
        const position = top + (target / TRACK_STEPS) * scrollable;
        // A smooth scroll would switch through every category on the way.
        window.scrollTo({ top: position, behavior: "instant" });
    };

    return (
        <section
            id="showcase"
            ref={track}
            style={{ height: `${(TRACK_STEPS * STEP_HEIGHT + 1) * 100}vh` }}
            className="relative">
            <div className="sticky top-0 h-svh lg:h-screen flex flex-col lg:justify-center gap-3 lg:gap-6 py-4 lg:py-8">
                <h2 className="text-2xl lg:text-5xl font-bold text-center lg:text-left">{t("works.showcaseTitle")}</h2>
                <div className="flex flex-col flex-1 min-h-0 gap-3 lg:grid lg:flex-none lg:grid-cols-2 lg:gap-12 lg:items-center">
                    <div className="relative flex-1 min-h-0 lg:h-[60vh] rounded-box border-2 border-primary shadow-lg overflow-hidden bg-base-200">
                        {/* The scene covers the spinner once its first frame is drawn. */}
                        <span className="loading loading-spinner loading-xl absolute inset-0 m-auto" />
                        {mounted && (
                            <Suspense fallback={null}>
                                <HouseScene active={active} />
                            </Suspense>
                        )}
                    </div>
                    <div className="flex flex-col gap-3 lg:gap-5">
                        <span className={`flex gap-3 items-center justify-center lg:justify-start font-bold text-xs lg:text-sm ${HIDE_ON_SHORT_PHONE}`}>
                            {t("works.showcaseHint")}
                            <FaAnglesDown className="animate-bounce" />
                        </span>
                        <div className="flex flex-wrap justify-center gap-2 lg:flex-nowrap lg:justify-start lg:gap-3">
                            {CATEGORIES.map((category, i) => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => goTo(i)}
                                    className={`btn btn-sm lg:btn-md btn-ghost border-2 border-primary rounded-3xl font-bold ${
                                        i === index
                                            ? "bg-accent border-accent text-accent-content"
                                            : ""
                                    }`}>
                                    {t(categoryLabel(category))}
                                </button>
                            ))}
                        </div>
                        <BeforeAfter key={work.id} work={work} />
                        {/* All texts share one grid cell, so its height fits the longest one and
                            the house keeps its size when the category changes. The padding on
                            mobile leaves room for the floating "back to top" button. */}
                        <div className="grid max-lg:pr-14">
                            {CATEGORIES.map(firstWorkOf).map((item) => (
                                <div
                                    key={item.id}
                                    className={`[grid-area:1/1] ${item.id === work.id ? "" : "invisible"}`}>
                                    <h3 className="text-lg lg:text-2xl font-bold">{t(item.title)}</h3>
                                    <p className={`text-sm lg:text-base lg:mt-1 ${HIDE_ON_SHORT_PHONE}`}>
                                        {t(item.description)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

/** Scroll-driven showcase: a grey 3D house with the matching before/after slider (below it on mobile, on the right on desktop). */
export default function WorksShowcase(props: { lang: Language }) {
    return (
        <I18nProvider lang={props.lang}>
            <Showcase />
        </I18nProvider>
    );
}
