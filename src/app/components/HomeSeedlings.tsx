import Image from 'next/image';
import Link from 'next/link';
import { FiArrowRight, FiCheck } from 'react-icons/fi';
import { Translation } from '../[lang]/dictionaries';
import type { Lang } from '@/lib/locale';

/**
 * "Why our seedlings", set like a spec sheet: the heading across the top,
 * then the photo beside a two-column list (point | what it means), ruled
 * between rows, each point marked with a plain check. No eyebrow, lead or
 * numbering — they read as template decoration, and numbers implied an order
 * these points do not have.
 *
 * A server component: the CTA is a real link to the catalog, present in the
 * initial HTML for crawlers.
 */
const HomeSeedlings = ({ t, lang }: { t: Translation; lang: Lang }) => {
    return (
        <section aria-labelledby='home-seedlings-title' className='bg-secondary px-4 py-[140px] max-md:py-[72px]'>
            <div className='mx-auto flex w-full max-w-screen-sw flex-col gap-14 max-md:gap-9'>
                <h2 id='home-seedlings-title' className='section-heading'>
                    {t.home.seedlingsTitle}
                </h2>

                <div className='grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-x-16 gap-y-10 max-lsw:grid-cols-1'>
                    <div className='relative aspect-[4/5] w-full overflow-hidden rounded-2xl max-lsw:aspect-[16/10] max-md:aspect-[4/3]'>
                        <Image
                            src='/images/home/seedling.png'
                            alt={t.home.seedlingPhotoAlt}
                            fill
                            sizes='(max-width: 1080px) 100vw, 40vw'
                            className='object-cover'
                        />
                    </div>

                    <div className='flex flex-col gap-10'>
                        <dl className='border-b border-primary/20'>
                            {t.home.seedlings.map((item) => (
                                <div
                                    key={item.title}
                                    className='grid grid-cols-[minmax(0,14rem)_minmax(0,1fr)] gap-x-10 gap-y-1.5 border-t border-primary/20 py-6
                                               max-ssw:grid-cols-1 max-ssw:py-5'
                                >
                                    <dt className='flex items-start gap-3 font-heading text-[19px] font-bold leading-snug text-primary'>
                                        <FiCheck
                                            aria-hidden
                                            strokeWidth={3}
                                            className='mt-[0.2em] h-[1.05em] w-[1.05em] shrink-0 text-[var(--color-orange-deep)]'
                                        />
                                        {item.title}
                                    </dt>
                                    <dd className='text-[16px] leading-relaxed text-primary/75 text-pretty max-ssw:pl-[calc(1.05em*19/16+0.75rem)]'>
                                        {item.text}
                                    </dd>
                                </div>
                            ))}
                        </dl>

                        <Link
                            href={`/${lang}/seedlings`}
                            className='group inline-flex w-fit max-xsw:w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-7 py-4
                                       font-heading text-lg font-bold text-secondary-light
                                       transition-[transform,background-color] duration-200 ease-[var(--ease-out-strong)]
                                       hover:-translate-y-0.5 hover:bg-[#164d35] active:translate-y-0 active:scale-[0.98]
                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-secondary'
                        >
                            {t.home.browseVarietiesBtn}
                            <FiArrowRight
                                aria-hidden
                                className='transition-transform duration-200 ease-[var(--ease-out-strong)] group-hover:translate-x-1'
                            />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HomeSeedlings;
