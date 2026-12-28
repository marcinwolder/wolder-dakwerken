import type { TranslationKey } from "../i18n";

/**
 * Part of the house. The id matches a part in the 3D model (`HouseScene.tsx`),
 * so the model can highlight the part that belongs to the category.
 */
export const CATEGORIES = ["roof", "gutters", "windows", "chimney"] as const;

export type Category = (typeof CATEGORIES)[number];

export type Work = {
    id: string;
    category: Category;
    /** Files in `public/works`, without the base path. */
    before: string;
    after: string;
    title: TranslationKey;
    description: TranslationKey;
};

/**
 * To add a new before/after pair:
 * 1. Put both photos in `public/works`.
 * 2. Add translations (`works.<id>.title`, `works.<id>.description`) to every locale.
 * 3. Add an entry below.
 * The 3D showcase shows the first work of each category.
 */
export const WORKS: Work[] = [
    {
        id: "roof1",
        category: "roof",
        before: "works/roof-1-before.svg",
        after: "works/roof-1-after.svg",
        title: "works.roof1.title",
        description: "works.roof1.description",
    },
    {
        id: "gutters1",
        category: "gutters",
        before: "works/gutters-before.svg",
        after: "works/gutters-after.svg",
        title: "works.gutters1.title",
        description: "works.gutters1.description",
    },
    {
        id: "windows1",
        category: "windows",
        before: "works/windows-before.svg",
        after: "works/windows-after.svg",
        title: "works.windows1.title",
        description: "works.windows1.description",
    },
    {
        id: "chimney1",
        category: "chimney",
        before: "works/chimney-before.svg",
        after: "works/chimney-after.svg",
        title: "works.chimney1.title",
        description: "works.chimney1.description",
    },
    {
        id: "roof2",
        category: "roof",
        before: "works/roof-2-before.svg",
        after: "works/roof-2-after.svg",
        title: "works.roof2.title",
        description: "works.roof2.description",
    },
];

export const firstWorkOf = (category: Category): Work =>
    WORKS.find((work) => work.category === category) ?? WORKS[0];
