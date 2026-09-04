'use client'

import Image from 'next/image'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { BsArrowRightCircle } from 'react-icons/bs';
import { Translation } from '../[lang]/dictionaries';
import { useParams, usePathname } from 'next/navigation';
import { useReducedMotion } from 'framer-motion';
import Link from 'next/link';

interface HomeCarouselProps {
    currentCard: number;
    setCurrentCard: (value: number) => void;
    t: Translation;
}

/**
 * Where the browser measures snapping from, and therefore where we have to
 * measure from too: the start of the snapport — the padding box, pushed in by
 * `scroll-padding-left`. The track now hangs a gutter past the column on BOTH
 * sides (see TRACK_BASE), so its border box no longer starts where the cards
 * do; measuring from a bare `getBoundingClientRect().left` would land every
 * arrow click one gutter left of the card it aimed at, and make the "n/6"
 * counter read a card ahead.
 *
 * Reads `padding-left` rather than `scroll-padding-left` because TRACK_BASE
 * sets the two to the same value and padding always computes to a plain px
 * used value, whereas a `scroll-padding` math function can serialise back as
 * `calc(...)` and defeat parseFloat.
 */
const snapportLeft = (el: HTMLElement) =>
    el.getBoundingClientRect().left + (parseFloat(getComputedStyle(el).paddingLeft) || 0);

/**
 * Drives one scroll-snap track and keeps it in sync with the shared card index.
 *
 * Swiping is handled by the browser's own scrolling, not by JS. The previous
 * touch handlers measured a start and end X and jumped the track by animating
 * `left` on release, which meant: nothing moved while the finger was down, a
 * fast flick under 50px did nothing at all, and — because `touchEndX` was never
 * reset on touchstart — a plain TAP computed its delta against the previous
 * gesture and navigated backwards. Native scrolling gives momentum, rubber-band
 * at the ends, mid-fling interruption, and correct arbitration against vertical
 * page scroll, none of which that code could do.
 *
 * The only JS left is the two-way sync with the arrows and the "n/6" counter.
 */
