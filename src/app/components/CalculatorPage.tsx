import Link from 'next/link';
import PlantingCalculator from './PlantingCalculator';
import JsonLd from './JsonLd';
import { getDictionary, type Locale } from '../[lang]/dictionaries';
import {
  SITE_URL,
  breadcrumbSchema,
  buildAlternatesFor,
  ogLocale,
} from '@/lib/structuredData';
import { CALCULATOR_PATHS, getCalculatorSpecies } from '@/lib/plantingCalculator';

/**
 * The calculator page, shared by all three localized routes.
 *
 * `/sr/kalkulator-sadnica`, `/en/planting-calculator` and
 * `/ru/kalkulyator-sazhentsev` are three separate route folders — App Router
 * folder names are literal strings — but they render this one module, and each
 * route restricts itself to its own locale so the other two 404 rather than
 * serving a duplicate.
 */

export async function calculatorMetadata(lang: Locale) {
  const t = await getDictionary(lang);
  const meta = t.seo.calculator;
  const url = `${SITE_URL}/${lang}${CALCULATOR_PATHS[lang]}`;

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    alternates: buildAlternatesFor(lang, CALCULATOR_PATHS),
    openGraph: {
      title: meta.title,
      description: meta.description,
      locale: ogLocale(lang),
      url,
      type: 'website',
      siteName: 'Euro Duo Kalem',
      images: [
        {
          url: `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
          secureUrl: `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
          width: 1200,
          height: 630,
          alt: meta.title,
        },
      ],
    },
  };
}

export default async function CalculatorPage({ lang }: { lang: Locale }) {
  const t = await getDictionary(lang);
  const c = t.calculator;

  // Built on the server, so all 19 species and 171 variety names are in the
  // initial HTML rather than appearing after hydration.
  const species = getCalculatorSpecies(lang);
  const url = `${SITE_URL}/${lang}${CALCULATOR_PATHS[lang]}`;

  const jsonLd = [
    breadcrumbSchema([
      { name: 'Euro Duo Kalem', url: `${SITE_URL}/${lang}` },
      { name: c.title, url },
    ]),
  ];

  return (
    <div className="flex justify-center px-4">
      <div className="max-w-screen-sw w-full">
        <JsonLd data={jsonLd} />

        <nav aria-label={t.seedling.breadcrumb} className="pt-10 max-md:pt-7">
          <ol className="flex flex-row flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] text-primary/60">
            <li>
              <Link
                href={`/${lang}`}
                className="rounded-sm transition-colors duration-200 ease-[var(--ease-out-strong)]
                           hover:text-primary focus-visible:outline-none focus-visible:ring-2
                           focus-visible:ring-primary/40 focus-visible:ring-offset-2
                           focus-visible:ring-offset-[var(--background)]"
              >
                {t.seedling.home}
              </Link>
            </li>
            <li aria-hidden className="text-primary/30">
              /
            </li>
            <li aria-current="page" className="text-primary">
              {c.title}
            </li>
          </ol>
        </nav>

        <header className="pt-7 pb-10 max-md:pb-8">
          <h1 className="font-heading font-bold text-primary text-[clamp(2.25rem,6vw,4rem)] leading-[0.98] tracking-[-0.03em] text-balance">
            {c.title}
          </h1>
          <p className="mt-5 max-w-[62ch] text-[19px] max-md:text-[17px] leading-relaxed text-primary/75">
            {c.lead}
          </p>
        </header>

        <PlantingCalculator t={t} lang={lang} species={species} />

        {/* The explanatory copy is server-rendered plain HTML from the
            dictionary — the same pattern `SeedlingsPath` uses. It is our own
            content, not user input. */}
        <section className="mt-20 max-md:mt-14 border-t border-primary/10 pt-14 max-md:pt-10 pb-24 max-md:pb-16">
          <div className="grid grid-cols-[minmax(0,18rem)_minmax(0,1fr)] max-lsw:grid-cols-1 gap-x-16 gap-y-7">
            <h2 className="font-heading font-bold text-primary text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-balance">
              {c.howTitle}
            </h2>
            <div
              className="flex max-w-[70ch] flex-col gap-5 text-[18px] max-md:text-[17px] leading-relaxed
                         text-primary/75 text-pretty [&_strong]:font-heading [&_strong]:font-bold
                         [&_strong]:text-primary"
              dangerouslySetInnerHTML={{ __html: c.howBody }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
