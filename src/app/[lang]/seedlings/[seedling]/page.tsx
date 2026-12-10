import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Seedling from '@/app/components/Seedling';
import SeedlingSuggested from '@/app/components/SeedlingSuggested';
import SeedlingInquireModal from '@/app/components/SeedlingInquireModal';
import { getDictionary, Locale } from '../../dictionaries';
import JsonLd from '@/app/components/JsonLd';
import {
  SITE_URL,
  buildAlternates,
  ogLocale,
  breadcrumbSchema,
  seedlingCatalogSchema,
} from '@/lib/structuredData';
import { LOCALES, plural } from '@/lib/locale';
import { SEEDLING_SLUGS, getSeedlingBySlug, getSuggestedFor } from '@/lib/seedlings';
import {
  getFruitDetail,
  getGrapevineRosesDetail,
  isGrapevineOrRoses,
} from '@/lib/seedlingDetail';

interface PageProps {
  params: Promise<{
    lang: Locale;
    seedling: string;
  }>;
}

// Same canonical host as everything else — a non-www image URL here meant
// `Product.image` and `og:image` pointed at a host that redirects.
const fruitImages: Record<SeedlingKey, string> = {
    apple: `${SITE_URL}/images/seedlings/apple.jpg`,
    pear: `${SITE_URL}/images/seedlings/pear.jpg`,
    plum: `${SITE_URL}/images/seedlings/plum.jpg`,
    'sweet-cherry': `${SITE_URL}/images/seedlings/sweet-cherry.jpg`,
    'sour-cherry': `${SITE_URL}/images/seedlings/sour-cherry.jpg`,
    apricot: `${SITE_URL}/images/seedlings/apricot.jpg`,
    peach: `${SITE_URL}/images/seedlings/peach.webp`,
    'columnar-apple': `${SITE_URL}/images/seedlings/columnar-apple.jpg`,
    quince: `${SITE_URL}/images/seedlings/quince.jpg`,
    medlar: `${SITE_URL}/images/seedlings/medlar.jpg`,
    nectarine: `${SITE_URL}/images/seedlings/nectarine.jpg`,
    hazelnut: `${SITE_URL}/images/seedlings/hazelnut.jpg`,
    walnut: `${SITE_URL}/images/seedlings/walnut.jpg`,
    grapevine: `${SITE_URL}/images/seedlings/purple.jpg`,
    gooseberry: `${SITE_URL}/images/seedlings/gooseberry.jpg`,
    currant: `${SITE_URL}/images/seedlings/currant.jpg`,
    blackberry: `${SITE_URL}/images/seedlings/berry.jpg`,
    raspberry: `${SITE_URL}/images/seedlings/raspberry.jpg`,
    roses: `${SITE_URL}/images/seedlings/roses.jpg`,
  };

type SeedlingKey =
  | 'apple'
  | 'pear'
  | 'plum'
  | 'sweet-cherry'
  | 'sour-cherry'
  | 'apricot'
  | 'peach'
  | 'columnar-apple'
  | 'quince'
  | 'medlar'
  | 'nectarine'
  | 'hazelnut'
  | 'walnut'
  | 'grapevine'
  | 'gooseberry'
  | 'currant'
  | 'blackberry'
  | 'raspberry'
  | 'roses';

