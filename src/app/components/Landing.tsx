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
import { CountUp } from './ui/CoundUp';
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

    // Serbian is written in both scripts; sr-RS formats compact numbers in
    // Cyrillic ("4 мил."). sr-Latn keeps the site's Latin script ("4 mil.").
    const numberLocale = lang === 'sr' ? 'sr-Latn' : lang === 'ru' ? 'ru-RU' : 'en';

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
                    '/images/home/landing-photo.jpg',
                    '/images/home/vinograd-landing.jpg',
                    '/images/home/landing-image1.jpeg',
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

    const stats = [
        { k: t.home?.stats?.varieties ?? 'Varieties', to: 150, suffix: '+' },
        { k: t.home?.stats?.trees ?? 'Trees shipped', to: 4000000, suffix: '+', compact: true },
        { k: t.home?.stats?.countries ?? 'Countries', to: 20, suffix: '+' },
    ];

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

            {/* CONTENT */}
            <div className="relative z-10 mx-auto flex h-full max-w-screen-2xl items-end">
                <div className="w-full px-6 pb-12 sm:pb-16 md:pb-20 lg:pb-24 flex flex-col items-end gap-5">
                    {/* Anniversary badge (eyebrow) */}
                    <div
                        className="inline-flex items-center gap-3 rounded-full border bg-black/35 backdrop-blur-md pl-2 pr-5 py-2 shadow-lg"
                        style={{ borderColor: 'rgba(216, 178, 96, 0.45)' }}
                    >
                        <span className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-gold text-primary">
                            <LuAward size={20} />
                        </span>
                        <p className="text-white text-sm sm:text-base leading-snug text-right">
                            <span className="font-bold text-gold">{formatTextWithBreaks(t.home.anniversary)}</span>{' '}
                            {formatTextWithBreaks(t.home.anniversaryMess)}
                        </p>
                    </div>

                    <h1
                        className="font-heading tracking-tight text-right text-secondary-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]
                       text-[clamp(34px,6vw,76px)] leading-[1.03] max-w-[16ch]"
                    >
                        {formatTextWithBreaks(t.home.title)}
                    </h1>

                    {/* Stats strip */}
                    <div className="grid w-full max-w-xl grid-cols-3 gap-3 text-center">
                        {stats.map((item) => (
                            <div
                                key={item.k}
                                className="rounded-2xl border border-white/15 bg-black/25 backdrop-blur-md px-3 py-4"
                            >
                                <CountUp
                                    to={item.to}
                                    suffix={item.suffix}
                                    compact={item.compact}
                                    locale={numberLocale}
                                    className="block font-heading text-2xl sm:text-3xl font-bold text-white"
                                    durationMs={900}
                                />
                                <div className="mt-1 text-xs sm:text-sm text-white/70">{item.k}</div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-1 flex justify-end gap-4">
                        <Button
                            label={t.home.titleBtn}
                            onClick={handleClick}
                            aria-label={t.home.titleBtn}
                        />
                        <Button
                            label={t.home.contactBtn ?? 'Contact'}
                            onClick={() => {
                                handleScroll('contact');
                            }}
                            aria-label={t.home.contactBtn ?? 'Contact'}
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
