'use client';

import { getImageProps, type ImageProps } from 'next/image';
import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Translation } from '../[lang]/dictionaries';
import Button from './ui/Button';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useLoadingBar } from 'react-top-loading-bar';
import { useNavbar } from '../context/NavbarContext';

/**
 * One hero photo. `wide` is for landscape screens; `portrait`, when the photo
 * was shot upright, is served to portrait screens (phones) instead, so a phone
 * never downloads a wide crop it will mostly cut away, and a desktop never
 * downloads the tall original only to show its middle band.
 *
 * Sources live in /public/images/home/hero/ as resized JPEGs. The originals
 * (2304x3072 PNGs, up to 16 MB each) were too heavy for next/image to resize
 * quickly on a cold cache and, at quality 95, came out at 2–3.5 MB per slide.
 */
type HeroSlide = { wide: string; portrait?: string };

const DEFAULT_SLIDES: HeroSlide[] = [
    { wide: '/images/home/hero/nursery-aerial.jpg' },
    {
        wide: '/images/home/hero/cherry-seedlings-wide.jpg',
        portrait: '/images/home/hero/cherry-seedlings-portrait.jpg',
    },
    {
        wide: '/images/home/hero/seedlings-closeup-wide.jpg',
        portrait: '/images/home/hero/seedlings-closeup-portrait.jpg',
    },
];

const HeroPicture = ({ slide, first, className }: { slide: HeroSlide; first: boolean; className: string }) => {
    // getImageProps does not turn `priority` into fetchpriority/loading on its
    // own (only <Image> does), so the first photo, the page's LCP element,
    // asks for them explicitly.
    const common: Omit<ImageProps, 'src'> = {
        alt: '', fill: true, sizes: '100vw', quality: 75, className,
        fetchPriority: first ? 'high' : 'auto',
        loading: first ? 'eager' : 'lazy',
    };
    const { props: wide } = getImageProps({ ...common, src: slide.wide });
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props come from getImageProps (alt="")
    const img = <img {...wide} style={{ ...wide.style, willChange: 'transform' }} />;
    if (!slide.portrait) return img;
    const { props: { srcSet: portraitSrcSet } } = getImageProps({ ...common, src: slide.portrait });
    return (
        <picture>
            <source media="(orientation: portrait)" srcSet={portraitSrcSet} sizes="100vw" />
            {img}
        </picture>
    );
};

type Props = {
    t: Translation;
    slides?: HeroSlide[];
    cycleMs?: number; // default 10000ms
};

const Landing: React.FC<Props> = ({ t, slides = DEFAULT_SLIDES, cycleMs = 10000 }) => {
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

    // Only the first photo is in the initial HTML. The rest mount once the
    // page has finished loading, so they never compete with the first photo
    // (the page's LCP element) or with the page's scripts for bandwidth on a
    // phone connection. The slideshow starts only after that.
    const [restMounted, setRestMounted] = useState(false);
    useEffect(() => {
        if (slides.length <= 1) return;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const mountRest = () => {
            timer = setTimeout(() => setRestMounted(true), 1500);
        };
        if (document.readyState === 'complete') mountRest();
        else window.addEventListener('load', mountRest, { once: true });
        return () => {
            window.removeEventListener('load', mountRest);
            if (timer) clearTimeout(timer);
        };
    }, [slides.length]);

    const [index, setIndex] = useState(0);
    useEffect(() => {
        if (!restMounted) return;
        const id = setInterval(() => {
            setIndex((i) => (i + 1) % slides.length);
        }, cycleMs);
        return () => clearInterval(id);
    }, [restMounted, slides.length, cycleMs]);

    const handleScroll = (section: string) => {
        if (pathname === `/${lang}`) {
            scrollTo(section);
        } else {
            router.push(`/${lang}?scrollTo=${section}`);
        }
    };

    return (
        <section
            className="relative w-full h-full -mt-[69.35px] overflow-hidden"
            aria-label="Hero section"
            data-hides-messengers
            // Branded backdrop: shown from the very first paint so the hero is a
            // deep-green gradient (not a white blank) while the photo decodes.
            style={{ background: 'linear-gradient(155deg, #15563A 0%, #0E3A27 45%, #06180F 100%)' }}
        >
            {/* BACKDROP: stack all images and cross-fade */}
            <div className="absolute inset-0">
                <div className="relative w-full h-full">
                    {slides.map((slide, i) =>
                        i === 0 || restMounted ? (
                            <div
                                key={slide.wide}
                                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out
          ${i === index ? 'opacity-100' : 'opacity-0'}`}
                            >
                                <HeroPicture
                                    slide={slide}
                                    first={i === 0}
                                    className={`object-cover transform transition-transform duration-[10000ms] ease-linear
    ${i === index && !prefersReducedMotion ? 'scale-105' : 'scale-100'}`}
                                />
                            </div>
                        ) : null
                    )}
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
                {/* Bottom padding = breathing room + the highlights card that
                    HeaderLabel lifts over the hero (-mt-16, -mt-10 on phones). */}
                <div className="w-full px-6 lg:px-10 pb-[calc(clamp(2rem,7vh,6rem)+4rem)] max-md:pb-[calc(clamp(1.25rem,4vh,2.5rem)+2.5rem)] flex flex-col items-end gap-[clamp(0.75rem,2.2vh,1.25rem)]">
                    {/* Eyebrow: one quiet typographic line instead of the old
                        glass pill with a trophy icon, which read as a stock
                        template and repeated figures shown elsewhere (30M+ is
                        in the highlights card below, the 20-year mark in the
                        next section). A concrete place reads as more credible
                        than "trusted by growers worldwide". */}
                    {/* Plain inline text, not flex: if a narrow phone has to
                        wrap it, it wraps like a sentence instead of leaving the
                        divider stranded at the end of a line. */}
                    <p className="text-right text-balance font-medium leading-snug text-white/90
                                  text-[clamp(15px,2vh,18px)] max-md:text-[15px] max-xsw:text-[14px]
                                  [text-shadow:0_1px_2px_rgba(0,0,0,0.55),0_2px_14px_rgba(0,0,0,0.5)]">
                        <span className="whitespace-nowrap font-heading text-[1.12em] font-bold tracking-[-0.01em] text-gold">
                            {t.home.heroEyebrow.years}
                        </span>
                        <span aria-hidden className="mx-3 max-md:mx-2.5 inline-block h-[0.95em] w-px align-[-0.12em] bg-white/45" />
                        {t.home.heroEyebrow.place}
                    </p>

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
                        very short desktop windows), and on phones below 660px
                        (320x640) since the highlights card's overlap took the
                        room — at that point it is the difference between a
                        headline that fits and one that is cut in half. */}
                    <p className="max-w-[46ch] text-right text-balance text-secondary-light/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]
                       text-[clamp(14px,1.8vh,18px)] leading-snug [@media(max-height:520px)]:hidden max-md:[@media(max-height:660px)]:hidden">
                        {t.home.heroDescription}
                    </p>

                    {/* Below 480px the two CTAs stack full-width: side by side
                        they wrapped unevenly, and the Russian label broke onto
                        two lines inside a half-width button. */}
                    <div className="flex flex-wrap justify-end gap-3 max-xsw:w-full max-xsw:flex-col max-xsw:[&>button]:w-full max-xsw:[&>button]:text-lg">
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
