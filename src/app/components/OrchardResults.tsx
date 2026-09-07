'use client'

import Image from 'next/image';
import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion';
import { FaPlay } from 'react-icons/fa6';
import { PiChecksBold } from 'react-icons/pi';
import { useParams, useRouter } from 'next/navigation';
import { Translation } from '../[lang]/dictionaries';
import Button from './ui/Button';
import { ORCHARD_THUMBNAILS, ORCHARD_VIDEO_IDS } from '@/lib/orchardVideo';
import type { Lang } from '@/lib/locale';

/**
 * Real-orchard-result proof section for the home page.
 *
 * Sits between WhyChooseUs (trust) and HomeSeedlings (catalog): the visitor
 * has just been told the nursery is trustworthy, so this is where we back
 * that up with real footage before asking them to browse the catalog.
 *
 * The video uses the same thumbnail-first facade as YouTubeVideo.tsx — no
 * iframe is requested until the visitor presses play — just in a vertical
 * 9:16 frame sized to sit next to copy instead of spanning the page.
 */
const OrchardResults = ({ t }: { t: Translation }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const params = useParams();
  const lang = params?.lang as string;
  const router = useRouter();

  const copy = t.home.orchardResults;
  const videoId = ORCHARD_VIDEO_IDS[lang as Lang] ?? ORCHARD_VIDEO_IDS.en;
  const thumbnail = ORCHARD_THUMBNAILS[lang as Lang] ?? ORCHARD_THUMBNAILS.en;

  const handleCta = () => router.push(`/${lang}/seedlings/sour-cherry`);

  const video = (
    <figure className="mx-auto md:mx-0 w-full max-w-[300px] md:max-w-[340px] shrink-0">
      <div className="relative w-full aspect-[9/16] rounded-xl border border-primary/10 shadow-lg overflow-hidden bg-primary/5">
        <AnimatePresence mode="wait" initial={false}>
          {!isPlaying ? (
            <motion.div
              key="thumbnail"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="group relative w-full h-full"
            >
              <Image
                src={thumbnail}
                alt={copy.thumbnailAlt}
                fill
                sizes="(min-width: 768px) 340px, 300px"
                className="object-cover"
              />
              <button
                onClick={() => setIsPlaying(true)}
                aria-label={copy.playAriaLabel}
                className="absolute flex items-center justify-center h-16 w-16 md:h-[72px] md:w-[72px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                           text-white bg-[var(--color-primary-transparent)] rounded-full
                           transition-all duration-300 group-hover:bg-[var(--color-secondary)] group-hover:scale-110
                           hover:cursor-pointer
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-orange-deep)] focus-visible:ring-offset-2"
              >
                <FaPlay size={26} className="group-hover:text-[var(--color-primary)] transition-colors duration-300" />
              </button>
            </motion.div>
          ) : (
            <motion.iframe
              key="iframe"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
              title={copy.playAriaLabel}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </AnimatePresence>
      </div>
      <figcaption className="mt-3 text-center md:text-left text-[13px] font-medium uppercase tracking-[0.14em] text-primary/50">
        {copy.videoLabel}
      </figcaption>
    </figure>
  );

  return (
    <div className="flex justify-center px-4 bg-white py-[140px] max-md:py-[70px]">
      <div className="max-w-screen-sw w-full flex flex-row max-md:flex-col items-center justify-center gap-20 max-lsw:gap-14 max-md:gap-10">
        <div className="flex flex-col max-w-[640px] gap-6">
          <div className="flex flex-col gap-5">
            <span className="text-[13px] font-medium uppercase tracking-[0.14em] text-primary/50">
              {copy.eyebrow}
            </span>
            <h2 className="font-heading font-bold tracking-tight leading-[1.15] text-primary text-[34px] max-lsw:text-[30px] max-md:text-[26px]">
              <span className="text-orange">{copy.headline.line1Number}</span>
              {copy.headline.line1Rest}
              <br />
              {copy.headline.line2Prefix}
              <span className="text-orange">{copy.headline.line2Number}</span>
              {copy.headline.line2Suffix}
            </h2>
            <p className="text-gray-600 text-lg max-md:text-base leading-relaxed max-w-[52ch]">
              {copy.body}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {copy.proofPoints.map((point, index) => (
              <div key={index} className="flex flex-row items-center gap-4">
                <div className="flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-primary text-secondary-light">
                  <PiChecksBold size={18} />
                </div>
                <p className="text-lg max-md:text-base text-primary">{point}</p>
              </div>
            ))}
          </div>

          {/* Desktop CTA: sits at the end of the left column. Hidden on
              mobile, where the CTA belongs after the video instead. */}
          <div className="w-fit pt-2 max-md:hidden">
            <Button label={copy.cta} onClick={handleCta} />
          </div>
        </div>

        <div className="flex flex-col items-center md:items-start gap-6">
          {video}
          {/* Mobile CTA: rendered after the video so the reading order matches
              copy → proof points → video → CTA on small screens. */}
          <div className="w-fit md:hidden">
            <Button label={copy.cta} onClick={handleCta} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrchardResults;
