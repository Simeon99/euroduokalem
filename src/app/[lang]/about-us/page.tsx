import React from 'react'
import { getDictionary, Locale } from '../dictionaries';
import About from '@/app/components/About';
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
        title: t.seo.about.title,
        description: t.seo.about.description,
        keywords: t.seo.about.keywords,
        alternates: buildAlternates(lang, '/about-us'),
        openGraph: {
            title: t.seo.about.title,
            description: t.seo.about.description,
            locale: ogLocale(lang),
            url: `${SITE_URL}/${lang}/about-us`,
            type: 'website',
            siteName: 'Euro Duo Kalem',
            images: [
                {
                    url: `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
                    secureUrl: `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
                    width: 1200,
                    height: 630,
                    alt: t.seo.about.title,
                },
            ],
        },
    };
}

const page = async ({ params }: PageProps) => {

    const { lang } = await params;
    const t = await getDictionary(lang);

    return (
        <div className=''>
            <About t={t} lang={lang} />
        </div>
    )
}

export default page