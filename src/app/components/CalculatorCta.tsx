import Link from 'next/link';
import { Translation } from '../[lang]/dictionaries';
import type { Lang } from '@/lib/locale';
import { CALCULATOR_PATHS } from '@/lib/plantingCalculator';

/**
 * The calculator's entry point, used on the home page and above the seedlings
 * catalog footer.
 *
 * A server component: it is only a link, so there is no reason to ship it to
 * the browser — and it means both placements are in the initial HTML, which is
 * what actually makes the calculator reachable by a crawler.
 */
export default function CalculatorCta({ t, lang }: { t: Translation; lang: Lang }) {
  return (
    <Link
      href={`/${lang}${CALCULATOR_PATHS[lang]}`}
      className="group flex flex-row max-ssw:flex-col items-center max-ssw:items-start justify-between
                 gap-6 rounded-2xl bg-primary px-8 py-7 max-md:px-6 max-md:py-6 text-secondary-light
                 transition-transform duration-200 ease-[var(--ease-out-strong)]
                 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.995]
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
                 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
    >
      <div className="flex flex-col gap-1.5">
        <span className="font-heading text-[22px] max-md:text-[19px] font-bold tracking-[-0.02em]">
          {t.calculator.title}
        </span>
        <span className="max-w-[60ch] text-[15px] leading-relaxed text-secondary-light/70">
          {t.calculator.lead}
        </span>
      </div>
      <span
        aria-hidden
        className="shrink-0 rounded-xl bg-[var(--color-orange-deep)] px-5 py-3 font-heading text-[15px]
                   font-bold text-white transition-colors duration-200 ease-[var(--ease-out-strong)]
                   group-hover:bg-[var(--color-orange-deep-hover)]"
      >
        {t.footer.calculator}
      </span>
    </Link>
  );
}
