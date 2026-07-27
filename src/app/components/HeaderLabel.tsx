'use client'

import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { PiTree } from "react-icons/pi";
import { CiApple } from "react-icons/ci";
import { AiOutlineSafetyCertificate } from "react-icons/ai";
import { MdOutlineHealthAndSafety } from "react-icons/md";
import { Translation } from '../[lang]/dictionaries';

const HeaderLabel = ({ t }: { t: Translation }) => {
    const prefersReducedMotion = useReducedMotion();

    const items = [
        { icon: <PiTree size={24} />, label: t.home.baner1 },
        { icon: <CiApple size={26} />, label: t.home.baner2 },
        { icon: <AiOutlineSafetyCertificate size={24} />, label: t.home.baner3 },
        { icon: <MdOutlineHealthAndSafety size={25} />, label: t.home.baner4 },
    ];

    return (
        <div className='bg-secondary flex justify-center shadow-xl'>
            <div className='max-w-screen-sw w-full px-4 py-6'>
                <div className='grid grid-cols-4 max-md:grid-cols-2 gap-4'>
                    {items.map(({ icon, label }, index) => (
                        <motion.div
                            key={index}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.4, delay: index * 0.08 }}
                            className='flex flex-row items-center gap-3 rounded-xl bg-[var(--color-secondary-transparent)] px-4 py-3'
                        >
                            <div className='flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-primary text-secondary-light'>
                                {icon}
                            </div>
                            <span className='text-primary text-base max-md:text-sm font-medium leading-tight'>{label}</span>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default HeaderLabel