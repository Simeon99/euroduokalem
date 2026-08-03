import React from 'react'
import type { FruitDataRoseGrapevine, SubvarietyRoseGrapevine } from '@/lib/seedlingDetail'
import { Translation } from '../[lang]/dictionaries'

/**
 * Group picker for the grapevine and rose pages — the same rail and the same
 * pills as the fruit variety picker, over a slightly different shape.
 *
 * `setSelected` is called with the item itself; it used to rebuild the object
 * field by field, which silently dropped anything later added to the shape.
 */
const SeedlingPresentMenuRoseGrapevine = ({ fruitData, setSelected, selected, t }: { fruitData: FruitDataRoseGrapevine, setSelected: (value: SubvarietyRoseGrapevine) => void, selected: SubvarietyRoseGrapevine, t: Translation }) => {

    const label = t.seedling.selectVariety;

    return (
        <>
            {/* Desktop rail */}
            <div className='max-lsw:hidden w-[252px] shrink-0'>
                {/* `top-24` clears the sticky navbar (`Navbar.tsx`, ~70px tall)
                    plus a little air — at `top-8` the rail slid underneath it. */}
                <div className='sticky top-24 flex flex-col gap-3'>
                    <h2 className='text-[13px] font-medium uppercase tracking-[0.14em] text-primary/50'>
                        {label}
                    </h2>
                    <ul className='flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-primary/8
                                   shadow-[0_1px_2px_rgba(14,58,39,0.05),0_10px_28px_-16px_rgba(14,58,39,0.25)]
                                   max-h-[calc(100vh-11rem)] overflow-y-auto divide-y divide-primary/8'>
                        {fruitData.subvarietys.map((item, index) => {
                            const active = selected.name === item.name;
                            return (
                                <li key={index} className='shrink-0'>
                                    <button
                                        type='button'
                                        onClick={() => setSelected(item)}
                                        aria-pressed={active}
                                        className={`relative flex w-full flex-row items-center px-5 py-3.5 text-left font-heading text-[16px]
                                                    transition-[background-color,color] duration-200 ease-[var(--ease-out-strong)]
                                                    hover:cursor-pointer
                                                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40
                                                    ${active
                                                ? 'bg-primary/8 font-bold text-primary'
                                                : 'text-primary/70 hover:bg-primary/4 hover:text-primary'}`}
                                    >
                                        <span
                                            aria-hidden
                                            className={`absolute left-0 top-1/2 w-[3px] -translate-y-1/2 rounded-r-full bg-orange
                                                        transition-[height] duration-200 ease-[var(--ease-out-strong)]
                                                        ${active ? 'h-6' : 'h-0'}`}
                                        />
                                        {item.name}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>

            {/* Below 1080px: one scrolling line bleeding into the page gutter. */}
            <div className='lsw:hidden flex flex-col gap-3'>
                <h2 className='text-[13px] font-medium uppercase tracking-[0.14em] text-primary/50'>
                    {label}
                </h2>
                <div
                    role='group'
                    aria-label={label}
                    className='flex flex-row gap-2 overflow-x-auto -mx-4 px-4
                               [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
                >
                    {fruitData.subvarietys.map((item, index) => {
                        const active = selected.name === item.name;
                        return (
                            <button
                                key={index}
                                type='button'
                                onClick={() => setSelected(item)}
                                aria-pressed={active}
                                className={`shrink-0 h-9 rounded-full border px-4 font-heading text-[15px] font-medium
                                            transition-[background-color,border-color,color] duration-200 ease-[var(--ease-out-strong)]
                                            active:scale-[0.97] hover:cursor-pointer
                                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
                                            focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]
                                            ${active
                                        ? 'border-primary bg-primary text-secondary-light'
                                        : 'border-primary/15 bg-white text-primary hover:border-primary/40'}`}
                            >
                                {item.name}
                            </button>
                        );
                    })}
                </div>
            </div>
        </>
    )
}

export default SeedlingPresentMenuRoseGrapevine
