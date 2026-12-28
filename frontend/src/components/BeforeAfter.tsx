import { type PointerEvent, type MouseEvent, useRef, useState } from "react";
import { FaLeftRight } from "react-icons/fa6";

import { useTranslation } from "../i18n";
import type { Work } from "../data/works";
import { clamp } from "../lib/utils";
import { withBase } from "../utils/withBase";

const badge =
    "badge badge-lg font-bold border-2 border-primary shadow-md absolute top-3";
// The small scale hides a hairline at the edges that Safari leaves when it rounds pixels.
const photo = "absolute inset-0 size-full object-cover scale-101";

/**
 * Before/after slider. The photo on the left is "before", the one on the right is "after".
 * It does not use the daisyUI `diff`, because that one cannot be dragged on iOS.
 */
export default function BeforeAfter(props: { work: Work; className?: string }) {
    const { t } = useTranslation();
    const { work } = props;
    const [position, setPosition] = useState(50);
    const drag = useRef<{ x: number; y: number; active: boolean } | null>(null);

    const moveTo = (event: MouseEvent<HTMLElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPosition(clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100));
    };
    const onPointerDown = (event: PointerEvent<HTMLElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY, active: false };
    };
    const onPointerMove = (event: PointerEvent<HTMLElement>) => {
        const start = drag.current;
        if (!start) return;
        // A vertical swipe scrolls the page, so only a sideways move starts the drag.
        start.active ||=
            Math.abs(event.clientX - start.x) > Math.abs(event.clientY - start.y);
        if (start.active) moveTo(event);
    };
    const endDrag = () => {
        drag.current = null;
    };

    // The border is on the figure and the 16:9 ratio on the box inside it. With both on one
    // element the inside is not exactly 16:9, and Safari leaves white bars next to SVG photos.
    return (
        <figure
            className={`rounded-box border-2 border-primary shadow-lg overflow-hidden has-focus-visible:outline-2 outline-offset-2 ${props.className ?? ""}`}>
            <div
                className="relative aspect-video select-none touch-pan-y cursor-ew-resize"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onClick={moveTo}>
                <img
                    alt={`${t(work.title)} - ${t("works.after")}`}
                    src={withBase(work.after)}
                    draggable={false}
                    className={photo}
                />
                <span className={`${badge} right-3 bg-accent text-accent-content`}>
                    {t("works.after")}
                </span>
                <div
                    className="absolute inset-0"
                    style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
                    <img
                        alt={`${t(work.title)} - ${t("works.before")}`}
                        src={withBase(work.before)}
                        draggable={false}
                        className={photo}
                    />
                    <span className={`${badge} left-3 bg-white`}>{t("works.before")}</span>
                </div>
                <div
                    className="absolute inset-y-0 w-1 -translate-x-1/2 bg-white pointer-events-none"
                    style={{ left: `${position}%` }}>
                    <span className="absolute top-1/2 left-1/2 -translate-1/2 size-10 rounded-full border-2 border-primary bg-white shadow-md flex items-center justify-center">
                        <FaLeftRight />
                    </span>
                </div>
                {/* Keyboard and screen reader control. Pointers use the whole photo instead. */}
                <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(position)}
                    onChange={(event) => setPosition(Number(event.target.value))}
                    aria-label={`${t(work.title)}: ${t("works.before")} / ${t("works.after")}`}
                    className="absolute inset-0 size-full opacity-0 pointer-events-none"
                />
            </div>
        </figure>
    );
}
