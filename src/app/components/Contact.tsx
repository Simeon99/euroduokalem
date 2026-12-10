'use client'

import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Input from './ui/Input'
import Button from './ui/Button';
import MyMap from './ui/MyMap';
import { Translation } from '../[lang]/dictionaries';
import { FaPhone } from 'react-icons/fa6';
import { MdEmail } from 'react-icons/md';
import { IoLocationSharp } from 'react-icons/io5';
import CountryCodeSelector from './ui/CountryCodeSelector';
import InquiryQualifiers from './ui/InquiryQualifiers';
import { OTHER_COUNTRY, inquiryPriority, isPhonePrefixOnly, isQuantityKey } from '@/lib/inquiry';
import { trackContactClick, trackEvent } from '@/lib/analytics';
import { telegramUrl, whatsappUrl } from '@/lib/contactChannels';
import { FaWhatsapp, FaTelegramPlane } from 'react-icons/fa';
import { useParams } from 'next/navigation';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type StatusType = 'idle' | 'sending' | 'success' | 'error';

const emptyForm = { name: '', email: '', message: '', phone: '', country: '', quantity: '' };

const Contact = ({ t }: { t: Translation }) => {

    const params = useParams();
    const lang = params?.lang as string;

    const [formData, setFormData] = useState(emptyForm);
    // Calling-code country; follows the delivery country until a number is typed.
    const [phoneIso, setPhoneIso] = useState('RS');
    const [status, setStatus] = useState<{ type: StatusType; message: string }>({ type: 'idle', message: '' });

    const isValid =
        formData.name.trim() !== '' &&
        formData.message.trim() !== '' &&
        formData.country !== '' &&
        formData.quantity !== '' &&
        EMAIL_REGEX.test(formData.email);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Phone is optional; every other field is required before attempting to send.
        if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim() || !formData.country || !formData.quantity) {
            setStatus({ type: 'error', message: t.home.contact.status.error });
            return;
        }

        if (!EMAIL_REGEX.test(formData.email)) {
            setStatus({ type: 'error', message: t.home.contact.status.validationEmailError });
            return;
        }

        setStatus({ type: 'sending', message: t.home.contact.status.sending });

        try {
            const res = await fetch('/api/sendEmail', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, lang }),
            });

            if (res.ok) {
                trackEvent('generate_lead', {
                    form: 'contact',
                    country: formData.country,
                    quantity: formData.quantity,
                    priority: isQuantityKey(formData.quantity) ? inquiryPriority(formData.quantity) : undefined,
                });
                setStatus({ type: 'success', message: t.home.contact.status.success });
                setFormData(emptyForm);
            } else {
                // The mail provider's own spam filter rejects some messages
                // outright (short/generic text, look-alike test addresses) —
                // that is not a transient failure, so it gets a distinct
                // message telling the visitor what actually happened instead
                // of the generic "try again later".
                const data = await res.json().catch(() => null);
                setStatus({
                    type: 'error',
                    message: data?.error === 'spam_rejected'
                        ? t.home.contact.status.spamRejected
                        : t.home.contact.status.error,
                });
            }
        } catch (error) {
            console.error('Error sending contact form:', error);
            setStatus({ type: 'error', message: t.home.contact.status.error });
        }
    };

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
            setFormData((prev) => ({ ...prev, message: message.slice(0, 2000) }));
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
                            <h3 className='font-heading text-[32px] leading-none text-primary  max-lsw:text-3xl max-md:text-2xl font-bold'>{t.home.contact.sendMessage}</h3>
                            <p className='mt-2 text-[13px] text-red-600'>{t.home.contact.requiredHint}</p>
                            <Input
                                label={t.home.contact.name}
                                name="name"
                                // placeholder="Unesite ime i prezime"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                label={t.home.contact.email}
                                name="email"
                                // placeholder="Unesite email adresu"
                                value={formData.email}
                                type="email"
                                onChange={handleChange}
                                required
                            />
                            <div className='flex flex-row gap-4 items-end justify-center'>
                                <CountryCodeSelector
                                    iso={phoneIso}
                                    onIsoChange={setPhoneIso}
                                    onSelect={(code) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            phone: code + ' ' // adds country code prefix
                                        }))
                                    }
                                />
                                <Input
                                    label={t.home.contact.phone}
                                    name="phone"
                                    value={formData.phone}
                                    type="tel"
                                    onChange={handleChange}
                                />
                            </div>
                            <p className='mt-1.5 text-[13px] text-gray-500'>{t.home.contact.phoneHint}</p>
                            <InquiryQualifiers
                                t={t}
                                country={formData.country}
                                quantity={formData.quantity}
                                onChange={(field, value) => {
                                    if (field === 'country' && value !== OTHER_COUNTRY && isPhonePrefixOnly(formData.phone)) {
                                        setPhoneIso(value);
                                    }
                                    setFormData((prev) => ({ ...prev, [field]: value }));
                                }}
                            />
                            <Input
                                label={t.home.contact.message}
                                name="message"
                                // placeholder="Unesite email adresu"
                                value={formData.message}
                                type="text"
                                onChange={handleChange}
                                isTextarea
                                required
                            />
                            <div className='w-full pt-8'>
                                <Button label={t.home.contact.button} onClick={handleSubmit} disabled={!isValid || status.type === 'sending'} />
                            </div>
                            <AnimatePresence mode="wait">
                            {status.type !== 'idle' && (
                                <motion.div
                                    key={status.type}
                                    role="status"
                                    aria-live="polite"
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ duration: 0.2 }}
                                    className={`mt-4 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium
                                            ${status.type === 'sending'
                                            ? 'border-blue-200 bg-blue-50 text-blue-800'
                                            : status.type === 'success'
                                                ? 'border-green-200 bg-green-50 text-green-800'
                                                : 'border-red-200 bg-red-50 text-red-800'
                                        }`}
                                >
                                    {status.type === 'sending' ? (
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-b-transparent" />
                                    ) : status.type === 'success' ? (
                                        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                            <path
                                                fillRule="evenodd"
                                                d="M16.707 5.293a1 1 0 010 1.414l-7.071 7.071a1 1 0 01-1.414 0L3.293 9.85a1 1 0 111.414-1.414l3.1 3.1 6.364-6.364a1 1 0 011.536.121z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    ) : (
                                        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                            <path
                                                fillRule="evenodd"
                                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-5a1 1 0 112 0 1 1 0 01-2 0zm1-8a1 1 0 00-1 1v5a1 1 0 002 0V6a1 1 0 00-1-1z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}

                                    <span>{status.message}</span>
                                </motion.div>
                            )}
                            </AnimatePresence>
                        </div>
                        <div className='h-[500px] w-[1px] bg-gray-300 max-md:hidden'></div>
                        <div className='flex-1 md:pl-8 max-md:order-1 flex flex-col max-md:gap-16 gap-8'>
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
                                    <div className='flex flex-col'>
                                        <span className='font-heading font-bold text-primary text-[24px] max-md:text-[18px] '>euroduokalem@yahoo.com</span>
                                        <span className='font-heading font-bold text-primary text-[24px] max-md:text-[18px] '>info@euroduokalem.com</span>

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