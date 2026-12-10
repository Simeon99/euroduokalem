'use client'

import React, { useState } from 'react'
import Button from './ui/Button'
import Image from 'next/image'
import Link from 'next/link'
import BlogPosts from './BlogPosts'
import { useParams } from 'next/navigation'
import { IBlogPost } from '@/lib/blogPosts'
import { Translation } from '../[lang]/dictionaries'

const limit = 7;

/**
 * The first page of posts comes from the server so `/blog` ships real links to
 * every post in the initial HTML; "show more" pages the rest in from the API.
 */
const BlogPostsHeading = ({ t, initialPosts, initialHasMore }: {
    t: Translation,
    initialPosts: IBlogPost[],
    initialHasMore: boolean,
}) => {

    const params = useParams();
    const lang = params?.lang as string;

    const [posts, setPosts] = useState<IBlogPost[]>(
        () => initialPosts.filter(p => p?.primary !== true)
    );
    const [primaryPost, setPrimaryPost] = useState<IBlogPost | undefined>(
        () => initialPosts.find(p => p?.primary === true)
    );
    const [offset, setOffset] = useState(initialPosts.length);
    const [hasMore, setHasMore] = useState(initialHasMore);
    const [loading, setLoading] = useState<boolean>(false);

    const fetchPosts = async () => {
        setLoading(true)
        const res = await fetch(`/api/blogPosts?lang=${lang}&offset=${offset}&limit=${limit}`);
        const newPosts: IBlogPost[] = await res.json();

        if (newPosts.length < limit) setHasMore(false);

        const primary = newPosts.find(p => p?.primary === true);
        const filtered = newPosts.filter(p => p?.primary !== true);

        if (primary) setPrimaryPost(primary);
        setPosts((prev) => [...prev, ...filtered]);

        setOffset((prev) => prev + limit);
        setLoading(false)
    };


    return (
        <>
            <div className='w-full relative -mt-[69.35px] top-0'>
                <div className='bg-secondary h-full pb-16 relative'>
                    <div className='flex  top-36 justify-center px-4  pt-36'>
                        <div className='max-w-screen-sw  w-full flex flex-row max-lsw:flex-col gap-8 justify-between'>
                            <div className='w-1/2 max-lsw:w-full  flex flex-col gap-8'>
                                {/* The page's H1 is the section name; the featured
                                    post's title used to be the H1, so the blog index
                                    looked like a page about that one article. */}
                                <h1 className='text-[13px] font-medium uppercase tracking-[0.14em] text-primary/60'>
                                    {t.blog.pageTitle}
                                </h1>
                                <h2 className='font-heading text-6xl text-primary  max-lsw:text-5xl max-md:text-4xl font-bold line'>
                                    {primaryPost?.title}
                                </h2>
                                <div>
                                    {/* A real anchor, not router.push: this is the only
                                        link to the featured post and a crawler has to
                                        see it in the HTML. */}
                                    {primaryPost?.routeSlug !== undefined && (
                                        <Link
                                            href={`/${lang}/blog/${primaryPost.routeSlug}`}
                                            className='inline-block px-10 max-xsw:px-4 py-4 rounded-xl text-xl font-semibold
                                                       text-[var(--color-primary)] border border-[var(--color-primary)]
                                                       transition-all duration-300 active:scale-95 hover:-translate-y-0.5 hover:shadow-lg
                                                       hover:bg-[var(--color-primary)] hover:text-[var(--color-secondary-light)]
                                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                                                       focus-visible:ring-[var(--color-orange-deep)]'
                                        >
                                            {t.blog.button}
                                        </Link>
                                    )}
                                </div>

                            </div>
                            <div className='relative w-1/2 max-lsw:hidden h-[400px]'>
                                {
                                    primaryPost?.imageUrl &&
                                    <Image
                                        src={primaryPost?.imageUrl}
                                        alt={primaryPost?.title ?? 'Image'}
                                        fill
                                        className="object-cover rounded-2xl"
                                    />
                                }
                            </div>
                            <div className='w-full lsw:hidden '>
                                {
                                    primaryPost?.imageUrl &&
                                    <Image
                                        src={primaryPost?.imageUrl}
                                        alt={primaryPost.title?? 'Image'}
                                        width={600}
                                        height={400}
                                        className="rounded-2xl object-cover w-full h-auto"
                                    />
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <BlogPosts blogPosts={posts} t={t} />
            <div className='flex flex-col items-center pb-36'>
                {hasMore && (
                    <Button onClick={fetchPosts} label={t.blog.showMore} isLoading={loading} />
                )}
            </div>
        </>
    )
}

export default BlogPostsHeading