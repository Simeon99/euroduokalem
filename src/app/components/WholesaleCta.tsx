import Link from 'next/link';
import { Translation } from '../[lang]/dictionaries';
import type { Lang } from '@/lib/locale';
import { WHOLESALE_PATHS } from '@/lib/wholesale';

/**
 * The home page's link to the wholesale & export page. A server component for
 * the same reason as `CalculatorCta`: it is only a link, and in the initial
 * HTML a crawler can follow it. Styled as the light twin of that band so the
 * two read as a pair rather than two identical blocks.
 */
export default function WholesaleCta({ t, lang }: { t: Translation; lang: Lang }) {
  const w = t.wholesale;
  return (
    <Link
      href={`/${lang}${WHOLESALE_PATHS[lang]}`}
      className="group flex flex-row max-ssw:flex-col items-center max-ssw:items-start justify-between
                 gap-6 rounded-2xl border-2 border-primary/15 px-8 py-7 max-md:px-6 max-md:py-6 text-primary
                 transition-[transform,border-color] duration-200 ease-[var(--ease-out-strong)]
                 hover:-translate-y-0.5 hover:border-primary/35 active:translate-y-0 active:scale-[0.995]
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
                 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="font-heading text-[22px] max-md:text-[19px] font-bold tracking-[-0.02em]">
          {w.title}
        </h2>
        <span className="max-w-[60ch] text-[15px] leading-relaxed text-primary/70">
          {w.ctaTeaser}
        </span>
      </div>
      <span
        aria-hidden
        className="shrink-0 rounded-xl bg-primary px-5 py-3 font-heading text-[15px] font-bold
                   text-secondary-light transition-opacity duration-200 ease-[var(--ease-out-strong)]
                   group-hover:opacity-90"
      >
        {w.nav}
      </span>
    </Link>
  );
}
