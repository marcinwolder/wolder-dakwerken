import { type Language } from "../i18n";
import I18nProvider from "../i18n/I18nProvider";
import { WORKS } from "../data/works";
import BeforeAfter from "./BeforeAfter";

/** The single before/after slider next to the hero text. It shows the first work. */
export default function FeaturedWork(props: { lang: Language }) {
    return (
        <I18nProvider lang={props.lang}>
            <BeforeAfter work={WORKS[0]} className="w-full" />
        </I18nProvider>
    );
}
