import React from 'react'

import { LuSearchCheck } from 'react-icons/lu';
import { PiPackageDuotone, PiPlantDuotone } from 'react-icons/pi';
import { TbTruck } from 'react-icons/tb';
import { Translation } from '../[lang]/dictionaries';
import Reveal from './ui/Reveal';

/**
 * The four stages a seedling passes through before it reaches a customer.
 *
 * No longer a client component: the scroll entrance moved to the shared
 * `Reveal`, which is the only part that needs to run in the browser.
 */
const SeedlingsPath = ({ t }: { t: Translation }) => {

    const steps = [
        { Icon: PiPlantDuotone, title: t.aboutUs.seedlingsPath.cards[0].title, desc: t.aboutUs.seedlingsPath.cards[0].text },
        { Icon: LuSearchCheck, title: t.aboutUs.seedlingsPath.cards[1].title, desc: t.aboutUs.seedlingsPath.cards[1].text },
        { Icon: PiPackageDuotone, title: t.aboutUs.seedlingsPath.cards[2].title, desc: t.aboutUs.seedlingsPath.cards[2].text },
        { Icon: TbTruck, title: t.aboutUs.seedlingsPath.cards[3].title, desc: t.aboutUs.seedlingsPath.cards[3].text },
    ];

    return (
        <section className='mt-24 max-md:mt-16 border-t border-primary/10 pt-14 max-md:pt-10' aria-labelledby='how-we-work'>
            <div className='grid grid-cols-[minmax(0,18rem)_minmax(0,1fr)] max-lsw:grid-cols-1 gap-x-16 gap-y-7'>
                <h2
                    id='how-we-work'
                    className='font-heading font-bold text-primary text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-balance'
                >
                    {t.aboutUs.seedlingsPath.title}
                </h2>
                {/* This paragraph was written, translated into all three
                    languages, and then never rendered — the component only ever
                    showed the title and the four cards. It carries the details
                    the cards do not: certificates of origin, phytosanitary
                    approval, varietal purity. The markup in it (`<b>`, `<br>`)
                    is our own dictionary content, not user input. */}
                <div
                    className='max-w-[70ch] text-[18px] max-md:text-[17px] leading-relaxed text-primary/75 text-pretty
                               [&_b]:font-heading [&_b]:font-bold [&_b]:text-primary'
                    dangerouslySetInnerHTML={{ __html: t.aboutUs.seedlingsPath.text }}
                />
            </div>

            {/* Numbered, because this is a sequence and the cards gave no hint
                of one — four unordered tiles read as four unrelated features. */}
            <ol className='mt-12 max-md:mt-9 grid grid-cols-4 max-lsw:grid-cols-2 max-xsw:grid-cols-1 gap-5 max-md:gap-4'>
                {steps.map(({ Icon, title, desc }, i) => (
                    <Reveal key={title} delay={i * 0.06}>
                        <li className='flex h-full flex-col gap-3 rounded-2xl bg-white px-6 py-7
                                       ring-1 ring-primary/8 shadow-[0_1px_2px_rgba(14,58,39,0.05),0_10px_28px_-16px_rgba(14,58,39,0.25)]'>
                            <div className='flex flex-row items-center justify-between'>
                                <span aria-hidden className='grid h-11 w-11 place-items-center rounded-full bg-primary/8 text-primary'>
                                    <Icon className='h-[22px] w-[22px]' />
                                </span>
                                <span aria-hidden className='font-heading text-[15px] font-bold text-primary/25 tabular-nums'>
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                            </div>
                            <h3 className='font-heading font-bold text-primary text-[19px] leading-[1.2] tracking-[-0.015em] text-balance'>
                                {title}
                            </h3>
                            <p className='text-[15px] leading-relaxed text-primary/75 text-pretty'>
                                {desc}
                            </p>
                        </li>
                    </Reveal>
                ))}
            </ol>
        </section>
    )
}

export default SeedlingsPath
