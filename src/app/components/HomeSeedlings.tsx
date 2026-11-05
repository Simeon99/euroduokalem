'use client'

import Image from 'next/image';
import React from 'react'

import { PiChecksBold } from "react-icons/pi";
import Button from './ui/Button';
import { Translation } from '../[lang]/dictionaries';
import { splitBold } from './ui/SplitText';
import { useParams, useRouter } from 'next/navigation';

const HomeSeedlings = ({ t }: { t: Translation }) => {

    const params = useParams();
    const lang = params?.lang as string;

    const router = useRouter();
    return (
        <div className='flex  justify-center px-4 bg-secondary'>
            <div className='max-w-screen-sw  w-full flex flex-row max-md:flex-col    py-16 max-md:py-2  items-center gap-16 justify-between'>
                <div className='flex flex-col flex-1 py-8 gap-4'>
                    <h2 className='section-heading py-8'>{t.home.seedlingsTitle}</h2>
                    {/* Mobile image */}
                    <div className="md:hidden relative w-full h-[500px] overflow-hidden rounded-xl shadow-lg">
                        <Image
                            src="/images/home/seedling.png"
                            alt={t.home.seedlingPhotoAlt}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>
                    <div className='flex flex-col gap-4 '>
                        {t.home.seedlings.map((i, index) => {
                                return (
                                    <div key={index} className='flex flex-row items-center gap-4'>
                                        <div className='flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-primary text-secondary-light'>
                                            <PiChecksBold size={18} />
                                        </div>
                                        <div>
                                            <p className='text-2xl max-md:text-xl'>{splitBold(i)}</p>
                                        </div>
                                    </div>
                                )
                        })}
                    </div>
                    <div className='w-[200px] pt-8'>
                        <Button label={t.home.seedlingsBtn} onClick={() => router.push(`/${lang}/seedlings`)} />
                    </div>
                </div>
                {/* Desktop image */}
                <div className='max-md:hidden'>
                    <Image
                        className="rounded-xl shadow-lg max-lsw:hidden"
                        alt={t.home.seedlingPhotoAlt}
                        width={416}
                        height={566}
                        src={'/images/home/seedling.png'}
                    />
                    <Image
                        className="rounded-xl shadow-lg lsw:hidden"
                        alt={t.home.seedlingPhotoAlt}
                        width={300}
                        height={566}
                        src={'/images/home/seedling.png'}
                    />
                </div>
            </div>
        </div>
    )
}

export default HomeSeedlings