import { useEffect, useState } from "react";
import { FaArrowUp } from "react-icons/fa6";

import { type Language, useTranslation } from "../i18n";
import I18nProvider from "../i18n/I18nProvider";

/** How long the label stays open after the button shows up for the first time. */
const LABEL_MS = 3000;

function Button() {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(false);
    const [seen, setSeen] = useState(false);
    const [open, setOpen] = useState(true);

    useEffect(() => {
        const update = () => {
            const scrolled = window.scrollY > window.innerHeight / 2;
            setVisible(scrolled);
            if (scrolled) setSeen(true);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, []);

    useEffect(() => {
        if (!seen) return;
        const timer = setTimeout(() => setOpen(false), LABEL_MS);
        return () => clearTimeout(timer);
    }, [seen]);

    // The wrapper clips the button while it waits past the right edge of the screen.
    return (
        <div className="fixed bottom-0 right-0 z-10 p-4 lg:p-8 overflow-hidden pointer-events-none">
            <a
                href="#"
                className={`group flex items-center h-10 lg:h-12 rounded-full bg-white border-2 border-primary shadow-lg font-bold text-sm lg:text-base transition-[translate,visibility] motion-reduce:transition-none ${
                    visible
                        ? "pointer-events-auto duration-600 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                        : "invisible translate-x-[calc(100%+2rem)] duration-300 ease-in"
                }`}>
                <span
                    className={`overflow-hidden whitespace-nowrap transition-[max-width] duration-500 motion-reduce:transition-none group-hover:max-w-52 group-focus-visible:max-w-52 ${
                        open ? "max-w-52" : "max-w-0"
                    }`}>
                    <span className="pl-4">{t("landing.backToTop")}</span>
                </span>
                <span className="flex items-center justify-center w-9 lg:w-11">
                    <FaArrowUp />
                </span>
            </a>
        </div>
    );
}

/** Floating link to the top of the page. It slides in after half a screen of scrolling. */
export default function BackToTop(props: { lang: Language }) {
    return (
        <I18nProvider lang={props.lang}>
            <Button />
        </I18nProvider>
    );
}
