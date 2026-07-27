'use client'

import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { TbChecks } from 'react-icons/tb'
import { PiTreeThin } from 'react-icons/pi'
import { LuEarth } from 'react-icons/lu'
import { GoPerson } from 'react-icons/go'
import { Translation } from '../[lang]/dictionaries'

const WhyChooseUs = ({ t }: { t: Translation }) => {
    const prefersReducedMotion = useReducedMotion()

    // Reuses the existing, already-translated "benefiti" copy from the About
    // page so the home page surfaces the same trust points without duplicating
    // (or inventing) content.
    const benefits = [
        { icon: <TbChecks size={32} />, ...t.aboutUs.benefiti.benegit1 },
        { icon: <PiTreeThin size={32} />, ...t.aboutUs.benefiti.benegit2 },
        { icon: <LuEarth size={32} />, ...t.aboutUs.benefiti.benegit3 },
        { icon: <GoPerson size={32} />, ...t.aboutUs.benefiti.benegit4 },
    ]

    return (
        <div className='bg-secondary-light flex justify-center px-4 py-[140px] max-md:py-[70px]'>
            <div className='max-w-screen-sw w-full flex flex-col gap-12'>
                <div className='flex flex-col gap-4'>
                    <h2 className='section-heading'>{t.home.whyUs.title}</h2>
                    <p className='text-gray-600 text-xl max-md:text-lg max-w-[640px]'>{t.home.whyUs.subtitle}</p>
                </div>

                <div className='grid grid-cols-4 max-lsw:grid-cols-2 max-ssw:grid-cols-1 gap-6'>
                    {benefits.map((benefit, index) => (
                        <motion.div
                            key={index}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.4, delay: index * 0.08 }}
                            className='flex flex-col gap-4 rounded-2xl bg-white p-8 shadow-md hover:shadow-xl transition-shadow duration-300'
                        >
                            <div className='flex items-center justify-center w-14 h-14 shrink-0 rounded-full bg-primary text-secondary-light'>
                                {benefit.icon}
                            </div>
                            <h3 className='font-heading text-2xl font-bold text-primary leading-tight'>{benefit.title}</h3>
                            <p className='text-gray-600 leading-relaxed'>{benefit.text}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default WhyChooseUs
