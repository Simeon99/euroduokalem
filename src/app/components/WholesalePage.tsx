import Image from 'next/image';
import Link from 'next/link';
import { FiCalendar, FiFileText } from 'react-icons/fi';
import Contact from './Contact';
import Reveal from './ui/Reveal';
import VerticalYouTube from './VerticalYouTube';
import JsonLd from './JsonLd';
import WholesaleWhatsapp from './WholesaleWhatsapp';
import { getDictionary, type Locale } from '../[lang]/dictionaries';
import {
  SITE_URL,
  breadcrumbSchema,
  buildAlternatesFor,
  ogLocale,
} from '@/lib/structuredData';
import { CALCULATOR_PATHS } from '@/lib/plantingCalculator';
import { NEIGHBOR_COUNTRIES, ROOTSTOCK_FRUITS, WHOLESALE_PATHS } from '@/lib/wholesale';
import { countryName } from '@/lib/inquiry';

/**
 * The wholesale & export page: the site's landing page for commercial growers
 * and importers, shared by the three localized routes
 * (`/sr/veleprodaja-i-izvoz`, `/en/wholesale-export`, `/ru/sazhentsy-optom`).
 *
 * Every figure on it comes from management (minimum order, rootstocks,
 * delivery season) or is already stated elsewhere on the site (years, seedlings
 * sold, export countries). Do not add capacity, prices or named export
 * countries here until management confirms them.
 */

export async function wholesaleMetadata(lang: Locale) {
  const t = await getDictionary(lang);
  const meta = t.seo.wholesale;
  const url = `${SITE_URL}/${lang}${WHOLESALE_PATHS[lang]}`;

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    alternates: buildAlternatesFor(lang, WHOLESALE_PATHS),
    openGraph: {
      title: meta.title,
      description: meta.description,
      locale: ogLocale(lang),
      url,
      type: 'website',
      siteName: 'Euro Duo Kalem',
      images: [
        {
          url: `${SITE_URL}/images/wholesale/nursery-aerial.jpg`,
          secureUrl: `${SITE_URL}/images/wholesale/nursery-aerial.jpg`,
          width: 1672,
          height: 941,
          alt: meta.title,
        },
      ],
    },
  };
}

const linkFocus =
  'rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]';

/**
 * "Which countries?" on the 5,000-seedling card. Uses the browser's Popover API
 * (`popover` + `popoverTarget`), so it opens, closes on Esc or an outside
 * click, and is keyboard-accessible with no client JavaScript. The list is in
 * the server HTML either way, so crawlers read it too.
 */
