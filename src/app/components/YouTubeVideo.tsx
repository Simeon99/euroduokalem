'use client'

import Image from 'next/image';
import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion';
import { FaPlay } from 'react-icons/fa6';
import { Translation } from '../[lang]/dictionaries';

const YouTubeVideo = ({ t }: { t: Translation }) => {
    const [isPlaying, setIsPlaying] = useState(false);

    return (
        <div className='flex flex-col px-4'>
            <div className='max-w-screen-sw w-full mx-auto'>
                <h2 className='section-heading pb-8'>{t.home.videoTitle}</h2>
            </div>
            <div className="max-w-screen-sw w-full mx-auto aspect-video rounded-xl overflow-hidden shadow-lg">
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
                                src="/images/home/thumbnail.jpg"
                                alt={t.home.videoThumbnailAlt}
                                fill
                                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                            />
                            <div
                                aria-hidden
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent"
                            />
                            <button
                                onClick={() => setIsPlaying(true)}
                                aria-label={t.home.videoTitle}
                                className="absolute flex items-center justify-center h-[60px] w-[60px] md:h-[100px] md:w-[100px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white bg-[var(--color-primary-transparent)] hover:cursor-pointer rounded-full group-hover:bg-[var(--color-secondary)] transition-all duration-300 group-hover:scale-110"
                            >
                                <FaPlay size={24} className='md:hidden group-hover:text-[var(--color-primary)] transition-colors duration-300' />
                                <FaPlay size={32} className='max-md:hidden group-hover:text-[var(--color-primary)] transition-colors duration-300' />
                            </button>
                        </motion.div>
                    ) : (
                        <motion.iframe
                            key="iframe"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.2 }}
                            className="w-full h-full"
                            src="https://www.youtube.com/embed/TarFvVhdXus?autoplay=1"
                            title="YouTube video player"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default YouTubeVideo;
