'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import LangSwitcher from './LanguageSwitcher';
import { Translation } from '../[lang]/dictionaries';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useNavbar } from '../context/NavbarContext';
import { DEFAULT_LANG, isValidLang } from '@/lib/locale';
import { CALCULATOR_PATHS } from '@/lib/plantingCalculator';
import { WHOLESALE_PATHS } from '@/lib/wholesale';



export default function Navbar({ t }: { t: Translation }) {

    const params = useParams();
    const lang = params?.lang as string;

    // The calculator's slug differs per language, so the link needs a
    // validated locale rather than whatever is in the URL segment.
    const calculatorPath = CALCULATOR_PATHS[isValidLang(lang) ? lang : DEFAULT_LANG];
    const wholesalePath = WHOLESALE_PATHS[isValidLang(lang) ? lang : DEFAULT_LANG];
    const { scrollTo } = useNavbar();
    const router = useRouter();
    const pathname = usePathname();

    const [isOpen, setIsOpen] = useState(false);

    const handleScroll = (section: string) => {
        if (pathname === `/${lang}`) {
          scrollTo(section);
        } else {
          router.push(`/?scrollTo=${section}`);
        }
        setIsOpen(false);
      };


    return (
        <nav className="sticky top-0 z-60 w-full px-4 pt-2">
            <div className={`w-full bg-[var(--color-secondary-transparent)] backdrop-blur-md rounded-md ${isOpen ? 'rounded-b-none ' : 'shadow-md'}  max-w-[1440px] mx-auto px-4  `}>
                <div className="max-w-7xl mx-auto  flex items-center justify-between">
                    {/* Logo */}
                    <Link href={`/${lang}/`} className="text-2xl font-bold text-primary font-heading py-2">
                        {/* EuroDuoKalem */}
                        <Image
                            src={'/images/home/logo EDK.svg'}
                            alt="Euro Duo Kalem"
                            width={60}
                            height={30}
                        />
                    </Link>

                    {/* Hamburger Menu (mobile)
                        The horizontal menu switches to the burger at `lsw`
                        (1080px), not `md` (768px). A fourth item does not fit:
                        at 768px the four links plus the contact CTA and the
                        language switcher need 737px in Serbian and 816px in
                        Russian against 704px of bar, so the labels wrapped onto
                        two lines. Three items fitted; four do not. */}
                    <div className='lsw:hidden flex flex-row gap-4'>

                        <button
                            className=" text-3xl text-primary"
                            onClick={() => setIsOpen(!isOpen)}
                            aria-label="Toggle menu"
                            aria-expanded={isOpen}
                            aria-controls="mobile-menu"
                        >
                            <div className={`w-6 h-0.5  mb-1 bg-primary rounded-full transition-transform ${isOpen ? `bg-primary transform rotate-45 translate-y-1` : ''}`}></div>
                            <div className={`w-6 h-0.5 bg-primary  mb-1 rounded-full transition-opacity ${isOpen ? 'bg-primary opacity-0' : 'opacity-100'}`}></div>
                            <div className={`w-6 h-0.5 bg-primary  rounded-full transition-transform ${isOpen ? 'bg-primary transform -rotate-45 -translate-y-2' : ''}`}></div>
                        </button>

                    </div>

                    {/* Desktop Menu */}
                    <ul className="hidden lsw:flex gap-8 items-center font-body text-primary ">
                        <li className="relative group">
                            <Link
                                href={`/${lang}${wholesalePath}`}
                                className="text-primary font-body transition-colors duration-300 whitespace-nowrap"
                            >
                                {t.wholesale.nav}
                                <span className="absolute left-0 -bottom-1 h-[2px] w-full origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
                            </Link>
                        </li>
                        <li className="relative group">
                            <Link
                                href={`/${lang}/seedlings`}
                                className="text-primary font-body transition-colors duration-300"
                            >
                                {t.header.fruiteSeedlings}
                                <span className="absolute left-0 -bottom-1 h-[2px] w-full origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
                            </Link>
                        </li>
                        <li className="relative group">
                            <Link
                                href={`/${lang}/about-us`}
                                className="text-primary font-body transition-colors duration-300 "
                            >
                                {t.header.aboutUs}
                                <span className="absolute left-0 -bottom-1 h-[2px] w-full origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
                            </Link>
                        </li>
                        <li className="relative group">
                            <Link
                                href={`/${lang}/blog`}
                                className="text-primary font-body transition-colors duration-300"
                            >
                                {t.header.blog}
                                <span className="absolute left-0 -bottom-1 h-[2px] w-full origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
                            </Link>
                        </li>
                        <li className="relative group">
                            <Link
                                href={`/${lang}${calculatorPath}`}
                                className="text-primary font-body transition-colors duration-300 whitespace-nowrap"
                            >
                                {t.footer.calculator}
                                <span className="absolute left-0 -bottom-1 h-[2px] w-full origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
                            </Link>
                        </li>
                    </ul>

                    {/* CTA Button */}
                    <div className='hidden lsw:flex flex-row items-center gap-4'>
                        <div className="hidden gap-4 items-center relative group lsw:block">
                            <div
                                onClick={() => {
                                    handleScroll("contact")
                                }}
                                className="text-primary hover:cursor-pointer font-body transition-colors duration-300"
                            >
                                {t.header.contact}
                                <span className="absolute left-0 -bottom-1 h-[2px] w-full origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
                            </div>

                        </div>
                        <LangSwitcher />
                    </div>
                </div>
            </div>
            {/* Mobile Menu */}
            <div className='  fixed top-[69.34px] left-0 right-0 w-full max-w-[1440px]  mx-auto px-4 '>
                <div
                    className={`h-[2px] w-full bg-primary origin-center transform transition-transform duration-300 ${isOpen ? 'scale-x-100' : 'scale-x-0'
                        }`}
                />
                <div id="mobile-menu" className={`z-50 p-4  bg-[var(--color-secondary-transparent)] backdrop-blur-md  rounded-b-md   transition-all duration-300 ease-in-out overflow-hidden  lsw:hidden ${isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
                    }`}>
                    <ul className="flex flex-col  gap-4 font-body text-xl font-bold text-primary ">
                        <li><Link href={`/${lang}${wholesalePath}`} className='block active:bg-[var(--color-primary)] active:text-[var(--color-secondary)]' onClick={() => setIsOpen(false)}>{t.wholesale.nav}</Link></li>
                        <li><Link href={`/${lang}/seedlings`} className='block active:bg-[var(--color-primary)] active:text-[var(--color-secondary)]' onClick={() => setIsOpen(false)}>{t.header.fruiteSeedlings}</Link></li>
                        <li><Link href={`/${lang}/about-us`} className='block active:bg-[var(--color-primary)] active:text-[var(--color-secondary)]' onClick={() => setIsOpen(false)}>{t.header.aboutUs}</Link></li>
                        <li><Link href={`/${lang}/blog`} className='block active:bg-[var(--color-primary)] active:text-[var(--color-secondary)]' onClick={() => setIsOpen(false)}>{t.header.blog}</Link></li>
                        <li><Link href={`/${lang}${calculatorPath}`} className='block active:bg-[var(--color-primary)] active:text-[var(--color-secondary)]' onClick={() => setIsOpen(false)}>{t.footer.calculator}</Link></li>
                        <li>
                            <button
                                onClick={() => handleScroll("contact")}
                                className='block w-full text-left active:bg-[var(--color-primary)] active:text-[var(--color-secondary)]'
                            >
                                {t.header.contact}
                            </button>
                        </li>
                    </ul>
                    <div
                        className={`h-[2px] my-4 w-full bg-primary origin-center transform transition-transform duration-300 ${isOpen ? 'scale-x-100' : 'scale-x-0'
                            }`}
                    />
                    <div className=' '>
                        <LangSwitcher />
                    </div>
                </div>
            </div>
        </nav>
    );
}
