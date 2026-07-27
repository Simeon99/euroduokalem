'use client'

import React, { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { IoIosArrowDown } from 'react-icons/io'
import { Translation } from '../[lang]/dictionaries'

const Faq = ({ t }: { t: Translation }) => {
    const prefersReducedMotion = useReducedMotion()
    const [openIndex, setOpenIndex] = useState<number | null>(0)

    const toggle = (index: number) => {
        setOpenIndex((current) => (current === index ? null : index))
    }

    return (
        <div className='flex justify-center px-4'>
            <div className='max-w-screen-sw w-full flex flex-col gap-12'>
                <h2 className='section-heading'>{t.home.faq.title}</h2>

                <div className='flex flex-col'>
                    {t.home.faq.items.map((item, index) => {
                        const isOpen = openIndex === index
                        const panelId = `faq-panel-${index}`
                        const buttonId = `faq-button-${index}`

                        return (
                            <div key={index} className='border-b border-secondary'>
                                <h3>
                                    <button
                                        id={buttonId}
                                        type='button'
                                        aria-expanded={isOpen}
                                        aria-controls={panelId}
                                        onClick={() => toggle(index)}
                                        className='flex w-full items-center justify-between gap-6 py-6 text-left hover:cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-primary)] rounded-sm'
                                    >
                                        <span className='font-heading text-2xl max-md:text-xl font-bold text-primary transition-colors duration-200 group-hover:text-[var(--color-orange-deep)]'>
                                            {item.q}
                                        </span>
                                        <IoIosArrowDown
                                            size={26}
                                            className={`shrink-0 text-primary transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                                        />
                                    </button>
                                </h3>

                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            id={panelId}
                                            role='region'
                                            aria-labelledby={buttonId}
                                            initial={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                                            animate={prefersReducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                                            exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                                            className='overflow-hidden'
                                        >
                                            <p className='pb-6 pr-10 text-lg max-md:text-base text-gray-600 leading-relaxed'>
                                                {item.a}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )
                    })}
                </div>

                <div>
                    <a
                        href='#contact'
                        className='inline-flex items-center gap-2 font-heading font-bold text-lg text-primary hover:text-[var(--color-orange-deep)] transition-colors duration-200'
                    >
                        {t.home.faq.cta}
                        <IoIosArrowDown size={20} className='-rotate-90' />
                    </a>
                </div>
            </div>
        </div>
    )
}

export default Faq
