import BlogPost from '@/app/components/BlogPost'
import React from 'react'
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation';
import { getDictionary, Locale } from '../../dictionaries';
import { LOCALES } from '@/lib/locale';
import { BLOG_ROUTE_PARAMS } from '@/lib/blogPosts';
import JsonLd from '@/app/components/JsonLd';
import {
    SITE_URL,
    buildAlternatesFor,
    ogLocale,
    blogPostingSchema,
    breadcrumbSchema,
} from '@/lib/structuredData';
import blogPostsData from '@/data/blogPosts.json';

interface Params {
    params: Promise<{
        lang: Locale;
        slug: string;
    }>
}

type LocalizedField = Partial<Record<Locale, string>>;
interface BlogPostRecord {
    id: number;
    title: LocalizedField;
    text: LocalizedField;
    imageUrl?: string;
    routeSlug: Record<Locale, string>;
}

const posts = (blogPostsData.blogPosts ?? []) as BlogPostRecord[];

/**
 * Resolves a `/[lang]/blog/[slug]` segment two ways:
 *  - an exact match against that post's CURRENT slug in this language (the
 *    normal case), or
 *  - a bare numeric id ("2") that used to BE the whole URL, before slugs
 *    existed. Posts 2-7 were already indexed at `/blog/<id>`; redirecting the
 *    bare id to its current `id-slug` form keeps that indexing instead of
 *    404ing it. A post created after slugs existed (8 onward) never had a
 *    numeric-only URL, so its id never appears as a redirect target unless
 *    someone guesses it — in which case sending them to the real slug is
 *    still correct, not a regression.
 */
function resolveSlug(lang: Locale, slug: string): { post: BlogPostRecord; redirectTo: string | null } | null {
    const exact = posts.find((p) => p.routeSlug[lang] === slug);
    if (exact) return { post: exact, redirectTo: null };

    if (/^\d+$/.test(slug)) {
        const byId = posts.find((p) => String(p.id) === slug);
        if (byId) return { post: byId, redirectTo: byId.routeSlug[lang] };
    }

    return null;
}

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

// Was `false`: an id-only legacy URL has to reach the page body to be
// redirected. `true` lets Next render/redirect a param outside the prebuilt
// set at request time instead of 404ing before the page ever runs; anything
// that resolves to neither a real slug nor a legacy id still calls notFound().
export const dynamicParams = true;

export function generateStaticParams() {
    return BLOG_ROUTE_PARAMS;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
    const { lang, slug } = await params;
    const t = await getDictionary(lang);
    const resolved = resolveSlug(lang, slug);

    // An unknown slug used to render an empty page with a 200 and the
    // site-wide canonical — a soft 404 Google keeps recrawling. 404 properly.
    if (!resolved) notFound();
    if (resolved.redirectTo) permanentRedirect(`/${lang}/blog/${resolved.redirectTo}`);

    const { post } = resolved;
    const title = localized(post.title, lang) || t.seo.blog.title;
    const description = toDescription(localized(post.text, lang)) || t.seo.blog.description;
    const image = post.imageUrl
        ? `${SITE_URL}${post.imageUrl}`
        : `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`;
    const canonicalSlug = post.routeSlug[lang];
    const url = `${SITE_URL}/${lang}/blog/${canonicalSlug}`;

    return {
        title,
        description,
        alternates: buildAlternatesFor(
            lang,
            Object.fromEntries(LOCALES.map((l) => [l, `/blog/${post.routeSlug[l]}`])) as Record<Locale, string>
        ),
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
    const { slug, lang } = await params;
    const t = await getDictionary(lang);
    const resolved = resolveSlug(lang, slug);

    if (!resolved) notFound();
    if (resolved.redirectTo) permanentRedirect(`/${lang}/blog/${resolved.redirectTo}`);

    const { post } = resolved;

    const jsonLd = [
        blogPostingSchema({
            headline: localized(post.title, lang) || t.seo.blog.title,
            description: toDescription(localized(post.text, lang)),
            image: post.imageUrl
                ? `${SITE_URL}${post.imageUrl}`
                : `${SITE_URL}/images/seo/thumbnailSeedlings.jpg`,
            url: `${SITE_URL}/${lang}/blog/${post.routeSlug[lang]}`,
            inLanguage: lang,
        }),
        breadcrumbSchema([
            { name: 'Euro Duo Kalem', url: `${SITE_URL}/${lang}` },
            { name: t.footer.blog, url: `${SITE_URL}/${lang}/blog` },
            {
                name: localized(post.title, lang) || t.seo.blog.title,
                url: `${SITE_URL}/${lang}/blog/${post.routeSlug[lang]}`,
            },
        ]),
    ];

    return (
        <div className='flex justify-center px-4'>
            <div className='max-w-screen-sw  w-full '>
                <JsonLd data={jsonLd} />
                {/* BlogPost fetches by numeric id — the slug is only a routing
                    concern, the id is still the stable lookup key. */}
                <BlogPost blogId={post.id} t={t} />
            </div>
        </div>
    )
}

export default page
