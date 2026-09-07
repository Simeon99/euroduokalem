import type { Lang } from '@/lib/locale';

/**
 * The real-orchard sour cherry Short backing the homepage's video-proof
 * section, reused in the About page's video gallery. The Russian site links
 * a separate cut of the same harvest with a Russian voiceover instead of the
 * original English/Serbian one.
 */
export const ORCHARD_VIDEO_IDS: Record<Lang, string> = {
  en: 'i5Qz7OG3Gyo',
  sr: 'i5Qz7OG3Gyo',
  ru: 'PYDaLn3usMg',
};

/**
 * Poster frame for the same video, one per locale — the Russian cut burns
 * its caption ("This came from one sour cherry tree") into the video in
 * Russian, so the poster has to match or the still would be in English while
 * the video that plays underneath it is in Russian.
 */
export const ORCHARD_THUMBNAILS: Record<Lang, string> = {
  en: '/images/home/sour-cherry-orchard-thumbnail.png',
  sr: '/images/home/sour-cherry-orchard-thumbnail.png',
  ru: '/images/home/sour-cherry-orchard-thumbnail-ru.png',
};
