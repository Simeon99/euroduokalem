import BlogPostsHeading from '@/app/components/BlogPostsHeading'
import React from 'react'
import { getDictionary, Locale } from '../dictionaries';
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
        title: t.seo.blog.title,
        description: t.seo.blog.description,
        keywords: t.seo.blog.keywords,
        alternates: buildAlternates(lang, '/blog'),
        openGraph: {
            title: t.seo.blog.title,
            description: t.seo.blog.description,
            locale: ogLocale(lang),
            url: `${SITE_URL}/${lang}/blog`,
            type: 'website',
            siteName: 'Euro Duo Kalem',
            images: [
                {
                    url: `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
                    secureUrl: `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
                    width: 1200,
                    height: 630,
                    alt: t.seo.blog.title,
                },
            ],
        },
    };
}

const page = async ({ params }: PageProps) => {

    const { lang } = await params;
    const t = await getDictionary(lang);

    return (
        <BlogPostsHeading t={t} />
    )
}

export default page