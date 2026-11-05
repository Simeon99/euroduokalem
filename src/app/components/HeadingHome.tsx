import React from 'react'
import ImageCarousel from './ui/ImageCarousel'
import { Translation } from '../[lang]/dictionaries'
import Image from 'next/image'

const HeadingHome = ({ t }: { t: Translation }) => {
    return (
        <div className='bg-secondary-light flex justify-center '>

            <div className='max-w-screen-sw  w-full'>



                <div className='grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_460px] gap-16 max-lg:gap-[56px] items-center pt-[140px] max-md:pt-[96px] pb-[70px] px-[16px]'>
                    <div className='flex flex-col gap-[32px] items-start'>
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
                            <h2 className='section-heading py-8 text-left max-w-[700px]'>{t.home.heading}</h2>

                        </div>
                        {/* 20px on a phone gave Russian a 27-character measure —
                            half the 45–75 that reads comfortably — so the paragraph
                            became a 22-line ribbon. A clamp buys the line length
                            back. Deliberately NOT two `max-*` steps: Tailwind emits
                            this project's custom @theme breakpoints (xsw/ssw/...)
                            before its built-ins, so `max-md:` silently overrides
                            `max-xsw:` on a phone no matter which value is smaller. */}
                        <p className='text-left text-pretty leading-relaxed text-[clamp(17px,3.6vw,24px)] max-w-full'>
                            {t.home.desc}
                        </p>

                    </div>
                    <div className='w-full'>
                        <ImageCarousel t={t} />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default HeadingHome