'use client'

import Image from 'next/image'
import React, { useEffect, useState } from 'react'
import { Translation } from '../[lang]/dictionaries'

const images = [
    "/images/home/message-image.jpg",
    "/images/home/message-image1.jpeg",
    "/images/home/message-image2.JPG",
];

const HomeMessage = ({ t }: { t: Translation }) => {

    const [index, setIndex] = useState(0);

    useEffect(() => {
        const id = setInterval(() => {
            setIndex((i) => (i + 1) % images.length);
        }, 4000); // change every 4s
        return () => clearInterval(id);
    }, []);

    return (
        <div className='flex flex-col items-center px-4'>
            <div className='max-w-screen-sw  w-full flex flex-row max-md:flex-col shadow-lg rounded-xl'>

                <div className=" relative w-full h-[685px] max-md:h-[394px] overflow-hidden rounded-xl ">
                    {images.map((src, i) => (
                        <Image
                            key={src}
                            src={src}
                            alt=""
                            fill
                            sizes="(max-width: 768px) 100vw, 60vw"
                            className={`absolute inset-0 object-cover transition-opacity duration-[1300ms] ease-in-out
                ${i === index ? "opacity-100" : "opacity-0"}`}
                        />
                    ))}
                </div>
                <div className='h-[685px] max-md:h-auto max-md:py-10 bg-secondary-light rounded-xl -ml-5 max-md:ml-0 max-md:-mt-5 z-20 flex flex-col justify-center gap-8 px-8 max-md:px-6'>
                    <p className='text-primary font-heading text-5xl max-w-[650px] max-lsw:text-4xl max-md:text-2xl text-balance'>{t.home.message}</p>
                    {/* The message asks the visitor to write early, so the way
                        to do it sits right under it. */}
                    <a
                        href='#contact'
                        className='w-fit max-xsw:w-full rounded-xl bg-[var(--color-orange-deep)] px-8 py-4 text-center font-heading text-lg font-bold text-white
                                   transition-[background-color,transform] duration-200 hover:bg-[var(--color-orange-deep-hover)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]
                                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-orange-deep)] focus-visible:ring-offset-2'
                    >
                        {t.home.priceListBtn}
                    </a>
                </div>
            </div>
        </div>
    )
}

export default HomeMessage