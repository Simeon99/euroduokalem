import React from 'react'
import ImageCarousel from './ui/ImageCarousel'
import { Translation } from '../[lang]/dictionaries'
import Image from 'next/image'

const HeadingHome = ({ t }: { t: Translation }) => {
    return (
        <div className='bg-secondary-light flex justify-center '>

            <div className='max-w-screen-sw  w-full'>



                <div className='flex flex-col gap-[32px] items-center pt-[140px] max-md:pt-[96px] px-[16px]'>
                    <div className='flex flex-row gap-4 max-msw:flex-col max-msw:items-center'>
                        <Image
                            src="/images/home/20y_EDK_final.png" // put image in /public
                            alt="Euro Duo Kalem 20 Years"
                            width={150}
                            height={150}
                            className="object-contain  top-9 right-9 max-msw:hidden"
                            priority
                        />
                        <Image
                            src="/images/home/20y_EDK_final.png" // put image in /public
                            alt="Euro Duo Kalem 20 Years"
                            width={120}
                            height={120}
                            className="object-contain  top-9 right-9 msw:hidden"
                            priority
                        />
                        <h2 className='section-heading py-8 text-center max-w-[700px]'>{t.home.heading}</h2>

                    </div>
                    {/* Left-aligned, not justified, below 640px. Justifying a
                        ~35-character measure forces the browser to stretch the
                        few spaces a line has; Russian's long words leave very
                        few, so it opened rivers of whitespace down the whole
                        paragraph. Same call as SeedlingPresentationTipe1. */}
                    {/* 20px on a phone gave Russian a 27-character measure —
                        half the 45–75 that reads comfortably — so the paragraph
                        became a 22-line ribbon. A clamp buys the line length
                        back. Deliberately NOT two `max-*` steps: Tailwind emits
                        this project's custom @theme breakpoints (xsw/ssw/...)
                        before its built-ins, so `max-md:` silently overrides
                        `max-xsw:` on a phone no matter which value is smaller. */}
                    <p className='text-center max-ssw:text-left text-pretty leading-relaxed text-[clamp(17px,3.6vw,24px)] max-w-[70%] max-md:max-w-full'>
                        {t.home.desc}
                    </p>

                </div>
                <div className=' mt-[140px] pb-[70px] px-4'>
                    <ImageCarousel />
                </div>
            </div>
        </div>
    )
}

export default HeadingHome