function useSnapTrack(index: number, onIndexChange: (i: number) => void) {
    const ref = useRef<HTMLDivElement | null>(null);
    // Suppresses index sync while WE are animating the track, so a smooth
    // programmatic scroll doesn't report its own intermediate positions back as
    // user intent and fight the animation.
    const programmatic = useRef(false);
    // The last index the TRACK reported. Without this the sync is circular:
    // a fling passes card 2, the scroll handler sets the index to 2, the effect
    // below sees a new index and fires a smooth scrollTo(card 2) *into* the
    // still-running fling. The two fought, which is what made a hard swipe feel
    // like it stuttered, and left the "n/6" counter reading the card the
    // animation was aiming at rather than the one that won.
    //
    // Starts at -1, an index no card has, because 0 is a real answer here and
    // the ref is only ever written by a USER scroll — our own scrolls suppress
    // the handler. Seeded with 0, a visitor who navigated purely by arrow left
    // it reading 0 the whole time, so the guard below matched on the way back
    // to the first card and swallowed that one click: the counter went to 1/6
    // and the track stayed on card 2.
    const lastFromScroll = useRef(-1);
    const releaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const prefersReducedMotion = useReducedMotion();

    const cardsOf = (el: HTMLElement) => Array.from(el.children) as HTMLElement[];

    const scrollToIndex = useCallback((i: number, behavior: ScrollBehavior) => {
        const el = ref.current;
        // A track that is `display:none` (the other breakpoint's copy) has no
        // box to scroll; leave it alone and let the resize handler catch it.
        if (!el || el.clientWidth === 0) return;

        const card = cardsOf(el)[i];
        if (!card) return;

        const target =
            card.getBoundingClientRect().left - snapportLeft(el) + el.scrollLeft;
        if (Math.abs(el.scrollLeft - target) < 2) return;

        programmatic.current = true;
        el.scrollTo({ left: target, behavior });

        if (releaseTimer.current) clearTimeout(releaseTimer.current);
        releaseTimer.current = setTimeout(
            () => { programmatic.current = false; },
            behavior === 'smooth' ? 700 : 100
        );
    }, []);

    // Track -> state. rAF-throttled: scroll fires far more often than we can
    // usefully re-render, and reading rects is a forced layout.
    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        let frame = 0;
        const onScroll = () => {
            if (programmatic.current || frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                const left = snapportLeft(el);
                let best = 0;
                let bestDistance = Infinity;
                cardsOf(el).forEach((card, i) => {
                    const distance = Math.abs(card.getBoundingClientRect().left - left);
                    if (distance < bestDistance) {
                        bestDistance = distance;
                        best = i;
                    }
                });
                lastFromScroll.current = best;
                onIndexChange(best);
            });
        };

        el.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            el.removeEventListener('scroll', onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [onIndexChange]);

    // State -> track, for the arrow buttons ONLY. An index the track itself
    // just reported is already where it wants to be; driving it again would
    // animate against the user's own scroll.
    useEffect(() => {
        if (index === lastFromScroll.current) return;
        scrollToIndex(index, prefersReducedMotion ? 'auto' : 'smooth');
    }, [index, prefersReducedMotion, scrollToIndex]);

    // Crossing the 480px breakpoint swaps which track is displayed; the one
    // that was hidden never moved, so re-seat it on the current card.
    useEffect(() => {
        const onResize = () => scrollToIndex(index, 'auto');
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, [index, scrollToIndex]);

    useEffect(() => () => {
        if (releaseTimer.current) clearTimeout(releaseTimer.current);
    }, []);

    return {
        ref,
        // Grabbing the track mid-animation is the user taking over: stop
        // suppressing sync immediately so the counter tracks their finger.
        onPointerDown: () => { programmatic.current = false; },
    };
}

/**
 * Native horizontal scroller: momentum and snapping come from the browser.
 *
 * `mr-[calc(50%_-_50vw)]` is what preserves the peek of the next card. The old
 * track was absolutely positioned inside an `overflow-visible` parent, so the
 * next card spilled well past the 1004px column — 345px of it visible at a
 * 1432px viewport, 609px at 1920px. A scroll container clips at its own padding
 * box, which killed that spill outright on desktop.
 *
 * The negative right margin stretches the track (width is `auto`, so a negative
 * margin genuinely widens it) until its right edge lands on the viewport edge,
 * at every width. `pr-4` then hands the gutter back to the content box, so the
 * cards keep measuring against the column and not against the stretched track.
 *
 * `100vw` includes the scrollbar, so the track overshoots the visible area by
 * its width — harmless, because the section's `overflow-hidden` Reveal clips
 * exactly where the old layout did.
 *
 * The LEFT edge needs the same treatment for the opposite reason. A scroll
 * container clips at its padding box, so a card leaving to the left vanished at
 * the column edge — sliced off in a straight vertical line mid-page, with empty
 * white to the left of the cut. `ml`/`pl` push the clip out to the viewport
 * edge so an outgoing card stays whole until it genuinely leaves the screen.
 *
 * The three left values are deliberately ONE expression (`GUTTER`, the distance
 * from the viewport edge to the column: the page's 16px, plus half of whatever
 * is left once the 1440px column is centred):
 *
 *   - `ml` and `pl` cancel, so the content box — and therefore every card —
 *     stays exactly where it was. Card positions are unchanged.
 *   - `scroll-pl` matches `pl`, so card 1 still snaps at scrollLeft 0 and each
 *     card still comes to rest flush with the column, under the heading.
 *
 * They have to agree numerically, which is why this is a length and not the
 * percentage the right margin uses: percentages in `scroll-padding` resolve
 * against the scrollport, but in `padding` against the containing block, so a
 * `%` pair would NOT cancel and every card would rest a gutter off-column.
 * Overshooting `GUTTER` is safe (the Reveal clips it); disagreeing is not.
 */
