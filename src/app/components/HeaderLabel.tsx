import React from 'react'
import { Translation } from '../[lang]/dictionaries'

/**
 * The highlights card under the home hero: four facts a wholesale buyer
 * scans for, in the same white "stats" card the wholesale page uses, lifted
 * over the bottom edge of the hero so the photo and the page read as one.
 *
 * Ordered proof first: 30M+ seedlings sold (the strongest trust figure,
 * small print in the hero badge, given full weight here), export reach,
 * virus-free stock, then the minimum order. All four are confirmed facts
 * already used on the wholesale page — no new claims here.
 *
 * The hero (`Landing.tsx`) reserves the overlap in its bottom padding; change
 * the two together.
 *
 * A server component: static text, nothing to hydrate.
 */
const HeaderLabel = ({ t }: { t: Translation }) => {
    return (
        <div className='bg-secondary-light px-4'>
            <dl
                className='relative z-10 mx-auto -mt-16 max-md:-mt-10 grid w-full max-w-screen-sw grid-cols-4 gap-x-8 gap-y-6
                           rounded-2xl bg-white px-10 py-8 ring-1 ring-primary/8
                           shadow-[0_2px_4px_rgba(14,58,39,0.05),0_30px_60px_-30px_rgba(14,58,39,0.45)]
                           max-lsw:grid-cols-2 max-md:gap-x-5 max-md:px-6 max-md:py-6'
            >
                {t.home.highlights.map((item) => (
                    <div key={item.label} className='flex min-w-0 flex-col gap-1.5'>
                        <dt className='order-2 text-[15px] max-md:text-[14px] leading-snug text-primary/65 text-pretty'>
                            {item.label}
                        </dt>
                        <dd className='order-1 font-heading font-bold leading-[1.05] tracking-[-0.03em] text-primary
                                       text-[clamp(1.5rem,3.2vw,2.5rem)] text-balance'>
                            {item.value}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    )
}

export default HeaderLabel
