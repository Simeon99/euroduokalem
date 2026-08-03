import Image from 'next/image'
import React from 'react'
import type { Subvariety } from '@/lib/seedlingDetail'
import { Translation } from '../[lang]/dictionaries'

/**
 * One variety: photo, description, four headline facts, then the spec sheet.
 *
 * The facts and the characteristics each render from a single block of markup
 * at every width — they used to be two divergent designs behind `max-md:hidden`
 * / `md:hidden`, which is two things to keep in step and two chances to drift.
 */
const SeedlingPresentationTipe1 = ({ selectedData, t }: { selectedData: Subvariety, t: Translation }) => {

    const facts = selectedData.main ?? [];
    const characteristics = selectedData.characteristics ?? [];

    return (
        <main className='animate-panel-swap flex-1 min-w-0'>
            <div className='grid grid-cols-2 max-lsw:grid-cols-1 gap-10 max-lsw:gap-7 items-start'>
                {/* The tint is what shows while the photo is in flight — a green
                    plate rather than a white hole, and it holds the aspect ratio
                    so nothing below it moves when the image lands. */}
                {/* 4:3 reads well in the half-width desktop column, but once the
                    grid collapses to one column that same ratio makes a 780px-tall
                    photo you have to scroll past to reach the copy. Wider in the
                    middle range, back to 4:3 on phones where it is only ~320px. */}
                <div className='relative aspect-[4/3] max-lsw:aspect-[16/9] max-ssw:aspect-[4/3]
                                overflow-hidden rounded-2xl bg-primary/5 ring-1 ring-primary/8
                                shadow-[0_1px_2px_rgba(14,58,39,0.05),0_18px_40px_-24px_rgba(14,58,39,0.35)]'>
                    <Image
                        src={`/images/seedling/${selectedData.url ?? ''}`}
                        alt={selectedData.subvariety}
                        fill
                        sizes='(max-width: 1080px) 100vw, 44vw'
                        priority
                        className='object-cover'
                    />
                </div>

                <div className='flex flex-col gap-4'>
                    <h2 className='font-heading font-bold text-primary text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05] tracking-[-0.025em] text-balance'>
                        {selectedData.subvariety}
                    </h2>
                    {/* Not justified: at this measure `text-justify` opened rivers
                        of whitespace through the paragraph. */}
                    <p className='text-[17px] leading-relaxed text-primary/75 text-pretty'>
                        {selectedData.about}
                    </p>
                </div>
            </div>

            {facts.length > 0 && (
                <ul className='mt-10 max-md:mt-8 grid grid-cols-4 max-lsw:grid-cols-2 max-xsw:grid-cols-1 gap-3'>
                    {facts.map((fact, index) => (
                        <li
                            key={index}
                            className='flex flex-row items-start gap-2.5 rounded-xl bg-white px-4 py-3.5
                                       ring-1 ring-primary/8 shadow-[0_1px_2px_rgba(14,58,39,0.04)]'
                        >
                            <span aria-hidden className='mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-orange' />
                            <span className='font-heading text-[15px] font-medium leading-snug text-primary'>
                                {fact}
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            {characteristics.length > 0 && (
                <section className='mt-14 max-md:mt-10'>
                    <h3 className='text-[13px] font-medium uppercase tracking-[0.14em] text-primary/50'>
                        {t.seedling.characteristics}
                    </h3>
                    {/* A term/definition grid rather than run-on bold-then-text
                        lines: the labels align into a column you can scan down. */}
                    <dl className='mt-4 border-t border-primary/10'>
                        {characteristics.map((item, index) => (
                            <div
                                key={index}
                                className='grid grid-cols-[minmax(0,15rem)_minmax(0,1fr)] max-md:grid-cols-1
                                           gap-x-10 gap-y-1.5 border-b border-primary/10 py-5'
                            >
                                <dt className='font-heading text-[17px] font-bold text-primary'>
                                    {/* The source copy ends these with a colon, which
                                        reads as a dangling mark once they sit in
                                        their own column. */}
                                    {item.title.replace(/\s*[:：]\s*$/, '')}
                                </dt>
                                <dd className='text-[17px] leading-relaxed text-primary/75 text-pretty'>
                                    {item.text}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
            )}
        </main>
    )
}

export default SeedlingPresentationTipe1
