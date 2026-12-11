"use client"
import React, { useContext, createContext, useEffect } from "react"
import { scrollToSection } from "@/lib/scrollToSection"

interface INavbarItem {
    scrollTo: (sectionId: string | '') => void;
}

const NavbarContext = createContext<INavbarItem | null>(null);

export default function NavbarProvider({ children }: { children: React.ReactNode }) {
    const scrollTo = (section: string) => {
        scrollToSection(section);
    };

    // Plain in-page links (`<a href="#contact">` in server components such as
    // the FAQ or "Wholesale at a glance") get the same navbar-aware scroll.
    // A native hash jump would leave the heading under the sticky navbar.
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
            const id = link?.getAttribute('href')?.slice(1);
            if (!id) return;
            if (scrollToSection(id)) e.preventDefault();
        };
        document.addEventListener('click', onClick);
        return () => document.removeEventListener('click', onClick);
    }, []);

    return (
        <NavbarContext.Provider
            value={{
                scrollTo
            }}
        >
            {children}
        </NavbarContext.Provider>
    )
}

export const useNavbar = (): INavbarItem => {

    const context = useContext(NavbarContext);

    if (!context) {
        throw new Error("Calling useNavbar() must be within a NavbarProvider.");
    }
    return context;
}
