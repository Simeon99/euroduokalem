import Image from 'next/image';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import type { ReactNode } from 'react';
import { Translation } from '../[lang]/dictionaries';
import type { Lang } from '@/lib/locale';
import { ROOTSTOCK_FRUITS, WHOLESALE_PATHS } from '@/lib/wholesale';
import HomeWholesaleSteps, { type WholesaleStep } from './HomeWholesaleSteps';

/**
 * "Wholesale at a glance" — the four facts a commercial buyer needs before
 * writing to us (minimum order, rootstocks, delivery season, documents),
 * placed straight after the 12 kg orchard proof.
 *
 * The content is built here, on the server, so it is all in the initial HTML;
 * `HomeWholesaleSteps` only adds the scroll-linked index on desktop.
 *
 * Every value is read from the wholesale page's own copy (`t.wholesale`), so
 * the two pages cannot drift apart. Those facts come from management: do not
 * add capacity, prices or named export countries here without confirmation.
 */
export default function HomeWholesale({ t, lang }: { t: Translation; lang: Lang }) {
  const h = t.home.wholesale;
  const w = t.wholesale;

  const steps: WholesaleStep[] = [
    {
      id: 'moq',
      label: w.moq.title,
      content: (
        <>
          <div className="flex flex-wrap gap-x-16 gap-y-7">
            <Figure value={w.moq.neighbors.value} unit={w.moq.neighbors.unit} note={h.moqNeighbors} />
            <Figure value={w.moq.distant.value} unit={w.moq.distant.unit} note={h.moqDistant} />
          </div>
          <Note>{w.moq.intro}</Note>
        </>
      ),
    },
    {
      id: 'rootstocks',
      label: w.rootstocks.title,
      content: (
        <>
          <Rows rows={ROOTSTOCK_FRUITS.map((f) => [w.rootstocks.rows[f].fruit, w.rootstocks.rows[f].stocks])} />
          <Note>{w.rootstocks.note}</Note>
        </>
      ),
    },
    {
      id: 'season',
      label: w.season.title,
      // The nursery's own photo of a lifted, dormant consignment: the season
      // step is exactly what it shows.
      content: (
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,16rem)] items-start gap-x-12 gap-y-7 max-sw:grid-cols-[minmax(0,1fr)_minmax(0,13rem)] max-sw:gap-x-8 max-ssw:grid-cols-1">
          <div>
            <Rows
              rows={[
                [w.season.autumn.title, w.season.autumn.text],
                [w.season.spring.title, w.season.spring.text],
              ]}
            />
            <Note>
              {w.season.lead} {w.season.note}
            </Note>
          </div>
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-white/5 max-ssw:aspect-[4/3]">
              <Image
                src="/images/home/wholesale/seedlings-on-trailer.jpg"
                alt={h.photoAlt}
                fill
                sizes="(max-width: 640px) 100vw, 256px"
                className="object-cover object-[50%_45%]"
              />
            </div>
            <figcaption className="mt-3 text-[14px] leading-snug text-secondary-light/55">{h.photoCaption}</figcaption>
          </figure>
        </div>
      ),
    },
    {
      id: 'documents',
      label: w.documents.title,
      content: (
        <p className="max-w-[62ch] text-[17px] leading-relaxed text-secondary-light/80 text-pretty max-md:text-base">
          {w.documents.body}
        </p>
      ),
    },
  ];

  const actions = (
    <div className="flex flex-col items-start gap-5 max-lsw:flex-row max-lsw:flex-wrap max-lsw:items-center max-lsw:gap-x-8 max-ssw:flex-col max-ssw:items-stretch">
      <a
        href="#contact"
        className="inline-flex items-center justify-center rounded-xl bg-[var(--color-orange-deep)] px-8 py-4
                   font-heading text-lg font-bold text-white text-center
                   transition-[background-color,transform] duration-200 ease-[var(--ease-out-strong)]
                   hover:bg-[var(--color-orange-deep-hover)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B263] focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
      >
        {t.home.priceListBtn}
      </a>
      <Link
        href={`/${lang}${WHOLESALE_PATHS[lang]}`}
        className="group inline-block py-2 max-ssw:self-center max-ssw:text-center font-heading text-lg max-xsw:text-base font-bold text-white
                   underline decoration-white/30 underline-offset-[6px]
                   transition-colors duration-200 hover:decoration-[#F2B263]
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B263] rounded-sm"
      >
        {h.more}
        <FiArrowRight
          aria-hidden
          className="ml-2 inline-block align-[-0.12em] transition-transform duration-200 ease-[var(--ease-out-strong)] group-hover:translate-x-1"
        />
      </Link>
    </div>
  );

  return (
    <section
      aria-labelledby="home-wholesale-title"
      className="bg-primary px-4 py-[120px] max-md:py-[72px] text-secondary-light"
    >
      <div className="mx-auto w-full max-w-screen-sw">
        <header className="flex items-end justify-between gap-x-16 gap-y-4 border-b border-white/20 pb-10 max-lsw:flex-col max-lsw:items-start max-md:pb-8">
          <h2
            id="home-wholesale-title"
            className="font-heading font-bold tracking-[-0.02em] leading-[1.05] text-white text-[clamp(32px,4.2vw,52px)]"
          >
            {h.title}
          </h2>
          <p className="max-w-[46ch] text-[17px] max-md:text-base leading-relaxed text-secondary-light/70 text-pretty">
            {h.lead}
          </p>
        </header>

        <HomeWholesaleSteps steps={steps} navLabel={h.title} actions={actions} />
      </div>
    </section>
  );
}

function Figure({ value, unit, note }: { value: string; unit: string; note: string }) {
  return (
    <p className="flex flex-col gap-2">
      <span className="flex items-baseline gap-3 whitespace-nowrap">
        <span className="font-heading font-bold leading-none tracking-[-0.03em] text-white text-[clamp(48px,5vw,72px)] max-md:text-[44px]">
          {value}
        </span>
        <span className="text-[17px] text-secondary-light/70">{unit}</span>
      </span>
      <span className="text-[15px] leading-snug text-secondary-light/60">{note}</span>
    </p>
  );
}

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="flex flex-col gap-3 text-[17px] leading-snug max-md:text-base">
      {rows.map(([term, value]) => (
        <div key={term} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] gap-x-6 max-xsw:grid-cols-1">
          <dt className="font-semibold text-white">{term}</dt>
          <dd className="text-secondary-light/80 text-pretty">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="mt-5 max-w-[62ch] text-[15px] leading-relaxed text-secondary-light/55 text-pretty">{children}</p>
  );
}
