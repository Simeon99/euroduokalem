import React from 'react'

/**
 * Placeholder for a seedling catalog card. It mirrors the real card's
 * geometry exactly — 4:3 image, title, two description lines, action row —
 * so the grid does not reflow when the data lands.
 */
const Loading = () => {
    return (
        <div
            aria-hidden
            className='flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-primary/8
                       shadow-[0_1px_2px_rgba(14,58,39,0.05),0_10px_28px_-16px_rgba(14,58,39,0.25)] animate-pulse'
        >
            <div className='aspect-[4/3] w-full bg-primary/10' />

            <div className='flex flex-1 flex-col gap-3 px-5 pt-5 pb-6'>
                <div className='h-6 w-1/2 rounded bg-primary/12' />
                <div className='flex flex-col gap-2 pt-1'>
                    <div className='h-3 w-[85%] rounded bg-primary/8' />
                    <div className='h-3 w-[65%] rounded bg-primary/8' />
                </div>
            </div>

            <div className='border-t border-primary/10 px-5 py-4'>
                <div className='h-4 w-28 rounded bg-primary/10' />
            </div>
        </div>
    )
}

export default Loading
