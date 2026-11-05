'use client';

import Image from 'next/image';
import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LuAward } from 'react-icons/lu';
import { IoIosArrowDown } from 'react-icons/io';
import { Translation } from '../[lang]/dictionaries';
import { formatTextWithBreaks } from './ui/SplitText';
import Button from './ui/Button';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useLoadingBar } from 'react-top-loading-bar';
import { useNavbar } from '../context/NavbarContext';

type Props = {
    t: Translation;
    images?: string[];
    cycleMs?: number; // default 10000ms
};

const Landing: React.FC<Props> = ({ t, images, cycleMs = 10000 }) => {
    const params = useParams();
    const lang = (params?.lang as string) || 'en';
    const router = useRouter();
    const { scrollTo } = useNavbar();
    const pathname = usePathname();
    const prefersReducedMotion = useReducedMotion();

    const { start, complete } = useLoadingBar({ color: 'orange', height: 2 });

    const handleClick = () => {
        start();
        setTimeout(() => {
            router.push(`/${lang}/seedlings`);
            complete();
        }, 300);
    };

    // finalize image set
    const slides = useMemo(
        () =>
            images && images.length > 0
                ? images
                : [
                    '/images/home/hero seedlongs euro duo kalem.png',
                    '/images/home/Cherry seedlings.png',
                    '/images/home/Seedlings hero edk.png',
                ],
        [images]
    );

    // slideshow index (like HomeMessage)
    const [index, setIndex] = useState(0);
    useEffect(() => {
        if (slides.length <= 1) return;
        const id = setInterval(() => {
            setIndex((i) => (i + 1) % slides.length);
        }, cycleMs);
        return () => clearInterval(id);
    }, [slides.length, cycleMs]);

    const handleScroll = (section: string) => {
        if (pathname === `/${lang}`) {
            scrollTo(section);
        } else {
            router.push(`/?scrollTo=${section}`);
        }
    };

    return (
        <section
            className="relative w-full h-full -mt-[69.35px] overflow-hidden"
            aria-label="Hero section"
            // Branded backdrop: shown from the very first paint so the hero is a
            // deep-green gradient (not a white blank) while the photo decodes.
            style={{ background: 'linear-gradient(155deg, #15563A 0%, #0E3A27 45%, #06180F 100%)' }}
        >
            {/* BACKDROP: stack all images and cross-fade */}
            <div className="absolute inset-0">
                <div className="relative w-full h-full">
                    {slides.map((src, i) => (
                        <div
                            key={src}
                            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out
          ${i === index ? 'opacity-100' : 'opacity-0'}`}
                        >
                            <Image
                                src={src}
                                alt=""
                                fill
                                sizes="(max-width: 640px) 120vw, (max-width: 1024px) 110vw, 100vw"
                                quality={95}
                                priority={i === 0 || i === index}
                                {...(i === index ? { loading: 'eager', fetchPriority: 'high' } : {})}
                                className={`object-cover transform transition-transform duration-[10000ms] ease-linear
    ${i === index ? 'scale-105' : 'scale-100'}`}
                                style={{ willChange: 'transform' }}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* OVERLAYS */}
            {/* top scrim keeps the glass navbar legible over bright photos */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 [box-shadow:_inset_0_0_200px_rgba(0,0,0,0.5)]"
            />

            {/* CONTENT
                Every vertical measurement here is viewport-height-relative. The
                hero is locked to 100dvh with `overflow-hidden`, so anything the
                content column cannot fit is not scrolled — it is silently cut
                off the top, behind the navbar. Sizing on width alone (which is
                what `6vw` type did) meant a 1366x640 laptop got the same 76px
                headline as a 1440x900 desktop and lost 141px of content in
                Russian. Scale on the SHORTER dimension instead. */}
            <div className="relative z-10 mx-auto flex h-full max-w-screen-2xl items-end">
                <div className="w-full px-6 lg:px-10 pb-[clamp(2rem,7vh,6rem)] flex flex-col items-end gap-[clamp(0.75rem,2.2vh,1.25rem)]">
                    {/* Anniversary badge (eyebrow) */}
                    <div
                        className="inline-flex items-center gap-3 rounded-full border bg-black/35 backdrop-blur-md pl-2 pr-5 py-2 shadow-lg"
                        style={{ borderColor: 'rgba(216, 178, 96, 0.45)' }}
                    >
                        <span className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-gold text-primary">
                            <LuAward size={20} />
                        </span>
                        <div className="flex flex-col">
                            <p className="text-white text-sm sm:text-base leading-snug text-right text-balance">
                                <span className="font-bold text-gold">{formatTextWithBreaks(t.home.anniversary)}</span>{' '}
                                {formatTextWithBreaks(t.home.anniversaryMess)}
                            </p>
                            <p className="text-white/60 text-xs sm:text-sm leading-snug text-right text-balance">
                                {t.home.treesShipped}
                            </p>
                        </div>
                    </div>

                    {/* The hard `\n` breaks in the dictionary were tuned to
                        English's three-line shape and were never actually
                        honoured: `16ch` re-wrapped them anyway, so EN rendered 4
                        lines and RU 5. Balancing beats authored breaks here
                        because the right shape differs per language AND per
                        viewport — let the browser pick, within a measure. */}
                    <h1
                        className="font-heading tracking-tight text-right text-balance text-secondary-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]
                       text-[clamp(34px,min(5.4vw,8vh),72px)] leading-[1.05] max-w-[18ch]"
                    >
                        {t.home.title.replace(/\s*\n\s*/g, ' ')}
                    </h1>

                    {/* Hidden below 520px of viewport height (landscape phones,
                        very short desktop windows) — at that point it is the
                        difference between a headline that fits and one that is
                        cut in half. */}
                    <p className="max-w-[46ch] text-right text-balance text-secondary-light/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]
                       text-[clamp(14px,1.8vh,18px)] leading-snug [@media(max-height:520px)]:hidden">
                        {t.home.heroDescription}
                    </p>

                    <div className="flex justify-end gap-4">
                        <Button
                            label={t.home.priceListBtn}
                            onClick={() => {
                                handleScroll('contact');
                            }}
                            aria-label={t.home.priceListBtn}
                        />
                        <Button
                            label={t.home.browseVarietiesBtn}
                            onClick={handleClick}
                            aria-label={t.home.browseVarietiesBtn}
                            variant="ghost"
                        />
                    </div>
                </div>
            </div>

            {/* Scroll cue (desktop only, subtle) */}
            <motion.div
                aria-hidden
                className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-white/60 max-md:hidden"
                animate={prefersReducedMotion ? { opacity: 0.6 } : { opacity: [0.35, 0.85, 0.35], y: [0, 8, 0] }}
                transition={prefersReducedMotion ? undefined : { duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
                <IoIosArrowDown size={30} />
            </motion.div>

            {/* GRAIN */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay"
                style={{
                    backgroundImage:
                        'url("data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27300%27 height=%27300%27 viewBox=%270 0 300 300%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.9%27 numOctaves=%272%27 stitchTiles=%27stitch%27/%3E%3CfeColorMatrix type=%27saturate%27 values=%270%27/%3E%3C/filter%3E%3Crect width=%27300%27 height=%27300%27 filter=%27url(%23n)%27 opacity=%270.35%27/%3E%3C/svg%3E")',
                    backgroundSize: '300px 300px',
                }}
            />
        </section>
    );
};

export default Landing;