const TRACK_BASE =
    // `overflow-y-hidden` is load-bearing, not tidiness. Per spec, giving one
    // axis a non-`visible` overflow promotes the other from `visible` to
    // `auto`, so `overflow-x-auto` alone quietly made the track scrollable
    // VERTICALLY too. Any card whose content ran past the fixed height gave it
    // slack, and a diagonal thumb swipe dragged the whole strip up and down.
    'h-full flex mr-[calc(50%_-_50vw)] pr-4 overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory ' +
    // The left stretch. Written out literally rather than built from a shared
    // constant because Tailwind scans this file as text — an interpolated
    // class name generates no CSS at all.
    'ml-[calc(-1_*_max(16px,50vw_-_720px))] pl-[max(16px,50vw_-_720px)] scroll-pl-[max(16px,50vw_-_720px)] ' +
    // overscroll-x-contain also stops a swipe past the last card from
    // triggering the browser's back-navigation gesture. `no-scrollbar` is the
    // unlayered class from globals.css, not a Tailwind arbitrary variant —
    // see the comment there for why the utility form is not safe here.
    'no-scrollbar';

/**
 * Cards sit slightly narrower than the track so the next one peeks in. The
 * 1004px cap used to live on the track; it belongs on the card now that the
 * track is stretched to the viewport.
 *
 * Deliberately NOT `snap-always`: a harder swipe should be free to carry
 * several cards. Capping it needed JS to pin the scroll position every frame,
 * which fought the compositor's fling and flickered.
 */
const CARD_BASE = 'snap-start shrink-0 w-full max-w-[1004px] max-lsw:w-[95%] h-full';

