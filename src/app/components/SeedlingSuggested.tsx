import Image from 'next/image';
import Link from 'next/link';
import React from 'react'
import { FiArrowRight } from 'react-icons/fi';
import type { SuggestedSeedling } from '@/lib/seedlings';
import { Translation } from '../[lang]/dictionaries';

/**
 * Sibling-seedling rail. Presentational and rendered from the server page, so
 * these links are in the initial HTML — this is the only path a crawler has
 * from one seedling detail page to another. `href` is absolute and
 * locale-prefixed; it used to be a bare slug that only resolved by accident of
 * the current directory.
 *
 * Deliberately the same card as the catalog grid: arriving here from
 * /seedlings, these should read as three more of the cards you just left.
 */
const SeedlingSuggested = ({ suggested, lang, t }: { suggested: SuggestedSeedling[], lang: string, t: Translation }) => {

    if (!suggested.length) return null;

    return (
        <div className="grid grid-cols-3 max-lsw:grid-cols-2 max-ssw:grid-cols-1 gap-x-6 gap-y-8">
            {suggested.map((i) =>
                <Link
                    key={i.id}
                    href={`/${lang}/seedlings/${i.url}`}
                    className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white
                               ring-1 ring-primary/8 shadow-[0_1px_2px_rgba(14,58,39,0.05),0_10px_28px_-16px_rgba(14,58,39,0.25)]
                               transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-strong)]
                               hover:-translate-y-1.5 hover:shadow-[0_2px_4px_rgba(14,58,39,0.06),0_28px_48px_-24px_rgba(14,58,39,0.4)]
                               active:translate-y-0 active:scale-[0.985]
                               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
                               focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
                >
                    <div className="relative aspect-[4/3] overflow-hidden bg-primary/5">
                        <Image
                            src={'/images/seedlings' + i.imageUrl}
                            alt={i.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 340px"
                            className="object-cover transition-transform duration-[600ms] ease-[var(--ease-out-strong)] group-hover:scale-[1.06]"
                        />
                        {i.description[0] && (
                            <span className="absolute left-3 top-3 rounded-full bg-primary/95 px-3 py-1 text-[13px] font-medium text-secondary-light">
                                {i.description[0].trim()}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-1 flex-col gap-3 px-5 pt-5 pb-6">
                        <h3 className="font-heading font-bold text-primary text-[24px] max-md:text-[22px] leading-[1.1] tracking-[-0.02em]">
                            {i.name}
                        </h3>
                        <ul className="flex flex-col gap-2">
                            {i.description.slice(1).map((desc, index) => (
                                <li key={index} className="flex flex-row gap-2.5 text-[15px] leading-snug text-primary/75">
                                    <span aria-hidden className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-orange" />
                                    <span className="flex-1">{desc}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="relative mt-auto overflow-hidden border-t border-primary/10">
                        <span
                            aria-hidden
                            className="absolute inset-0 translate-y-full bg-primary
                                       transition-transform duration-300 ease-[var(--ease-out-strong)]
                                       group-hover:translate-y-0 group-focus-visible:translate-y-0"
                        />
                        <span className="relative flex flex-row items-center justify-between px-5 py-4 text-[17px] font-medium text-primary
                                         transition-colors duration-200 ease-[var(--ease-out-strong)]
                                         group-hover:text-secondary-light group-focus-visible:text-secondary-light">
                            {t.seedlings.button}
                            <FiArrowRight
                                aria-hidden
                                size={18}
                                className="transition-transform duration-300 ease-[var(--ease-out-strong)] group-hover:translate-x-1"
                            />
                        </span>
                    </div>
                </Link>
            )}
        </div>
    )
}

export default SeedlingSuggested
