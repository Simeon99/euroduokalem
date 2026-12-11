'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiChevronRight, FiPhone } from 'react-icons/fi';
import LangSwitcher, { LangSegmented } from './LanguageSwitcher';
import { Translation } from '../[lang]/dictionaries';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useNavbar } from '../context/NavbarContext';
import { DEFAULT_LANG, isValidLang } from '@/lib/locale';
import { CALCULATOR_PATHS } from '@/lib/plantingCalculator';
import { WHOLESALE_PATHS } from '@/lib/wholesale';
import { trackContactClick } from '@/lib/analytics';

export default function Navbar({ t }: { t: Translation }) {
    const params = useParams();
    const lang = params?.lang as string;
    const safeLang = isValidLang(lang) ? lang : DEFAULT_LANG;

    // The calculator's slug differs per language, so the link needs a
    // validated locale rather than whatever is in the URL segment.
    const calculatorPath = CALCULATOR_PATHS[safeLang];
    const wholesalePath = WHOLESALE_PATHS[safeLang];
    const { scrollTo } = useNavbar();
    const router = useRouter();
    const pathname = usePathname() ?? '';

    const [isOpen, setIsOpen] = useState(false);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const close = () => setIsOpen(false);

    const links = [
        { href: `/${lang}${wholesalePath}`, label: t.wholesale.nav },
        { href: `/${lang}/seedlings`, label: t.header.fruiteSeedlings },
        { href: `/${lang}/about-us`, label: t.header.aboutUs },
        { href: `/${lang}/blog`, label: t.header.blog },
        { href: `/${lang}${calculatorPath}`, label: t.footer.calculator },
    ];
    const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

    // Close the mobile menu whenever the route changes.
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    // While the mobile menu is open: the page behind it does not scroll,
    // Escape closes it (and returns focus to the toggle), and widening the
    // window to the desktop layout closes it too.
    useEffect(() => {
        if (!isOpen) return;
        const root = document.documentElement;
        const previousOverflow = root.style.overflow;
        root.style.overflow = 'hidden';
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
                toggleRef.current?.focus();
            }
        };
        const desktop = window.matchMedia('(min-width: 1080px)');
        const onDesktop = () => desktop.matches && setIsOpen(false);
        window.addEventListener('keydown', onKey);
        desktop.addEventListener('change', onDesktop);
        return () => {
            root.style.overflow = previousOverflow;
            window.removeEventListener('keydown', onKey);
            desktop.removeEventListener('change', onDesktop);
        };
    }, [isOpen]);

    const handleScroll = (section: string) => {
        setIsOpen(false);
        if (pathname === `/${lang}` || pathname === `/${lang}/`) {
            // Wait a frame so the scroll lock is released before scrolling.
            requestAnimationFrame(() => scrollTo(section));
        } else {
            router.push(`/${safeLang}?scrollTo=${section}`);
        }
    };

    return (
        <nav className="sticky top-0 z-60 w-full px-4 pt-2">
            {/* Mobile backdrop: dims the page and closes the menu on tap. */}
            <div
                aria-hidden
                onClick={close}
                className={`fixed inset-0 bg-primary/30 transition-opacity duration-300 lsw:hidden ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            />

            <div className={`relative w-full bg-[rgba(246,248,245,0.82)] backdrop-blur-md backdrop-saturate-150 ring-1 ring-primary/10 rounded-md ${isOpen ? 'rounded-b-none' : 'shadow-md'} max-w-[1440px] mx-auto px-4`}>
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    {/* Logo */}
                    <Link href={`/${lang}/`} onClick={close} className="text-2xl font-bold text-primary font-heading py-2">
                        <Image
                            src={'/images/home/logo EDK.svg'}
                            alt="Euro Duo Kalem"
                            width={60}
                            height={30}
                        />
                    </Link>

                    {/* Hamburger (mobile)
                        The horizontal menu switches to the burger at `lsw`
                        (1080px), not `md` (768px). A fourth item does not fit:
                        at 768px the four links plus the contact CTA and the
                        language switcher need 737px in Serbian and 816px in
                        Russian against 704px of bar, so the labels wrapped onto
                        two lines. Three items fitted; four do not. */}
                    <button
                        ref={toggleRef}
                        type="button"
                        onClick={() => setIsOpen((open) => !open)}
                        aria-label={isOpen ? t.header.menuClose : t.header.menuOpen}
                        aria-expanded={isOpen}
                        aria-controls="mobile-menu"
                        className="lsw:hidden -mr-2 flex h-11 w-11 items-center justify-center rounded-lg
                                   transition-colors active:bg-primary/[0.08]
                                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                    >
                        <span aria-hidden className="relative block h-3.5 w-6">
                            <span className={`absolute left-0 top-0 h-0.5 w-6 rounded-full bg-primary transition-transform duration-300 ease-[var(--ease-out-strong)] ${isOpen ? 'translate-y-[6px] rotate-45' : ''}`} />
                            <span className={`absolute left-0 top-[6px] h-0.5 w-6 rounded-full bg-primary transition-opacity duration-200 ${isOpen ? 'opacity-0' : ''}`} />
                            <span className={`absolute left-0 top-3 h-0.5 w-6 rounded-full bg-primary transition-transform duration-300 ease-[var(--ease-out-strong)] ${isOpen ? '-translate-y-[6px] -rotate-45' : ''}`} />
                        </span>
                    </button>

                    {/* Desktop Menu */}
                    <ul className="hidden lsw:flex gap-8 items-center font-body font-medium text-primary">
                        {links.map((link) => {
                            const current = isCurrent(link.href);
                            return (
                                <li key={link.href} className="relative group">
                                    <Link
                                        href={link.href}
                                        aria-current={current ? 'page' : undefined}
                                        className="text-primary font-body transition-colors duration-300 whitespace-nowrap"
                                    >
                                        {link.label}
                                        <span className={`absolute left-0 -bottom-1 h-[2px] w-full origin-center bg-primary transition-transform duration-300 group-hover:scale-x-100 ${current ? 'scale-x-100' : 'scale-x-0'}`} />
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    {/* CTA Button */}
                    <div className='hidden lsw:flex flex-row items-center gap-4'>
                        <div className="hidden gap-4 items-center relative group lsw:block">
                            <button
                                type="button"
                                onClick={() => handleScroll('contact')}
                                className="text-primary hover:cursor-pointer font-body font-medium transition-colors duration-300"
                            >
                                {t.header.contact}
                                <span className="absolute left-0 -bottom-1 h-[2px] w-full origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
                            </button>
                        </div>
                        <LangSwitcher />
                    </div>
                </div>
            </div>

            {/* Mobile Menu — attached under the bar (the sticky nav is its
                containing block), so no hard-coded navbar height. `inert`
                while closed keeps its links out of the tab order and away
                from screen readers. */}
            <div
                id="mobile-menu"
                inert={!isOpen}
                className={`absolute inset-x-4 top-full lsw:hidden origin-top overflow-y-auto overscroll-contain
                            max-h-[calc(100dvh-5rem)] rounded-b-xl border-t border-primary/10
                            bg-[rgba(246,248,245,0.94)] backdrop-blur-md backdrop-saturate-150 ring-1 ring-primary/10
                            shadow-[0_28px_48px_-16px_rgba(14,58,39,0.45)]
                            transition-[opacity,transform] duration-300 ease-[var(--ease-out-strong)]
                            ${isOpen ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'}`}
            >
                <ul className="divide-y divide-primary/[0.08] px-2 pt-2">
                    {links.map((link, i) => {
                        const current = isCurrent(link.href);
                        return (
                            <li
                                key={link.href}
                                style={{ transitionDelay: isOpen ? `${50 + i * 35}ms` : '0ms' }}
                                className={`motion-safe:transition-[opacity,transform] motion-safe:duration-300 motion-safe:ease-[var(--ease-out-strong)]
                                            ${isOpen ? 'translate-y-0 opacity-100' : 'motion-safe:-translate-y-1 opacity-0'}`}
                            >
                                <Link
                                    href={link.href}
                                    onClick={close}
                                    aria-current={current ? 'page' : undefined}
                                    className="group flex min-h-14 [@media(max-height:640px)]:min-h-12 items-center justify-between gap-4 rounded-lg px-3
                                               font-heading text-[20px] font-semibold leading-tight text-primary
                                               transition-colors active:bg-primary/[0.07]
                                               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                >
                                    {link.label}
                                    {current ? (
                                        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-orange-deep)]" />
                                    ) : (
                                        <FiChevronRight aria-hidden className="h-5 w-5 shrink-0 text-primary/35 transition-transform duration-200 group-active:translate-x-0.5" />
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                <div className="mt-2 flex flex-col gap-5 border-t border-primary/10 px-5 pb-5 pt-5">
                    <div>
                        <p className="mb-2 text-[13px] font-medium text-primary/60">{t.header.language}</p>
                        <LangSegmented label={t.header.language} onChange={close} />
                    </div>

                    <div className="flex flex-col gap-1">
                        <button
                            type="button"
                            onClick={() => handleScroll('contact')}
                            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-orange-deep)]
                                       font-heading text-[17px] font-bold text-white
                                       transition-[background-color,transform] duration-200 ease-[var(--ease-out-strong)]
                                       hover:bg-[var(--color-orange-deep-hover)] active:scale-[0.98]
                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
                        >
                            {t.header.contact}
                            <FiArrowRight aria-hidden />
                        </button>
                        <a
                            href="tel:+38163684953"
                            onClick={() => trackContactClick('phone', 'menu')}
                            className="flex min-h-11 items-center justify-center gap-2 rounded-lg text-[15px] font-semibold text-primary
                                       transition-colors active:bg-primary/[0.07]
                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                            <FiPhone aria-hidden className="h-4 w-4" />
                            +381 63 684 953
                        </a>
                    </div>
                </div>
            </div>
        </nav>
    );
}