const HomeCarousel: React.FC<HomeCarouselProps> = ({ currentCard, setCurrentCard, t }) => {

    const params = useParams();
    const lang = params?.lang as string;

    const pathname = usePathname()?.substring(1);
    const [isHovered, setIsHovered] = useState({ item: 0, hover: false });

    const desktopTrack = useSnapTrack(currentCard, setCurrentCard);
    const mobileTrack = useSnapTrack(currentCard, setCurrentCard);

    const carouselLabel = t.home.mostWanted.title.replace(/\s*\n\s*/g, ' ');

    // `theme` travels with the fruit rather than being picked by array
    // position (the old `index === 1 ? ... : index === 2 ? ...` chain below):
    // sour cherry is now first, and it still needs to render red/pink, not
    // whatever color used to sit at index 0.
    const cardItems = [
        {
            src: '/images/home/sour-cherry.png',
            tittle: t.home.mostWanted['sour-cherry'].title,
            text: t.home.mostWanted['sour-cherry'].text,
            url: `/${lang}/seedlings/sour-cherry`,
            theme: 'bg-[#ffd2d5] text-[#9E030C]',
        },
        {
            src: '/images/home/pear.png',
            tittle: t.home.mostWanted.pear.title,
            text: t.home.mostWanted.pear.text,
            url: `/${lang}/seedlings/pear`,
            theme: 'bg-[#FFFBE4] text-[#FF910A]',
        },
        {
            src: '/images/home/apple.png',
            tittle: t.home.mostWanted.apple.title,
            text: t.home.mostWanted.apple.text,
            url: `/${lang}/seedlings/apple`,
            theme: 'bg-[#E0F1E2] text-[#245E1D]',
        },
        {
            src: '/images/home/plum.png',
            tittle: t.home.mostWanted.plum.title,
            text: t.home.mostWanted.plum.text,
            url: `/${lang}/seedlings/plum`,
            theme: 'bg-[#f0deec] text-[#330427]',
        },
        {
            src: '/images/home/cherry.png',
            tittle: t.home.mostWanted['sweet-cherry'].title,
            text: t.home.mostWanted['sweet-cherry'].text,
            url: `/${lang}/seedlings/sweet-cherry`,
            theme: 'bg-[#ffe5eb] text-[#D20A2E]',
        },

    ]

    function animateHover(item: number, hover: boolean) {
        setIsHovered({ item, hover })
    }

    return (
        <div className='w-full lsw:h-[496px] md:h-[538px] h-[500px]'>
            <div className='w-full h-full relative'>
                {/* Desktop */}
                <div
                    ref={desktopTrack.ref}
                    onPointerDown={desktopTrack.onPointerDown}
                    role="region"
                    aria-label={carouselLabel}
                    className={`${TRACK_BASE} gap-[67px] max-lsw:gap-[29px] max-xsw:hidden py-4`}>
                    {
                        cardItems.map((i, index) => {
                            return (
                                <Link href={i.url} key={index} className={`${CARD_BASE} hover:scale-101 transform  duration-300 relative flex flex-row justify-between rounded-2xl  ${i.theme}  hover:cursor-pointer shadow-md hover:shadow-lg transition `}
                                    onMouseEnter={() => animateHover(index, true)}
                                    onMouseLeave={() => animateHover(index, false)}>
                                    <div className='w-[370px] max-md:w-[200px] '>
                                        <div className='pt-4 pl-8'>
                                            <h3 className={`text-6xl max-md:text-4xl font-heading`}>{i.tittle}</h3>

                                        </div>
                                        <Image
                                            className='absolute bottom-0 left-6 max-md:hidden max-lsw: '
                                            alt={`${i.tittle} seedlings`}
                                            width={300}
                                            height={300}
                                            src={i.src}
                                        />
                                        <Image
                                            className='absolute bottom-0 md:hidden max-lsw: '
                                            alt={`${i.tittle} seedlings`}
                                            width={150}
                                            height={300}
                                            src={i.src}
                                        />

                                    </div>
                                    <div className=' flex-1 flex flex-col justify-end pb-8 pr-8'>
                                        <div className='flex flex-col max-lsw:flex-col max-lsw:items-baseline gap-4 items-baseline '>
                                            <div className='flex-1 line-clamp-6'>
                                                <p className='max-lsw:text-[20px]  max-md:text-[18px] text-[24px]'>{i.text}</p>
                                            </div>
                                            <div className='flex flex-row gap-4 items-center '>
                                                <BsArrowRightCircle className={` ${isHovered.item === index && isHovered.hover ? '-rotate-45 transition' : ''} duration-300 ease-out`} size={50} />
                                                <span className='font-black'>{t.home.mostWanted.more}</span>
                                            </div>
                                        </div>
                                    </div>

                                </Link>
                            )
                        })

                    }

                    <Link href={`/${lang}/seedlings`} className={`${CARD_BASE} hover:scale-101 transform  duration-300 relative flex flex-row justify-between rounded-2xl  bg-primary text-secondary-light  hover:cursor-pointer shadow-md hover:shadow-lg transition `}
                        onMouseEnter={() => animateHover(5, true)}
                        onMouseLeave={() => animateHover(5, false)}>
                        <div className='w-[500px] '>
                            <div className='pt-4 pl-8'>
                                <h3 className={`text-6xl max-md:text-4xl font-heading`}>{t.home.mostWanted.allProducts.title}</h3>

                            </div>
                        </div>
                        <div
                            className='flex-1 flex flex-col justify-end pb-8 pr-8 group'
                        >
                            <div className='flex flex-col max-lsw:flex-col max-lsw:items-baseline gap-4 items-end'>
                                <div className='flex flex-row gap-4 items-center max-lsw:items-baseline'>
                                    <BsArrowRightCircle
                                        className={`transform  transition-all duration-300 ease-out
                                        ${isHovered.item === 5 && isHovered.hover ? '-translate-x-[0px] -rotate-45 ' : pathname === 'ru' ? 'translate-x-[250px]' : pathname === 'sr' ? 'translate-x-[130px]' : 'translate-x-[110px]'}`}
                                        size={50}
                                    />
                                    <span
                                        className={`font-black text-[30px] transition-all duration-300 ease-out
                                        ${isHovered.item === 5 && isHovered.hover ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2'}`}
                                    >
                                        {t.home.mostWanted.allProducts.text}
                                    </span>
                                </div>
                            </div>
                        </div>


                    </Link>
                </div>
                {/* Mobile */}
                <div
                    ref={mobileTrack.ref}
                    onPointerDown={mobileTrack.onPointerDown}
                    role="region"
                    aria-label={carouselLabel}
                    className={`${TRACK_BASE} gap-[16px] xsw:hidden`}>
                    {
                        cardItems.map((i, index) => {
                            return (
                                <Link href={i.url} key={index} className={`${CARD_BASE} relative flex flex-row justify-between rounded-2xl ${i.theme} hover:cursor-pointer`}
                                    onMouseEnter={() => animateHover(index, true)}
                                    onMouseLeave={() => animateHover(index, false)}>
                                    <div className='w-full h-full min-h-0 flex flex-col justify-between'>
                                        <div className='px-4 shrink-0'>
                                            <div className='pt-4 '>
                                                <h3 className={`text-4xl font-bold font-heading`}>{i.tittle}</h3>

                                            </div>

                                            <div className=' flex-1 flex flex-col justify-end  py-4'>
                                                <div className='flex flex-col w-full gap-4'>
                                                    <div className='flex-1 line-clamp-6'>
                                                        <p className='text-[18px] '>{i.text}</p>
                                                    </div>

                                                </div>
                                            </div>
                                        </div>
                                        {/* flex-1 + min-h-0 so this row takes exactly the space the
                                            text leaves, and the photo is capped to it. The two cherry
                                            images have a taller intrinsic aspect than the rest, so at
                                            a fixed 170x300 they pushed their cards 50px past the card
                                            height — which is what gave the track something to scroll. */}
                                        <div className='flex flex-1 min-h-0 flex-row justify-between items-end pl-4'>

                                            <Image
                                                className='w-auto max-h-full object-contain object-bottom'
                                                alt={`${i.tittle} seedlings`}
                                                width={170}
                                                height={300}
                                                src={i.src}
                                            />
                                            <div className='flex flex-col items-center p-4'>
                                                <BsArrowRightCircle className={` ${isHovered.item === index && isHovered.hover ? '-rotate-45 transition' : ''} duration-300 ease-out`} size={35} />
                                                <span className='text-[16px]'>{t.home.mostWanted.more}</span>
                                            </div>
                                        </div>
                                    </div>

                                </Link>
                            )
                        }
                        )
                    }

                    <Link href={`/${lang}/seedlings`} className={`${CARD_BASE} relative flex flex-row justify-between rounded-2xl  bg-primary text-secondary-light hover:cursor-pointer`}
                        onMouseEnter={() => animateHover(5, true)}
                        onMouseLeave={() => animateHover(5, false)}>
                        <div className='w-full   flex flex-col justify-between'>
                            <div className='px-4'>
                                <div className='pt-4 '>
                                    <h2 className={`text-4xl font-bold font-heading`}>{t.home.mostWanted.allProducts.title}</h2>

                                </div>
                            </div>
                            <div className='flex flex-row justify-between items-end pl-4'>

                                <div className='flex flex-row gap-2 items-center pb-4'>
                                    <BsArrowRightCircle className={` ${isHovered.item === 5 && isHovered.hover ? '-rotate-45 transition' : ''} duration-300 ease-out`} size={35} />
                                    <span className='text-[16px]'>{t.home.mostWanted.more}</span>
                                </div>
                            </div>
                        </div>

                    </Link>
                </div>


            </div>
        </div >
    )
}

export default HomeCarousel
