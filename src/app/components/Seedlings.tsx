'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Translation } from '../[lang]/dictionaries';
import Loading from './ui/Loading';
import Image from 'next/image';
import { FiSearch, FiX, FiArrowRight } from "react-icons/fi";
import Link from 'next/link';

type Seedling = {
    id: number;
    name: string;
    description: string[];
    category: string;
    varieties: number;
    url: string;
    imageUrl: string[];
};

/** Chip order, and the only categories `seedlings.json` is allowed to use. */
const CATEGORIES = ['all', 'trees', 'nuts', 'berries', 'vine'] as const;
type Category = (typeof CATEGORIES)[number];

/**
 * Serbian is routinely typed without diacritics ("sljiva" for "Šljiva"), so
 * both the query and the haystack are folded before comparison. Cyrillic and
 * Latin without accents pass through untouched.
 */
const DIACRITICS = /[\u0300-\u036f]/g;
const fold = (value: string) =>
    value.normalize('NFD').replace(DIACRITICS, '').toLowerCase();

const Seedlings = ({ lang, t }: { lang: string, t: Translation }) => {
    const [data, setData] = useState<Seedling[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [category, setCategory] = useState<Category>('all');

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                const res = await fetch(`/api/seedlings?lang=${lang}`);
                const seedlings = await res.json();
                setData(seedlings);
            } catch (e) {
                console.error('Error fetching seedlings:', e);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [lang]);

    const counts = useMemo(() => {
        const totals: Record<Category, number> = { all: data.length, trees: 0, nuts: 0, berries: 0, vine: 0 };
        for (const seedling of data) {
            if (seedling.category in totals) totals[seedling.category as Category] += 1;
        }
        return totals;
    }, [data]);

    const filteredSeedlings = useMemo(() => {
        const query = fold(searchTerm.trim());
        return data.filter(seedling => {
            if (category !== 'all' && seedling.category !== category) return false;
            if (!query) return true;
            return (
                fold(seedling.name).includes(query) ||
                seedling.description.some(desc => fold(desc).includes(query))
            );
        });
    }, [data, category, searchTerm]);

    // The meta strip is live: it always describes what is currently on screen,
    // which is also how a search with results reports itself.
    const visibleVarieties = filteredSeedlings.reduce((sum, s) => sum + (s.varieties ?? 0), 0);

    const isFiltered = category !== 'all' || searchTerm.trim() !== '';

    const reset = () => {
        setSearchTerm('');
        setCategory('all');
    };

    return (
        <section className='pb-28 max-md:pb-20'>
            <header className='pt-12 pb-10 max-md:pt-8 max-md:pb-8'>
                <h1 className='font-heading font-bold text-primary text-[clamp(2.5rem,7vw,5rem)] leading-[0.95] tracking-[-0.035em] text-balance'>
                    {t.seedlings.title}
                </h1>

                <div className='mt-8 flex flex-row max-lsw:flex-col items-end max-lsw:items-start justify-between gap-x-16 gap-y-6'>
                    <p className='max-w-[58ch] text-[19px] max-md:text-[17px] leading-relaxed text-primary/75'>
                        {t.seedlings.lead}
                    </p>

                    <dl
                        className='flex flex-row items-baseline gap-8 shrink-0'
                        aria-live='polite'
                    >
                        <div className='flex flex-row items-baseline gap-2.5'>
                            <dt className='text-[15px] text-primary/70'>{t.seedlings.stats.species}</dt>
                            <dd className='font-heading font-bold text-primary text-2xl tabular-nums'>
                                {loading ? '—' : filteredSeedlings.length}
                            </dd>
                        </div>
                        <span aria-hidden className='h-1.5 w-1.5 rounded-full bg-orange self-center' />
                        <div className='flex flex-row items-baseline gap-2.5'>
                            <dt className='text-[15px] text-primary/70'>{t.seedlings.stats.varieties}</dt>
                            <dd className='font-heading font-bold text-primary text-2xl tabular-nums'>
                                {loading ? '—' : visibleVarieties}
                            </dd>
                        </div>
                    </dl>
                </div>
            </header>

            {/* Toolbar — no panel and no sticking. The controls sit in the page
                flow and scroll away with everything else; spacing alone separates
                them from the header and the grid, so nothing is ever laid over
                the cards. The search field and chips are solid shapes in their
                own right, so they need no plate behind them. */}
            <div className='mb-10'>
                <div className='flex flex-row max-msw:flex-col items-center max-msw:items-stretch gap-3 justify-between'>
                    <div className='relative w-full max-w-sm shrink-0'>
                        <FiSearch
                            aria-hidden
                            className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary/60'
                            size={18}
                        />
                        <input
                            type='search'
                            aria-label={t.seedlings.searchLabel}
                            placeholder={t.seedlings.search}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className='h-11 w-full rounded-full border border-primary/15 bg-white pl-11 pr-11 text-[16px] text-primary
                                       placeholder:text-primary/70 shadow-[0_1px_2px_rgba(14,58,39,0.04)]
                                       transition-[border-color,box-shadow] duration-200 ease-[var(--ease-out-strong)]
                                       focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-primary/10
                                       [&::-webkit-search-cancel-button]:hidden'
                        />
                        {searchTerm && (
                            <button
                                type='button'
                                onClick={() => setSearchTerm('')}
                                aria-label={t.seedlings.clear}
                                className='absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center h-7 w-7 rounded-full
                                           text-primary/70 hover:bg-primary/8 hover:text-primary
                                           transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-strong)]
                                           active:scale-90 hover:cursor-pointer
                                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40'
                            >
                                <FiX size={16} />
                            </button>
                        )}
                    </div>

                    {/* Above 720px the chips wrap — Russian labels
                        ("Плодовые деревья", "Виноград и розы") are far wider than
                        the English ones and would otherwise be sliced by a scroll
                        rail nobody expects on a desktop toolbar. Below 720px they
                        stay on one line and scroll, bleeding into the page gutter
                        so the cut edge reads as scrollable. */}
                    <div
                        role='group'
                        aria-label={t.seedlings.title}
                        className='flex flex-row items-center gap-2
                                   msw:flex-wrap msw:justify-end
                                   max-msw:overflow-x-auto max-msw:-mx-4 max-msw:px-4
                                   max-msw:[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
                    >
                        {CATEGORIES.map(key => {
                            const active = category === key;
                            return (
                                <button
                                    key={key}
                                    type='button'
                                    onClick={() => setCategory(key)}
                                    aria-pressed={active}
                                    className={`flex flex-row items-center gap-2 shrink-0 h-9 rounded-full border px-4 text-[15px] font-medium
                                                transition-[background-color,border-color,color] duration-200 ease-[var(--ease-out-strong)]
                                                active:scale-[0.97] hover:cursor-pointer
                                                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2
                                                focus-visible:ring-offset-[var(--background)]
                                                ${active
                                            ? 'border-primary bg-primary text-secondary-light'
                                            : 'border-primary/15 bg-white text-primary hover:border-primary/40'}`}
                                >
                                    {t.seedlings.filters[key]}
                                    <span className={`text-[13px] tabular-nums ${active ? 'text-secondary-light/75' : 'text-primary/70'}`}>
                                        {counts[key]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {loading ? (
                <div className='grid grid-cols-4 max-sw:grid-cols-3 max-lsw:grid-cols-2 max-ssw:grid-cols-1 gap-x-6 gap-y-8'>
                    {Array.from({ length: 8 }).map((_, index) => (
                        <Loading key={index} />
                    ))}
                </div>
            ) : filteredSeedlings.length === 0 ? (
                <div className='flex flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-primary/25 py-20 px-6 text-center'>
                    <p className='max-w-[34ch] font-heading text-2xl max-md:text-xl font-bold text-primary text-balance'>
                        {t.seedlings.noResults}
                    </p>
                    <button
                        type='button'
                        onClick={reset}
                        className='h-11 rounded-full border border-primary/25 px-6 text-[15px] font-medium text-primary
                                   transition-[background-color,color,border-color] duration-200 ease-[var(--ease-out-strong)]
                                   hover:bg-primary hover:text-secondary-light hover:border-primary
                                   active:scale-[0.97] hover:cursor-pointer
                                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2'
                    >
                        {t.seedlings.reset}
                    </button>
                </div>
            ) : (
                // Keyed on the category so the reveal replays when chips change,
                // but not on every keystroke while searching.
                <div
                    key={category}
                    className='grid grid-cols-4 max-sw:grid-cols-3 max-lsw:grid-cols-2 max-ssw:grid-cols-1 gap-x-6 gap-y-8'
                >
                    {filteredSeedlings.map((seedling, index) => (
                        <Link
                            href={`/${lang}/seedlings/${seedling.url}`}
                            key={seedling.id}
                            style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
                            className='animate-card-reveal group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white
                                       ring-1 ring-primary/8 shadow-[0_1px_2px_rgba(14,58,39,0.05),0_10px_28px_-16px_rgba(14,58,39,0.25)]
                                       transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-strong)]
                                       hover:-translate-y-1.5 hover:shadow-[0_2px_4px_rgba(14,58,39,0.06),0_28px_48px_-24px_rgba(14,58,39,0.4)]
                                       active:translate-y-0 active:scale-[0.985]
                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
                                       focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]'
                        >
                            {/* The tint is what shows while a lazy-loaded photo is
                                still in flight — a green plate rather than a
                                white hole in the grid. */}
                            <div className='relative aspect-[4/3] overflow-hidden bg-primary/5'>
                                <Image
                                    src={'/images/seedlings' + seedling.imageUrl[1]}
                                    alt={seedling.name}
                                    fill
                                    sizes='(max-width: 640px) 100vw, (max-width: 1080px) 50vw, (max-width: 1440px) 33vw, 340px'
                                    priority={index < 4}
                                    className='object-cover transition-transform duration-[600ms] ease-[var(--ease-out-strong)] group-hover:scale-[1.06]'
                                />
                                {seedling.description[0] && (
                                    <span className='absolute left-3 top-3 rounded-full bg-primary/95 px-3 py-1 text-[13px] font-medium text-secondary-light'>
                                        {seedling.description[0].trim()}
                                    </span>
                                )}
                            </div>

                            <div className='flex flex-1 flex-col gap-3 px-5 pt-5 pb-6'>
                                <h2 className='font-heading font-bold text-primary text-[26px] max-md:text-[24px] leading-[1.1] tracking-[-0.02em]'>
                                    {seedling.name}
                                </h2>
                                <ul className='flex flex-col gap-2'>
                                    {seedling.description.slice(1).map((desc, i) => (
                                        <li key={i} className='flex flex-row gap-2.5 text-[15px] leading-snug text-primary/75'>
                                            <span aria-hidden className='mt-[8px] h-1 w-1 shrink-0 rounded-full bg-orange' />
                                            <span className='flex-1'>{desc}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Reads as a quiet row at rest; the primary fill wipes up
                                from the bottom edge on hover instead of 19 orange bars
                                competing for attention. */}
                            <div className='relative mt-auto overflow-hidden border-t border-primary/10'>
                                <span
                                    aria-hidden
                                    className='absolute inset-0 translate-y-full bg-primary
                                               transition-transform duration-300 ease-[var(--ease-out-strong)]
                                               group-hover:translate-y-0 group-focus-visible:translate-y-0'
                                />
                                <span className='relative flex flex-row items-center justify-between px-5 py-4 text-[17px] font-medium text-primary
                                                 transition-colors duration-200 ease-[var(--ease-out-strong)]
                                                 group-hover:text-secondary-light group-focus-visible:text-secondary-light'>
                                    {t.seedlings.button}
                                    <FiArrowRight
                                        aria-hidden
                                        size={18}
                                        className='transition-transform duration-300 ease-[var(--ease-out-strong)] group-hover:translate-x-1'
                                    />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {isFiltered && !loading && filteredSeedlings.length > 0 && (
                <div className='pt-10 flex justify-center'>
                    <button
                        type='button'
                        onClick={reset}
                        className='h-11 rounded-full px-6 text-[15px] font-medium text-primary/75
                                   transition-[background-color,color] duration-200 ease-[var(--ease-out-strong)]
                                   hover:bg-primary/8 hover:text-primary active:scale-[0.97] hover:cursor-pointer
                                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40'
                    >
                        {t.seedlings.reset}
                    </button>
                </div>
            )}
        </section>
    );
}

export default Seedlings;
