'use client'

import React, { useEffect, useState } from 'react'
import MyMap from './ui/MyMap';
import InquiryForm from './InquiryForm';
import { Translation } from '../[lang]/dictionaries';
import { FaPhone } from 'react-icons/fa6';
import { MdEmail } from 'react-icons/md';
import { IoLocationSharp } from 'react-icons/io5';
import { trackContactClick } from '@/lib/analytics';
import { telegramUrl, whatsappUrl } from '@/lib/contactChannels';
import { FaWhatsapp, FaTelegramPlane } from 'react-icons/fa';

const Contact = ({ t }: { t: Translation }) => {

    // The planting calculator links here with the orchard already described.
    const [prefill, setPrefill] = useState('');

    // Read from `window` rather than `useSearchParams()`: that hook opts the
    // whole subtree out of static prerendering, which would have kept the
    // contact details and the form out of the served HTML. The params are only
    // ever needed here, after mount.
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);

        // The planting calculator links here with the orchard already
        // described, so the grower lands on a form that only needs their name
        // and number. Capped because the value is whatever is in the URL, and
        // it ends up in an email.
        const message = params.get('message');
        if (message) {
            setPrefill(message.slice(0, 2000));
        }

        const scrollTo = params.get('scrollTo');
        if (!scrollTo) return;

        // The calculator asks for `contact-form` specifically, because it has
        // already written the grower's message and that is what they need to
        // see. On desktop the form sits beside the contact details at the top
        // of the section, so the section anchor already lands on it and is the
        // better framing — keep it. Only the stacked mobile layout, where the
        // details come first and the form is a screen further down, needs the
        // form itself. 768px is the `md` breakpoint the layout switches at.
        const target =
            scrollTo === 'contact-form' && window.matchMedia('(min-width: 768px)').matches
                ? 'contact'
                : scrollTo;

        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    return (
        <div id='contact' className='bg-secondary-light '>
            <div className='bg-secondary-light flex flex-col px-4 py-[140px] max-md:py-[70px]'>
                <div className='max-w-screen-sw  w-full  mx-auto'>
                    <h2 className='section-heading pb-8'>{t.home.contact.title}</h2>
                    <div className='flex flex-row  max-md:flex-col max-md:gap-16' >
                        {/* scroll-mt keeps the form heading clear of the fixed
                            navbar (69px) when the calculator scrolls straight
                            here. 32 rather than 24 because the page settles
                            about 40px past the smooth-scroll target — the same
                            overshoot the plain #contact anchor has always had —
                            and 96 - 40 would have tucked the heading under the
                            navbar. */}
                        <div id='contact-form' className='scroll-mt-32 flex flex-col max-md:order-2 w-1/2 max-md:w-full md:pr-8'>
                            <InquiryForm
                                t={t}
                                form='contact'
                                initialMessage={prefill}
                                heading={
                                    <h3 className='font-heading text-[32px] leading-none text-primary max-lsw:text-3xl max-md:text-2xl font-bold'>
                                        {t.home.contact.sendMessage}
                                    </h3>
                                }
                            />
                        </div>
                        <div className='h-[500px] w-[1px] bg-gray-300 max-md:hidden'></div>
                        <div className='flex-1 min-w-0 md:pl-8 max-md:order-1 flex flex-col max-md:gap-16 gap-8'>
                            <div className='flex flex-col gap-4'>
                                <h3 className='font-heading   text-[32px] leading-none text-primary  max-lsw:text-3xl max-md:text-2xl font-bold'>{t.home.contact.callUs}</h3>
                                <p className='text-gray-500'>{t.home.contact.callUsText}</p>
                                <div className='flex flex-row items-center gap-4'>
                                    <div className='rounded-full p-2.5 bg-secondary flex flex-col items-center justify-center' >
                                        <FaPhone color='#0E3A27' className='max-md:hidden' size={28} />
                                        <FaPhone color='#0E3A27' className='md:hidden' size={24} />
                                    </div>
                                    <a href="tel:+38163684953" onClick={() => trackContactClick('phone', 'contact')} className='font-heading font-bold text-primary text-[24px] max-md:text-[18px] hover:underline'>+381 63 684 953</a>
                                </div>
                                <div className='flex flex-row flex-wrap gap-3'>
                                    <a
                                        href={whatsappUrl(t.messengers.whatsappMessage)}
                                        target='_blank'
                                        rel='noopener noreferrer'
                                        onClick={() => trackContactClick('whatsapp', 'contact')}
                                        className='inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-[15px] font-semibold text-white
                                                   transition-transform duration-200 hover:-translate-y-0.5 active:scale-95
                                                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary/60'
                                    >
                                        <FaWhatsapp size={20} aria-hidden />
                                        {t.messengers.whatsapp}
                                    </a>
                                    {telegramUrl() && (
                                        <a
                                            href={telegramUrl()!}
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            onClick={() => trackContactClick('telegram', 'contact')}
                                            className='inline-flex items-center gap-2 rounded-full bg-[#229ED9] px-5 py-2.5 text-[15px] font-semibold text-white
                                                       transition-transform duration-200 hover:-translate-y-0.5 active:scale-95
                                                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary/60'
                                        >
                                            <FaTelegramPlane size={18} aria-hidden />
                                            {t.messengers.telegram}
                                        </a>
                                    )}
                                </div>
                            </div>
                            <div className='flex flex-col gap-4'>
                                <h3 className='font-heading   text-[32px] leading-none text-primary  max-lsw:text-3xl max-md:text-2xl font-bold'>{t.home.contact.sendEmail}</h3>
                                <p className='text-gray-500'>{t.home.contact.sendEmailText}</p>
                                <div className='flex flex-row items-center gap-4'>
                                    <div className='rounded-full p-2.5 bg-secondary flex flex-col items-center justify-center' >
                                        <MdEmail color='#0E3A27' className='max-md:hidden' size={28} />
                                        <MdEmail color='#0E3A27' className='md:hidden' size={24} />
                                    </div>
                                    <div className='flex min-w-0 flex-col [overflow-wrap:anywhere]'>
                                        <span className='font-heading font-bold text-primary text-[24px] max-lsw:text-[20px] max-md:text-[18px]'>euroduokalem@yahoo.com</span>
                                        <span className='font-heading font-bold text-primary text-[24px] max-lsw:text-[20px] max-md:text-[18px]'>info@euroduokalem.com</span>

                                    </div>
                                </div>

                            </div>
                            <div className='flex flex-col gap-4'>
                                <h3 className='font-heading   text-[32px] leading-none text-primary  max-lsw:text-3xl max-md:text-2xl font-bold'>{t.home.contact.visitUs}</h3>
                                <p className='text-gray-500'>{t.home.contact.visitUsText}</p>
                                <div className='flex flex-row items-center gap-4'>
                                    <div className='rounded-full p-2.5 bg-secondary flex flex-col items-center justify-center' >
                                        <IoLocationSharp color='#0E3A27' className='max-md:hidden' size={28} />
                                        <IoLocationSharp color='#0E3A27' className='md:hidden' size={24} />
                                    </div>
                                    <a
                                        href="https://www.google.com/maps/place/Euro+Duo+Kalem+Rasadnik/data=!4m2!3m1!1s0x0:0xb2577c11a9e5618d?sa=X&ved=1t:2428&ictx=111"
                                        target="_blank"
                                        rel="noopener noreferrer" className='font-heading font-bold text-primary text-[24px] max-md:text-[18px] hover:underline'>{t.home.contact.location}</a>

                                </div>

                            </div>

                        </div>
                    </div>

                </div>

            </div>
            <div className='w-full h-[500px] max-md:hidden max-md:w-full max-md:h-[500px] '>
                <MyMap />
            </div>
            <div className='w-1/2 md:hidden  max-md:w-full max-md:h-[500px] '>
                <MyMap />
            </div>
        </div>
    )
}

export default Contact