function NeighborsBox({
  lang,
  copy,
}: {
  lang: Locale;
  copy: { which: string; title: string; note: string; close: string };
}) {
  const id = 'neighbor-countries';
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className="inline-flex w-fit items-center gap-2 rounded-lg text-[15px] font-semibold text-secondary-light
                   underline decoration-secondary-light/40 underline-offset-4 transition-colors duration-200
                   hover:decoration-secondary-light focus-visible:outline-none focus-visible:ring-2
                   focus-visible:ring-secondary-light/60 focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
      >
        <span
          aria-hidden
          className="grid size-5 place-items-center rounded-full border border-secondary-light/60 text-[12px] font-bold no-underline"
        >
          i
        </span>
        {copy.which}
      </button>
      <div
        id={id}
        popover="auto"
        aria-labelledby={`${id}-title`}
        className="m-auto w-[min(31rem,calc(100vw-2rem))] rounded-2xl bg-[var(--background)] p-7 text-primary
                   shadow-[0_24px_60px_-12px_rgba(14,58,39,0.35)] backdrop:bg-primary/40"
      >
        <div className="flex flex-row items-start justify-between gap-4">
          <h3 id={`${id}-title`} className="font-heading text-[22px] font-bold leading-tight tracking-[-0.02em]">
            {copy.title}
          </h3>
          <button
            type="button"
            popoverTarget={id}
            popoverTargetAction="hide"
            aria-label={copy.close}
            className="-mr-2 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-[22px] leading-none
                       text-primary/60 transition-colors hover:bg-primary/5 hover:text-primary
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            ×
          </button>
        </div>
        <ul className="mt-5 grid grid-cols-2 max-xsw:grid-cols-1 gap-x-6 gap-y-2.5 text-[17px]">
          {NEIGHBOR_COUNTRIES.map((code) => (
            <li key={code} className="flex flex-row items-baseline gap-2.5">
              <span aria-hidden className="size-1.5 shrink-0 -translate-y-[3px] rounded-full bg-[var(--color-orange-deep)]" />
              {countryName(code, lang)}
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t border-primary/10 pt-4 text-[15px] leading-relaxed text-primary/65">
          {copy.note}
        </p>
      </div>
    </>
  );
}

const h2 =
  'font-heading font-bold text-primary text-[clamp(1.875rem,3.6vw,2.875rem)] leading-[1.04] tracking-[-0.025em] text-balance';

/** Export videos, already on the About page; posters are local stills. */
const EXPORT_VIDEOS = [
  { id: '9SCulActjY8', poster: '/images/about/thubnail3.png', titleIndex: 1 },
  { id: 'lyF7cPUOs9U', poster: '/images/about/thubnail1.png', titleIndex: 0 },
] as const;

export default async function WholesalePage({ lang }: { lang: Locale }) {
  const t = await getDictionary(lang);
  const w = t.wholesale;
  const url = `${SITE_URL}/${lang}${WHOLESALE_PATHS[lang]}`;

  const jsonLd = [
    breadcrumbSchema([
      { name: 'Euro Duo Kalem', url: `${SITE_URL}/${lang}` },
      { name: w.title, url },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* ── Hero ─────────────────────────────────────────────────────────
          The nursery itself is the strongest argument a buyer who has never
          visited can see, so it fills the first screen. */}
      <section className="px-4 pt-4">
        <div className="relative mx-auto flex min-h-[min(80svh,700px)] max-w-screen-sw flex-col justify-between overflow-hidden rounded-3xl max-md:min-h-[86svh]">
          <Image
            src="/images/wholesale/nursery-aerial.jpg"
            alt={w.images.hero}
            fill
            priority
            sizes="(max-width: 1440px) 100vw, 1440px"
            className="object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,36,24,0.95)_0%,rgba(8,36,24,0.8)_45%,rgba(8,36,24,0.55)_80%,rgba(8,36,24,0.45)_100%)]
                       md:bg-[linear-gradient(to_right,rgba(8,36,24,0.92)_0%,rgba(8,36,24,0.7)_42%,rgba(8,36,24,0.1)_80%)]"
          />

          <nav aria-label={t.seedling.breadcrumb} className="relative z-10 px-12 pt-9 max-md:px-6 max-md:pt-6">
            <ol className="flex flex-row flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] text-white/70">
              <li>
                <Link
                  href={`/${lang}`}
                  className="rounded-sm transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  {t.seedling.home}
                </Link>
              </li>
              <li aria-hidden className="text-white/40">/</li>
              <li aria-current="page" className="text-white">{w.nav}</li>
            </ol>
          </nav>

          <div className="relative z-10 flex max-w-[44rem] flex-col gap-6 px-12 pb-28 pt-16 max-md:px-6 max-md:pb-24">
            <p className="text-[13px] font-bold uppercase leading-relaxed tracking-[0.14em] text-[#F2B263]">{w.eyebrow}</p>
            <h1 className="font-heading font-bold text-white text-[clamp(2.5rem,6.4vw,4.75rem)] leading-[0.96] tracking-[-0.035em] text-balance">
              {w.title}
            </h1>
            <p className="max-w-[56ch] text-[19px] max-md:text-[17px] leading-relaxed text-white/80 text-pretty">
              {w.lead}
            </p>
            <div className="mt-2 flex flex-row flex-wrap items-center gap-3">
              <a
                href="#contact-form"
                className="inline-flex h-[52px] items-center rounded-xl bg-[var(--color-orange-deep)] px-6 font-heading text-[16px] font-bold
                           text-white shadow-[0_10px_30px_-10px_rgba(170,88,6,0.8)] transition-[background-color,transform] duration-200
                           ease-[var(--ease-out-strong)] hover:-translate-y-0.5 hover:bg-[var(--color-orange-deep-hover)] active:translate-y-0
                           focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30"
              >
                {w.ctaQuote}
              </a>
              <WholesaleWhatsapp label={w.ctaWhatsapp} message={w.whatsappMessage} onDark />
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-center px-4">
        <div className="w-full max-w-screen-sw">
          {/* Stats overlap the hero's lower edge: the card visibly continues
              below the fold, which is what invites the scroll. */}
          <dl
            className="relative z-10 mx-6 -mt-16 grid grid-cols-4 gap-x-6 gap-y-7 rounded-2xl bg-white px-10 py-8
                       shadow-[0_2px_4px_rgba(14,58,39,0.05),0_30px_60px_-30px_rgba(14,58,39,0.45)] ring-1 ring-primary/8
                       max-lsw:grid-cols-2 max-md:mx-2 max-md:px-6 max-md:py-6"
          >
            {w.stats.map((s) => (
              <div key={s.label} className="flex flex-col gap-1.5">
                <dt className="order-2 text-[15px] leading-snug text-primary/65">{s.label}</dt>
                <dd className="order-1 font-heading text-[clamp(1.875rem,3.6vw,2.75rem)] font-bold leading-none tracking-[-0.03em] text-primary">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* ── Minimum order ─────────────────────────────────────────── */}
          <Reveal>
            <section className="pt-24 pb-20 max-md:pt-16 max-md:pb-14">
              <div className="grid grid-cols-[minmax(0,20rem)_minmax(0,1fr)] max-lsw:grid-cols-1 gap-x-16 gap-y-7">
                <div className="flex flex-col gap-4">
                  <h2 className={h2}>{w.moq.title}</h2>
                  <p className="text-[17px] leading-relaxed text-primary/70 text-pretty">{w.moq.intro}</p>
                </div>
                <div className="flex flex-col gap-5">
                  <div className="grid grid-cols-2 max-ssw:grid-cols-1 gap-4">
                    {[w.moq.neighbors, w.moq.distant].map((c, i) => (
                      <div
                        key={c.value}
                        className={`flex flex-col gap-3 rounded-2xl px-7 py-7 max-md:px-6
                                    ${i === 0 ? 'bg-primary text-secondary-light' : 'bg-white text-primary ring-1 ring-primary/10'}`}
                      >
                        <p className="flex flex-row items-baseline gap-2">
                          <span className="font-heading text-[clamp(2.25rem,4.4vw,3.25rem)] font-bold leading-none tracking-[-0.035em] tabular-nums">
                            {c.value}
                          </span>
                          <span className={`text-[15px] ${i === 0 ? 'text-secondary-light/70' : 'text-primary/55'}`}>{c.unit}</span>
                        </p>
                        <p className={`text-[16px] leading-relaxed ${i === 0 ? 'text-secondary-light/85' : 'text-primary/70'}`}>{c.text}</p>
                        {i === 0 && <NeighborsBox lang={lang} copy={w.moq.neighborsBox} />}
                      </div>
                    ))}
                  </div>
                  <p className="text-[16px] text-primary/70">
                    {w.moq.calculatorNote}{' '}
                    <Link
                      href={`/${lang}${CALCULATOR_PATHS[lang]}`}
                      className={`font-semibold text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary ${linkFocus}`}
                    >
                      {w.moq.calculatorLink} →
                    </Link>
                  </p>
                </div>
              </div>
            </section>
          </Reveal>

          {/* ── Rootstocks, beside the nursery rows ───────────────────── */}
          <Reveal>
            <section className="border-t border-primary/10 py-20 max-md:py-14">
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,25rem)] max-lsw:grid-cols-1 items-center gap-x-16 gap-y-10">
                <div className="flex flex-col gap-6">
                  <h2 className={h2}>{w.rootstocks.title}</h2>
                  <p className="max-w-[60ch] text-[17px] leading-relaxed text-primary/70 text-pretty">{w.rootstocks.intro}</p>
                  <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-primary/10">
                    <table className="w-full border-collapse text-left text-[17px] max-md:text-[16px]">
                      <thead>
                        <tr className="bg-primary/[0.04] text-[12px] uppercase tracking-[0.1em] text-primary/55">
                          <th scope="col" className="px-6 py-3.5 font-semibold max-md:px-4">{w.rootstocks.fruitHeader}</th>
                          <th scope="col" className="px-6 py-3.5 font-semibold max-md:px-4">{w.rootstocks.stockHeader}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ROOTSTOCK_FRUITS.map((slug) => {
                          const row = w.rootstocks.rows[slug];
                          return (
                            <tr key={slug} className="border-t border-primary/8 align-top">
                              <th scope="row" className="whitespace-nowrap px-6 py-4 font-heading font-bold text-primary max-md:px-4">
                                <Link
                                  href={`/${lang}/seedlings/${slug}`}
                                  className={`underline decoration-primary/25 underline-offset-4 transition-colors hover:decoration-primary ${linkFocus}`}
                                >
                                  {row.fruit}
                                </Link>
                              </th>
                              <td className="px-6 py-4 text-primary/80 max-md:px-4">{row.stocks}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[15px] text-primary/55">{w.rootstocks.note}</p>
                </div>
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl max-lsw:aspect-[16/10]">
                  <Image
                    src="/images/wholesale/seedling-rows-aerial.jpg"
                    alt={w.images.rows}
                    fill
                    sizes="(max-width: 1080px) 100vw, 400px"
                    className="object-cover"
                  />
                </div>
              </div>
            </section>
          </Reveal>

          {/* ── Season + documents ────────────────────────────────────── */}
          <Reveal>
            <section className="border-t border-primary/10 py-20 max-md:py-14">
              <div className="grid grid-cols-2 max-lsw:grid-cols-1 gap-6">
                <div className="relative min-h-[26rem] overflow-hidden rounded-3xl max-lsw:order-2 max-lsw:min-h-0 max-lsw:aspect-[16/10]">
                  <Image
                    src="/images/wholesale/dormant-seedlings-autumn.jpg"
                    alt={w.images.season}
                    fill
                    sizes="(max-width: 1080px) 100vw, 700px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-col gap-6">
                  <div className="flex flex-1 flex-col gap-5 rounded-3xl bg-white p-9 ring-1 ring-primary/10 max-md:p-7">
                    <span className="grid size-12 place-items-center rounded-2xl bg-primary/[0.07] text-primary">
                      <FiCalendar aria-hidden size={22} />
                    </span>
                    <div className="flex flex-col gap-2">
                      <h2 className="font-heading text-[26px] font-bold leading-tight tracking-[-0.02em] text-primary">{w.season.title}</h2>
                      <p className="text-[17px] leading-relaxed text-primary/70">{w.season.lead}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {[w.season.autumn, w.season.spring].map((s) => (
                        <div key={s.title} className="rounded-2xl bg-secondary-light px-5 py-4">
                          <p className="font-heading text-[19px] font-bold text-primary">{s.title}</p>
                          <p className="text-[15px] leading-snug text-primary/65">{s.text}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-[15px] leading-relaxed text-primary/60">{w.season.note}</p>
                  </div>
                  <div className="flex flex-col gap-5 rounded-3xl bg-white p-9 ring-1 ring-primary/10 max-md:p-7">
                    <span className="grid size-12 place-items-center rounded-2xl bg-primary/[0.07] text-primary">
                      <FiFileText aria-hidden size={22} />
                    </span>
                    <div className="flex flex-col gap-2">
                      <h2 className="font-heading text-[26px] font-bold leading-tight tracking-[-0.02em] text-primary">{w.documents.title}</h2>
                      <p className="text-[17px] leading-relaxed text-primary/70 text-pretty">{w.documents.body}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </Reveal>
        </div>
      </div>

      {/* ── Proof: the nursery on video, over its own warehouse ────────── */}
      <section className="relative isolate overflow-hidden py-24 max-md:py-16">
        <Image
          src="/images/wholesale/nursery-warehouse-autumn.jpg"
          alt={w.images.band}
          fill
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-primary/[0.93]" />
        <Reveal>
          <div className="mx-auto grid max-w-screen-sw grid-cols-[minmax(0,1fr)_auto] max-lsw:grid-cols-1 items-center gap-x-16 gap-y-10 px-4">
            <div className="flex max-w-[36rem] flex-col gap-5">
              <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-[#F2B263]">{w.proof.eyebrow}</p>
              <h2 className="font-heading font-bold text-white text-[clamp(1.875rem,3.6vw,2.875rem)] leading-[1.04] tracking-[-0.025em] text-balance">
                {w.proof.title}
              </h2>
              <p className="text-[18px] leading-relaxed text-white/75 text-pretty">{w.proof.text}</p>
            </div>
            <div className="grid grid-cols-2 gap-5 max-md:gap-3">
              {EXPORT_VIDEOS.map((v) => (
                <figure key={v.id} className="flex w-[230px] flex-col gap-3 max-lsw:w-full">
                  <div className="rounded-[36px] bg-white/10 p-2 ring-1 ring-white/15 backdrop-blur-sm max-md:rounded-[28px] max-md:p-1.5">
                    <VerticalYouTube id={v.id} poster={v.poster} title={t.aboutUs.ytVideos[v.titleIndex].title} />
                  </div>
                  <figcaption className="px-2 text-[14px] leading-snug text-white/70">
                    {t.aboutUs.ytVideos[v.titleIndex].title}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── How ordering works ─────────────────────────────────────────── */}
      <div className="flex justify-center px-4">
        <div className="w-full max-w-screen-sw">
          <Reveal>
            <section className="py-24 max-md:py-16">
              <h2 className={`${h2} max-w-[20ch]`}>{w.process.title}</h2>
              <ol className="mt-12 grid grid-cols-4 max-lsw:grid-cols-2 max-ssw:grid-cols-1 gap-x-8 gap-y-10 max-md:mt-9">
                {w.process.steps.map((step, i) => (
                  <li key={step.title} className="relative flex flex-col gap-3 max-ssw:flex-row max-ssw:items-start max-ssw:gap-4">
                    <div className="flex flex-row items-center gap-4 max-ssw:shrink-0">
                      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary font-heading text-[17px] font-bold text-secondary-light tabular-nums">
                        {i + 1}
                      </span>
                      {/* The line joining one step to the next, desktop only. */}
                      {i < w.process.steps.length - 1 && (
                        <span aria-hidden className="h-px flex-1 bg-primary/15 max-lsw:hidden" />
                      )}
                    </div>
                    <div className="flex flex-col gap-2 max-ssw:pt-2.5">
                      <p className="mt-2 font-heading text-[21px] font-bold leading-snug text-primary max-ssw:mt-0 max-ssw:text-[19px]">{step.title}</p>
                      <p className="text-[16px] leading-relaxed text-primary/70 text-pretty">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-14 flex flex-row flex-wrap items-center justify-between gap-6 rounded-3xl bg-secondary-light px-10 py-8 max-md:mt-10 max-md:px-6 max-md:py-6">
                <p className="max-w-[40ch] font-heading text-[22px] font-bold leading-snug tracking-[-0.015em] text-primary max-md:text-[19px]">
                  {w.processCta}
                </p>
                <a
                  href="#contact-form"
                  className="inline-flex h-[52px] items-center rounded-xl bg-[var(--color-orange-deep)] px-6 font-heading text-[16px] font-bold text-white
                             transition-[background-color,transform] duration-200 ease-[var(--ease-out-strong)] hover:-translate-y-0.5
                             hover:bg-[var(--color-orange-deep-hover)] focus-visible:outline-none focus-visible:ring-4
                             focus-visible:ring-[var(--color-orange-deep)]/30 max-ssw:w-full max-ssw:justify-center"
                >
                  {w.ctaQuote}
                </a>
              </div>
            </section>
          </Reveal>
        </div>
      </div>

      <Contact t={t} />
    </>
  );
}
