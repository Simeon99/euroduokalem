'use client';

import { useKeenSlider } from 'keen-slider/react';
import 'keen-slider/keen-slider.min.css';
import Image from 'next/image';
import Arrow from './Arrow';
import { useEffect, useRef, useState } from 'react';
import { Translation } from '../../[lang]/dictionaries';

const sources = [
    '/images/home/orchade carusel.png',
    '/images/home/Seedling carusel.png',
    '/images/home/cherry seedlings carusel 2.png',
    '/images/home/berba carusel.png',
    '/images/home/sour cherry carusel.png',
    '/images/home/Seedlings carusel 3.png',
];
const SLIDE_DURATION = 4000;

export default function ImageCarousel({ t }: { t: Translation }) {
    const images = sources.map((src, index) => ({ src, alt: t.home.carouselAlts[index] ?? '' }));

    const [progressKey, setProgressKey] = useState(0);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const [ref, instanceRef] = useKeenSlider<HTMLDivElement>({
        loop: true,
        slides: { perView: 1 },
        slideChanged() {
            setProgressKey(prev => prev + 1); // restart progress bar
            startAutoplay(); // restart timer
        },
    })

    const goNext = () => {
        instanceRef.current?.next();
        // setProgressKey(prev => prev + 1);
        // startAutoplay();

    };
    const goPrev = () => {
        instanceRef.current?.prev();
        // setProgressKey(prev => prev + 1);
        // startAutoplay();
    };

    const startAutoplay = () => {
        // Clear existing interval
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        // Start new interval
        intervalRef.current = setInterval(() => {
            instanceRef.current?.next();
            setProgressKey(prev => prev + 1); // Reset bar
        }, SLIDE_DURATION);
    };

    useEffect(() => {
        if (instanceRef.current) {
            startAutoplay();
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [instanceRef]);


    return (
        <>
            {/* Portrait 4:5, matching the source photos — not the old fixed
                pixel heights, which forced a much wider landscape crop. */}
            <div className="mx-auto w-full max-w-[500px]">
                <div ref={ref} className="relative keen-slider aspect-[4/5] rounded-md shadow-md">

                    {images.map(({ src, alt }, index) => (
                        <div
                            key={index}
                            className="keen-slider__slide relative transition-opacity duration-1000"
                        >
                            <Image
                                src={src}
                                alt={alt}
                                fill
                                sizes="(max-width: 1024px) 100vw, 460px"
                                className="object-cover"
                            />
                        </div>
                    ))}
                    <div className='absolute flex flex-row w-full h-full justify-between items-center px-[16px]'>
                        <Arrow
                            left
                            onClick={goPrev}
                        />

                        <Arrow
                            onClick={goNext}
                        />
                    </div>
                    <div key={progressKey} className="absolute bottom-0 left-0 w-full h-1 bg-white/30 z-50 overflow-hidden">
                        <div
                            className="h-full bg-white animate-slide-progress"
                            style={{ animationDuration: `${SLIDE_DURATION}ms` }}
                        />
                    </div>
                </div>
            </div>
        </>
    )
}
