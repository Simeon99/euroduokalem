'use client';

import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { GrLanguage } from "react-icons/gr";
import { LOCALES, DEFAULT_LANG, isValidLang, type Lang } from '@/lib/locale';
import { switchLocalePath } from '@/lib/plantingCalculator';

const FLAGS: Record<Lang, string> = {
    en: '/images/home/united-kingdom.png',
    sr: '/images/home/serbia.png',
    ru: '/images/home/square.png',
};

/** The current locale (from the URL) and a function that switches to another one. */
function useLangSwitch() {
    const router = useRouter();
    const pathname = usePathname() ?? '';
    const segment = pathname.split('/')[1];
    const currentLang: Lang = isValidLang(segment) ? segment : DEFAULT_LANG;

    const changeLanguage = (lang: Lang) => {
        document.cookie = `lang=${lang}; path=/; max-age=31536000`; // 1 year
        // Swapping the locale segment and keeping the rest is only correct
        // while every page has the same slug in all three languages. The
        // planting calculator does not, so the rewrite lives in one shared
        // helper that translates localized slugs too.
        router.push(switchLocalePath(pathname, lang));
    };

    return { currentLang, changeLanguage };
}

/** Desktop: a compact dropdown in the navbar. */
export default function LangSwitcher() {
    const { currentLang, changeLanguage } = useLangSwitch();
    const [open, setOpen] = useState(false);

    return (
        <div className="relative inline-block text-left">
            <button
                onClick={() => setOpen(!open)}
                aria-haspopup="listbox"
                aria-expanded={open}
                className="hover:cursor-pointer inline-flex items-center gap-2 justify-center w-full rounded-md border border-[var(--color-primary)] shadow-sm px-4 py-2  text-sm font-medium text-primary hover:bg-[var(--color-secondary-transparent)] hover:backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-primary)]"
            >
                <GrLanguage className='text-primary' />
                {currentLang.toUpperCase()}
                <svg
                    className="ml-2 -mr-1 h-5 w-5 text-primary"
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
                            {LOCALES.map((lang) => (
                                <button
                                    key={lang}
                                    onClick={() => {
                                        setOpen(false);
                                        changeLanguage(lang);
                                    }}
                                    className={`block hover:cursor-pointer px-4 py-2 text-sm w-full text-left ${currentLang === lang ? 'bg-[var(--color-primary)] text-[var(--color-secondary-light)] font-semibold' : 'hover:bg-[var(--color-secondary-light)]'}`}
                                >
                                    <span className='flex flex-row items-center gap-4'>
                                        <Image src={FLAGS[lang]} width={20} height={20} alt="" />
                                        {lang.toUpperCase()}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/**
 * Mobile menu: the three languages as one segmented control, so the current
 * one and the alternatives are visible at once and each is a single tap.
 */
export function LangSegmented({ label, onChange }: { label: string; onChange?: () => void }) {
    const { currentLang, changeLanguage } = useLangSwitch();

    return (
        <div role="group" aria-label={label} className="grid grid-cols-3 gap-1 rounded-xl bg-primary/[0.06] p-1">
            {LOCALES.map((lang) => {
                const on = lang === currentLang;
                return (
                    <button
                        key={lang}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                            if (on) return;
                            onChange?.();
                            changeLanguage(lang);
                        }}
                        className={`flex min-h-11 items-center justify-center gap-2 rounded-lg text-[15px] font-semibold
                                    transition-[background-color,color,box-shadow,transform] duration-200 ease-[var(--ease-out-strong)]
                                    active:scale-[0.97]
                                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60
                                    ${on ? 'bg-white text-primary shadow-[0_1px_2px_rgba(14,58,39,0.12),0_2px_8px_rgba(14,58,39,0.08)]' : 'text-primary/65'}`}
                    >
                        <Image src={FLAGS[lang]} width={18} height={18} alt="" className="rounded-full" />
                        {lang.toUpperCase()}
                    </button>
                );
            })}
        </div>
    );
}
