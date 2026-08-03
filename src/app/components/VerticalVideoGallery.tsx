"use client";

import VerticalYouTube from "./VerticalYouTube";
import { useState } from "react";
import Image from "next/image";
import { Translation } from "../[lang]/dictionaries";

export type VideoItem = { id: string; title: string; poster?: string };

/**
 * Thumbnail rail beside a phone-shaped player.
 *
 * One rail, not two: the mobile and desktop versions were duplicate markup
 * that differed only in ring width and how they scrolled. A single row that
 * wraps above 1024px and scrolls below it does both jobs.
 */
export default function VerticalVideoGallery({
    t,
    videos = [],
}: {
    videos?: VideoItem[];
    viewAllHref?: string;
    t: Translation;
}) {
    const [active, setActive] = useState(0);
    const current = videos[active];

    if (!current) return null;

    return (
        <section className="mt-24 max-md:mt-16">
            <div className="rounded-3xl bg-secondary p-8 max-md:p-5 ring-1 ring-primary/8
                            shadow-[0_2px_4px_rgba(14,58,39,0.05),0_28px_56px_-32px_rgba(14,58,39,0.35)]">
                {/* Centred against the player so the copy no longer sits in the
                    top corner of a column twice its height. */}
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-10 max-md:gap-7 items-center">
                    <div className="flex flex-col gap-7">
                        <div className="flex flex-col gap-3">
                            <h2 className="font-heading font-bold text-primary text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-balance">
                                {t.aboutUs.ytVideoTitle}
                            </h2>
                            <p className="max-w-[62ch] text-[17px] leading-relaxed text-primary/75 text-pretty">
                                {t.aboutUs.ytVideoText}
                            </p>
                        </div>

                        {/* Wraps when there is room, scrolls into the padding when
                            there is not, so the cut edge reads as scrollable. */}
                        <div
                            role="group"
                            aria-label={t.aboutUs.ytVideoTitle}
                            className="flex flex-row gap-4 lg:flex-wrap
                                       max-lg:overflow-x-auto max-lg:-mx-5 max-lg:px-5
                                       max-lg:[scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            {videos.map((v, i) => {
                                const poster = v.poster || `https://img.youtube.com/vi/${v.id}/hqdefault.jpg`;
                                const isActive = i === active;
                                return (
                                    <button
                                        key={(v.poster || v.id) + i}
                                        type="button"
                                        onClick={() => setActive(i)}
                                        aria-pressed={isActive}
                                        title={v.title}
                                        className={`group relative shrink-0 w-[140px] aspect-[9/16] overflow-hidden rounded-2xl
                                                    transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-strong)]
                                                    hover:-translate-y-1 active:translate-y-0 active:scale-[0.98] hover:cursor-pointer
                                                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
                                                    focus-visible:ring-offset-2 focus-visible:ring-offset-secondary
                                                    ${isActive
                                                ? "ring-2 ring-primary shadow-[0_12px_28px_-14px_rgba(14,58,39,0.6)]"
                                                : "ring-1 ring-primary/15 hover:ring-primary/40"}`}
                                    >
                                        <Image src={poster} alt={v.title} fill sizes="140px" className="object-cover" />
                                        {/* Dims the ones you are not watching, instead of
                                            an even black wash over all four. */}
                                        <span
                                            aria-hidden
                                            className={`absolute inset-0 transition-opacity duration-300 ease-[var(--ease-out-strong)]
                                                        bg-[linear-gradient(to_top,rgba(14,58,39,0.85)_0%,rgba(14,58,39,0.25)_45%,transparent_75%)]
                                                        ${isActive ? "opacity-100" : "opacity-70 group-hover:opacity-90"}`}
                                        />
                                        {/* Clamp on an inner element, not on the
                                            positioned one: `line-clamp` needs
                                            `display: -webkit-box`, which absolute
                                            positioning blockifies away — the title
                                            ran to a third line and got sliced
                                            through the middle of the letters. */}
                                        <span className="absolute inset-x-0 bottom-0 p-2.5 text-left">
                                            <span className="line-clamp-2 text-secondary-light text-[12px] font-medium leading-tight">
                                                {v.title}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mx-auto w-full max-w-[400px]">
                        <div className="rounded-[40px] bg-secondary-light p-3 ring-1 ring-primary/10 shadow-[0_24px_60px_-28px_rgba(14,58,39,0.55)]">
                            <div className="overflow-hidden rounded-[32px] ring-1 ring-primary/10">
                                {/* Keyed so the player resets to its poster on change. */}
                                <VerticalYouTube key={current.id} id={current.id} title={current.title} poster={current.poster} />
                            </div>
                            <div className="flex justify-center gap-1.5 py-3" aria-hidden>
                                {videos.map((_, i) => (
                                    <span
                                        key={i}
                                        className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ease-[var(--ease-out-strong)]
                                                    ${i === active ? "w-4 bg-primary" : "w-1.5 bg-primary/25"}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
