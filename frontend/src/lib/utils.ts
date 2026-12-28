export const clamp = (value: number, min: number, max: number) =>
    Math.min(Math.max(value, min), max);

// Tapping a button normally blurs the focused input first. On iOS (e.g. after autofill) the
// keyboard then closes, the layout shifts and the tap is lost, so the first click does nothing.
export const keepInputFocus = (e: { preventDefault: () => void }) => e.preventDefault();

/** Cuts a long text at the end of a word (or inside a word that alone is too long) and adds an ellipsis. */
export const truncate = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    // One extra character shows whether the limit falls exactly at the end of a word.
    const words = text.slice(0, maxLength + 1).replace(/\s+\S*$/, "");
    return `${words.slice(0, maxLength).replace(/[\s,]+$/, "")}…`;
};
