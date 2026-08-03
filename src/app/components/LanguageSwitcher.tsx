'use client';

import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { GrLanguage } from "react-icons/gr";
import { LOCALES, isValidLang, type Lang } from '@/lib/locale';
import { switchLocalePath } from '@/lib/plantingCalculator';

const availableLangs = LOCALES;

export default function LangSwitcher() {
    const router = useRouter();
    const pathname = usePathname();
    const [currentLang, setCurrentLang] = useState('en');
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const parts = pathname?.split('/') || '';
        if (isValidLang(parts[1])) {
            setCurrentLang(parts[1]);
        }
    }, [pathname]);

    const changeLanguage = (lang: Lang) => {
        document.cookie = `lang=${lang}; path=/; max-age=31536000`; // 1 year

        // Swapping the locale segment and keeping the rest is only correct
        // while every page has the same slug in all three languages. The
        // planting calculator does not, so the rewrite lives in one shared
        // helper that translates localized slugs too.
        setOpen(false);
        router.push(switchLocalePath(pathname ?? '', lang));
    };

    return (
        <>
        {/* Desktop */}
            <div className="relative inline-block text-left max-md:hidden">
                <button
                    onClick={() => setOpen(!open)}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    className="hover:cursor-pointer inline-flex items-center gap-2 justify-center w-full rounded-md border border-[var(--color-primary)] md:shadow-sm px-4 py-2  text-sm font-medium text-primary hover:bg-[var(--color-secondary-transparent)] hover:backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-primary)]"
                >
                    <GrLanguage className='max-md:hidden text-primary' />

                    {currentLang.toUpperCase()}
                    <svg
                        className="md:ml-2 -mr-1 h-5 w-5 text-primary"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            fillRule="evenodd"
                            d="M5.23 7.21a.75.75 0 011.06.02L10 11.584l3.71-4.354a.75.75 0 111.14.976l-4.25 5a.75.75 0 01-1.14 0l-4.25-5a.75.75 0 01.02-1.06z"
                            clipRule="evenodd"
                        />
                    </svg>
                </button>

                <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -4 }}
                        transition={{ duration: 0.15 }}
                        style={{ transformOrigin: 'top right' }}
                        className="absolute right-0 mt-2 w-28 rounded-md shadow-lg bg-[var(--color-secondary)] text-[var(--color-primary)] z-50"
                    >
                        <div className="py-1">
                            {availableLangs.map((lang) => (
                                <button
                                    key={lang}
                                    onClick={() => changeLanguage(lang)}
                                    className={`block hover:cursor-pointer px-4 py-2 text-sm w-full text-left ${currentLang === lang ? 'bg-[var(--color-primary)] text-[var(--color-secondary-light)] font-semibold' : 'hover:bg-[var(--color-secondary-light)]'
                                        }`}
                                >
                                    <div className='flex flex-row items-center gap-4'>
                                        {lang.toUpperCase() === 'EN' ?
                                            <>
                                                <Image
                                                    src="/images/home/united-kingdom.png"
                                                    width={20}
                                                    height={20}
                                                    alt=""
                                                />
                                            </>
                                            : lang.toUpperCase() === 'SR' ?
                                                <>
                                                    <Image
                                                        src="/images/home/serbia.png"
                                                        width={20}
                                                        height={20}
                                                        alt=""
                                                    />
                                                </> :
                                                <>
                                                    <Image
                                                        src="/images/home/square.png"
                                                        width={20}
                                                        height={20}
                                                        alt=""
                                                    />
                                                </>}
                                        {lang.toUpperCase()}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
                </AnimatePresence>
            </div>
            {/* Mobile */}
            <div className='md:hidden '>
                <div className="py-1 ">
                    {availableLangs.map((lang) => (
                        <button
                            key={lang}
                            onClick={() => changeLanguage(lang)}
                            className={`block active:bg-[#0E3A27] active:text-[#F6F8F5] hover:cursor-pointer px-4 py-2 text-sm w-full text-left ${currentLang === lang ? 'bg-[#0E3A27] text-[#F6F8F5] font-semibold' : 'hover:bg-[#F6F8F5]'
                                }`}
                        >
                            <div className='flex flex-row items-center gap-4'>
                                {lang.toUpperCase() === 'EN' ?
                                    <>
                                        <Image
                                            src="/images/home/united-kingdom.png"
                                            width={20}
                                            height={20}
                                            alt=""
                                        />
                                    </>
                                    : lang.toUpperCase() === 'SR' ?
                                        <>
                                            <Image
                                                src="/images/home/serbia.png"
                                                width={20}
                                                height={20}
                                                alt=""
                                            />
                                        </> :
                                        <>
                                            <Image
                                                src="/images/home/square.png"
                                                width={20}
                                                height={20}
                                                alt=""
                                            />
                                        </>}
                                {lang.toUpperCase()}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

        </>
    );
}
