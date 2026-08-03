import React from 'react'
import { getDictionary, Locale } from '../dictionaries';
import Seedlings from '@/app/components/Seedlings';
import SeedlingsFooter from '@/app/components/SeedlingsFooter';
import CalculatorCta from '@/app/components/CalculatorCta';
import { SITE_URL, buildAlternates, ogLocale } from '@/lib/structuredData';
import { getSeedlings } from '@/lib/seedlings';
import { LOCALES } from '@/lib/locale';

interface PageProps {
    params: Promise<{
        lang: Locale;
    }>;
}



export async function generateMetadata({ params }: PageProps) {

    const { lang } = await params;
    const t = await getDictionary(lang);

    return {
        title: t.seo.seedlings.title,
        description: t.seo.seedlings.description,
        keywords: t.seo.seedlings.keywords,
        alternates: buildAlternates(lang, '/seedlings'),
        openGraph: {
            title: t.seo.seedlings.title,
            description: t.seo.seedlings.description,
            locale: ogLocale(lang),
            url: `${SITE_URL}/${lang}/seedlings`,
            type: 'website',
            siteName: 'Euro Duo Kalem',
            images: [
                {
                    url: `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
                    secureUrl: `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
                    width: 1200,
                    height: 630,
                    alt: t.seo.seedlings.title,
                },
            ],
        },
    };
}

export function generateStaticParams() {
    return LOCALES.map((lang) => ({ lang }));
}

const page = async ({ params }: PageProps) => {


    const { lang } = await params;
    const t = await getDictionary(lang);

    // Read on the server so the catalog grid — and every link to a seedling
    // detail page — is in the initial HTML. Fetching this in an effect left the
    // crawler with a page of skeletons and no path to the 19 detail pages.
    const seedlings = getSeedlings(lang);

    return (
        <div className='flex justify-center px-4'>
            <div className='max-w-screen-sw  w-full '>
                <Seedlings lang={lang} t={t} initialSeedlings={seedlings} />

                {/* Placed here because this is where someone is already deciding
                    what and how much to plant. */}
                <div className='mb-20 max-md:mb-14'>
                    <CalculatorCta t={t} lang={lang} />
                </div>

                <SeedlingsFooter t={t} />
            </div>
        </div>
    )
}

export default page