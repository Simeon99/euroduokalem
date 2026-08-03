import BlogPost from '@/app/components/BlogPost'
import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation';
import { getDictionary, Locale } from '../../dictionaries';
import { LOCALES } from '@/lib/locale';
import { BLOG_POST_IDS } from '@/lib/blogPosts';
import JsonLd from '@/app/components/JsonLd';
import {
    SITE_URL,
    buildAlternates,
    ogLocale,
    blogPostingSchema,
    breadcrumbSchema,
} from '@/lib/structuredData';
import blogPostsData from '@/data/blogPosts.json';

interface Params {
    params: Promise<{
        lang: Locale;
        blogId: number;
    }>
}

type LocalizedField = Partial<Record<Locale, string>>;
interface BlogPostRecord {
    id: number;
    title: LocalizedField;
    text: LocalizedField;
    imageUrl?: string;
}

const posts = (blogPostsData.blogPosts ?? []) as BlogPostRecord[];

const findPost = (blogId: number | string) =>
    posts.find((p) => String(p.id) === String(blogId));

const localized = (field: LocalizedField | undefined, lang: Locale) =>
    field?.[lang] ?? field?.en ?? '';

/** Strip markdown/HTML noise and clamp to a meta-description length. */
const toDescription = (raw: string) => {
    const clean = raw
        .replace(/[#*_>`~]/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
    return clean.length > 160 ? `${clean.slice(0, 157).trimEnd()}…` : clean;
};

export const dynamicParams = false;

export function generateStaticParams() {
    return LOCALES.flatMap((lang) =>
        BLOG_POST_IDS.map((blogId) => ({ lang, blogId: String(blogId) }))
    );
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
    const { lang, blogId } = await params;
    const t = await getDictionary(lang);
    const post = findPost(blogId);

    // An unknown id used to render an empty page with a 200 and the site-wide
    // canonical — a soft 404 Google keeps recrawling. 404 properly instead.
    if (!post) notFound();

    const title = localized(post.title, lang) || t.seo.blog.title;
    const description = toDescription(localized(post.text, lang)) || t.seo.blog.description;
    const image = post.imageUrl
        ? `${SITE_URL}${post.imageUrl}`
        : `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`;
    const url = `${SITE_URL}/${lang}/blog/${post.id}`;

    return {
        title,
        description,
        alternates: buildAlternates(lang, `/blog/${post.id}`),
        openGraph: {
            title,
            description,
            locale: ogLocale(lang),
            url,
            type: 'article',
            siteName: 'Euro Duo Kalem',
            images: [{ url: image, width: 1200, height: 630, alt: title }],
        },
    };
}

const page = async ({ params }: Params) => {
    const { blogId, lang } = await params;
    const t = await getDictionary(lang);
    const post = findPost(blogId);

    if (!post) notFound();

    const jsonLd = [
        blogPostingSchema({
            headline: localized(post.title, lang) || t.seo.blog.title,
            description: toDescription(localized(post.text, lang)),
            image: post.imageUrl
                ? `${SITE_URL}${post.imageUrl}`
                : `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
            url: `${SITE_URL}/${lang}/blog/${post.id}`,
            inLanguage: lang,
        }),
        breadcrumbSchema([
            { name: 'Euro Duo Kalem', url: `${SITE_URL}/${lang}` },
            { name: t.footer.blog, url: `${SITE_URL}/${lang}/blog` },
            {
                name: localized(post.title, lang) || t.seo.blog.title,
                url: `${SITE_URL}/${lang}/blog/${post.id}`,
            },
        ]),
    ];

    return (
        <div className='flex justify-center px-4'>
            <div className='max-w-screen-sw  w-full '>
                <JsonLd data={jsonLd} />
                <BlogPost blogId={blogId} t={t} />
            </div>
        </div>
    )
}

export default page