/**
 * Every slug is known at build time, so all 19 × 3 pages are prerendered and an
 * unknown slug 404s instead of being rendered on demand.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((lang) =>
    SEEDLING_SLUGS.map((seedling) => ({ lang, seedling }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale; seedling: string }> }) {
   const { lang, seedling } = await params;
  const t = await getDictionary(lang);
  const fruitName = seedling as SeedlingKey;
  const meta = t.seo.seedling[fruitName];

  // Unknown slug: 404 rather than throwing on `meta.title` (a 500) or serving a
  // titleless 200 that Google logs as a soft 404.
  if (!meta) notFound();

  const selectedImage = fruitImages[fruitName];

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    alternates: buildAlternates(lang, `/seedlings/${seedling}`),
    openGraph: {
      title: meta.openGraph.title,
      description: meta.openGraph.description,
      locale: ogLocale(lang),
      url: `${SITE_URL}/${lang}/seedlings/${seedling}`,
      type: 'website',
      siteName: 'Euro Duo Kalem',
      images: [
        {
          url: selectedImage,
          width: 1200,
          height: 630,
          alt: meta.title,
        },
      ],
    }
  };
}

export default async function FruitPage({ params }: PageProps) {
  const { lang, seedling } = await params;
  const t = await getDictionary(lang);

  const fruitName = seedling as SeedlingKey;
  const meta = t.seo.seedling[fruitName];

  if (!meta) notFound();

  const canonical = `${SITE_URL}/${lang}/seedlings/${seedling}`;

  const jsonLd = [
    seedlingCatalogSchema({
      name: meta.title,
      description: meta.description,
      image: fruitImages[fruitName],
      url: canonical,
      category: 'Fruit tree seedlings',
    }),
    breadcrumbSchema([
      { name: 'Euro Duo Kalem', url: `${SITE_URL}/${lang}` },
      { name: t.footer.seedlings, url: `${SITE_URL}/${lang}/seedlings` },
      { name: meta.title, url: canonical },
    ]),
  ];

  // The variety data is loaded here rather than fetched from inside the client
  // tree. It is the page's actual content — heading, first photo, first body
  // copy — so it belongs in the initial HTML instead of appearing a moment
  // after the page paints.
  const vine = isGrapevineOrRoses(seedling);
  const fruitData = vine ? null : getFruitDetail(lang, seedling);
  const grapevineRosesData = vine ? getGrapevineRosesDetail(lang, seedling) : null;

  if (!fruitData && !grapevineRosesData) notFound();

  const title = fruitData?.title ?? grapevineRosesData?.title ?? meta.title;
  // The H1 used to be just the fruit name ("Apple", "Яблоко"), with no
  // commercial term in it. The localized SEO title already leads with one
  // ("Apple seedlings", "Саженцы яблони"), so the H1 takes that head.
  const heading = meta.title.split(' - ')[0].trim() || title;
  const varieties = getSeedlingBySlug(lang, seedling)?.varieties;

  // Rendered here rather than inside <Seedling>: these are the only links from
  // one seedling to another and they have to be in the initial HTML.
  const suggested = getSuggestedFor(lang, seedling);

  return (
    <div className="flex justify-center px-4">
      <div className="max-w-screen-sw w-full">
        <JsonLd data={jsonLd} />

        {/* The visible counterpart to the BreadcrumbList above — the page had
            no way back to the catalog except the browser's back button. */}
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
            <li aria-hidden className="text-primary/30">/</li>
            <li>
              <Link
                href={`/${lang}/seedlings`}
                className="rounded-sm transition-colors duration-200 ease-[var(--ease-out-strong)]
                           hover:text-primary focus-visible:outline-none focus-visible:ring-2
                           focus-visible:ring-primary/40 focus-visible:ring-offset-2
                           focus-visible:ring-offset-[var(--background)]"
              >
                {t.footer.seedlings}
              </Link>
            </li>
            <li aria-hidden className="text-primary/30">/</li>
            <li aria-current="page" className="text-primary">{title}</li>
          </ol>
        </nav>

        <header className="pt-7 pb-12 max-md:pb-9">
          <h1 className="font-heading font-bold text-primary text-[clamp(2.5rem,7vw,5rem)] leading-[0.95] tracking-[-0.035em] text-balance">
            {heading}
          </h1>

          <div className="mt-7 flex flex-row max-msw:flex-col items-center max-msw:items-start justify-between gap-x-16 gap-y-6">
            <p className="max-w-[62ch] text-[19px] max-md:text-[17px] leading-relaxed text-primary/75">
              {meta.description}
            </p>

            {/* Variety count and the inquire button are both secondary meta
                next to the description, not a competing headline action — so
                they sit together on one side instead of the button getting a
                full-width row (and the CTA weight) of its own. */}
            <div className="flex flex-col items-end max-msw:items-start gap-4 shrink-0">
              {varieties ? (
                <p className="flex flex-row items-baseline gap-2.5">
                  {/* No `tabular-nums` here, unlike the catalog: that number is
                      static, and Space Grotesk's tabular "1" sits cramped against
                      its neighbour. Proportional figures space it properly. */}
                  <span className="font-heading font-bold text-primary text-2xl">
                    {varieties}
                  </span>
                  <span className="text-[15px] text-primary/70">
                    {plural(lang, varieties, t.seedling.varietyCount)}
                  </span>
                </p>
              ) : null}
              <SeedlingInquireModal t={t} seedlingName={title} />
            </div>
          </div>
        </header>

        <Seedling
          t={t}
          fruitData={fruitData}
          grapevineRosesData={grapevineRosesData}
        />

        <section className="mt-24 max-md:mt-16 border-t border-primary/10 pt-14 max-md:pt-10 pb-24 max-md:pb-16">
          <h2 className="font-heading font-bold text-primary text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-balance">
            {t.seedling.suggested}
          </h2>
          <div className="mt-8">
            <SeedlingSuggested suggested={suggested} lang={lang} t={t} />
          </div>
        </section>
      </div>
    </div>
  );
}
