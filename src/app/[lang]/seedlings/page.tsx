import React from 'react'
import { getDictionary, Locale } from '../dictionaries';
import Seedlings from '@/app/components/Seedlings';
import SeedlingsFooter from '@/app/components/SeedlingsFooter';
import { SITE_URL, buildAlternates, ogLocale } from '@/lib/structuredData';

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

const page = async ({ params }: PageProps) => {


    const { lang } = await params;
    const t = await getDictionary(lang);

    return (
        <div className='flex justify-center px-4'>
            <div className='max-w-screen-sw  w-full '>
                <Seedlings lang={lang} t={t} />
                <SeedlingsFooter t={t} />
            </div>
        </div>
    )
}

export default page