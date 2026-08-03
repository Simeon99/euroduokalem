import React from 'react'
import type { SubvarietyRoseGrapevine } from '@/lib/seedlingDetail'
import Image from 'next/image'
import { Translation } from '../[lang]/dictionaries'
import { renderWithBold } from './ui/RenderWithBold'

/**
 * One group of grapevines or roses: its description, then a tile per variety.
 *
 * The group name is an `<h2>`. It used to be an `<h1>`, which gave these two
 * pages a second top-level heading competing with the page title.
 */
const SeedlingPresentationTipe2 = ({ selectedData, t }: { selectedData: SubvarietyRoseGrapevine, t: Translation }) => {

  return (
    <main className='animate-panel-swap flex-1 min-w-0'>
      <div className='flex flex-col gap-4 max-w-[70ch]'>
        <h2 className='font-heading font-bold text-primary text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05] tracking-[-0.025em] text-balance'>
          {selectedData.name}
        </h2>
        <p className='text-[17px] leading-relaxed text-primary/75 text-pretty'>
          {renderWithBold(selectedData.about)}
        </p>
      </div>

      <section className='mt-12 max-md:mt-9'>
        <h3 className='text-[13px] font-medium uppercase tracking-[0.14em] text-primary/50'>
          {t.seedling.about}
        </h3>
        {/* Two columns all the way down: a group runs to ten tiles, and one
            column of those on a phone made the page over 8000px tall. */}
        <ul className='mt-5 grid grid-cols-4 max-sw:grid-cols-3 max-lsw:grid-cols-2 gap-5 max-md:gap-4'>
          {selectedData.subvarietys.map((item, index) => (
            <li
              key={index}
              className='group relative aspect-[4/5] overflow-hidden rounded-2xl bg-primary/5 ring-1 ring-primary/8
                         shadow-[0_1px_2px_rgba(14,58,39,0.05),0_10px_28px_-16px_rgba(14,58,39,0.25)]'
            >
              <Image
                src={'/images/seedling/' + item.url}
                alt={item.name}
                fill
                sizes='(max-width: 1080px) 50vw, (max-width: 1440px) 33vw, 260px'
                className='object-cover transition-transform duration-[600ms] ease-[var(--ease-out-strong)] group-hover:scale-[1.06]'
              />
              {/* A gradient that starts from nothing rather than a hard band of
                  solid green across the lower third of every tile. */}
              <span
                aria-hidden
                className='absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,var(--color-primary)_0%,rgba(14,58,39,0.72)_45%,transparent_100%)]'
              />
              <span className='absolute inset-x-0 bottom-0 p-4 font-heading text-[17px] font-bold text-secondary-light text-balance'>
                {item.name}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export default SeedlingPresentationTipe2
