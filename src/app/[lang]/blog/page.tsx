import BlogPostsHeading from '@/app/components/BlogPostsHeading'
import React from 'react'
import { getDictionary, Locale } from '../dictionaries';
import { SITE_URL, buildAlternates, ogLocale } from '@/lib/structuredData';
import { getBlogPosts, BLOG_POST_IDS } from '@/lib/blogPosts';
import { LOCALES } from '@/lib/locale';

/** Matches the client-side "show more" page size in BlogPostsHeading. */
const PAGE_SIZE = 7;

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

export function generateStaticParams() {
    return LOCALES.map((lang) => ({ lang }));
}

const page = async ({ params }: PageProps) => {

    const { lang } = await params;
    const t = await getDictionary(lang);

    // First page of posts is server-rendered so /blog ships real links to every
    // post; "show more" keeps paginating from the API on the client.
    const initialPosts = getBlogPosts(lang, 0, PAGE_SIZE);
    const hasMore = BLOG_POST_IDS.length > PAGE_SIZE;

    return (
        <BlogPostsHeading t={t} initialPosts={initialPosts} initialHasMore={hasMore} />
    )
}

export default page