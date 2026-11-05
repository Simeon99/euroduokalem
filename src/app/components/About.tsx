import React from 'react'
import { Locale, Translation } from '../[lang]/dictionaries'
import Image from 'next/image'
import { TbChecks } from 'react-icons/tb'
import { PiTreeThin } from 'react-icons/pi'
import { LuEarth } from 'react-icons/lu'
import { GoPerson } from 'react-icons/go'
import VerticalVideoGallery from './VerticalVideoGallery'
import SeedlingsPath from './SeedlingsPath'
import { ORCHARD_THUMBNAILS, ORCHARD_VIDEO_IDS } from '@/lib/orchardVideo'

const About = ({ t, lang }: { t: Translation; lang: Locale }) => {
    const videos = [
        // Same real-orchard sour cherry Short used on the home page's proof
        // section — reusing its thumbnail here too. Shown first. The
        // Russian site links a separate cut (and matching poster) with a
        // Russian voiceover and caption.
        { id: ORCHARD_VIDEO_IDS[lang], title: t.aboutUs.ytVideos[4].title, poster: ORCHARD_THUMBNAILS[lang] },
        { id: "lyF7cPUOs9U", title: t.aboutUs.ytVideos[0].title, poster: '/images/about/thubnail1.png' },
        { id: "JBWNHtacwF8", title: t.aboutUs.ytVideos[3].title, poster: '/images/about/thubnail4.png' },
        { id: "9SCulActjY8", title: t.aboutUs.ytVideos[1].title, poster: '/images/about/thubnail3.png' },
        { id: "gQ350ueXsH0", title: t.aboutUs.ytVideos[2].title, poster: '/images/about/thubnail2.png' },
        // No custom local poster shipped for this one — falls back to
        // YouTube's own thumbnail (see next.config.ts remotePatterns).
        { id: "j_n1a18I1qI", title: t.aboutUs.ytVideos[5].title },
    ]

    // The desktop and mobile blocks below lay the benefits out differently — a
    // narrow column between two image stacks, versus a stack of text-then-photo
    // — but they say the same four things. Only the layout is written twice;
    // the copy and icons come from here.
    const benefits = [
        { Icon: TbChecks, ...t.aboutUs.benefiti.benegit1, image: '/images/about/procvetaleSadnice.jpeg' },
        { Icon: PiTreeThin, ...t.aboutUs.benefiti.benegit2, image: '/images/about/tresnje.jpg' },
        { Icon: LuEarth, ...t.aboutUs.benefiti.benegit3, image: '/images/about/kruske.jpg' },
        { Icon: GoPerson, ...t.aboutUs.benefiti.benegit4, image: '/images/about/sadnice.jpeg' },
    ]

    // Real paragraphs. `formatTextWithBreaks` turned the blank lines into pairs
    // of `<br>` inside a single `<p>`, so three paragraphs of copy reached the
    // page as one run-on block with gaps drawn into it.
    const story = t.aboutUs.sveOnamaText.split(/\n{2,}/).filter(Boolean)

    return (
        <>
            <div className=''>
                <div className='flex justify-center px-4'>
                    <div className='max-w-screen-sw  w-full '>
                        {/* The badge used to carry `top-9 right-9` with nothing to
                            position against, so it sat centred above the title and
                            pushed it down the page. Anchored to the corner it was
                            written for, the heading is the first thing you read;
                            below `md` it goes back above the title so it cannot
                            collide with the centred text. */}
                        <div className='relative flex flex-col items-center mt-16'>
                            <Image
                                src="/images/home/20y_EDK_final.png"
                                alt="Euro Duo Kalem 20 Years"
                                width={150}
                                height={150}
                                className="object-contain md:absolute md:top-0 md:right-0 max-md:pb-4"
                                priority
                            />
                            <h1 className='font-heading  text-6xl text-primary  py-8 max-lsw:text-5xl max-md:text-4xl font-bold text-center max-w-[700px]'>{t.aboutUs.title}</h1>
                            <p className='text-center text-[24px] max-md:text-[20px] max-w-[70%] max-md:max-w-full'>
                                {t.aboutUs.text}
                            </p>
                        </div>

                        <div className='flex flex-col items-center mt-16'>
                            <div className='animate-slide-in-left pr-[25%] max-xsw:pr-0 max-xsw:self-start '>
                                <h2 className='leading-none font-heading  text-6xl text-[#8B8B8B] max-lsw:text-5xl max-md:text-4xl font-bold'>{t.aboutUs.subtitle1}</h2>
                            </div>
                            <div className='animate-slide-in-right pl-[25%] max-xsw:pl-0 max-xsw:self-end'>
                                <h2 className=' leading-none font-heading text-6xl text-primary  max-lsw:text-5xl max-md:text-4xl font-bold'>{t.aboutUs.subtitle2}</h2>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Desktop */}
                <div className='max-md:hidden'>
                    <div className='flex justify-center'>
                        <div className='flex flex-row justify-between h-[1100px] mt-36 max-w-screen-sw  w-full '>
                            <div className='w-1/3 h-full flex flex-col justify-between'>
                                <div className='w-full h-[500px]'>
                                    <Image
                                        src="/images/about/procvetaleSadnice.jpeg"
                                        alt={t.aboutUs.benefiti.benegit1.title}
                                        width={400}
                                        height={300}
                                        className="rounded-r-2xl w-full h-full object-cover"
                                    />
                                </div>
                                <div className='w-full h-[500px]'>
                                    <Image
                                        src="/images/about/grozdje.jpeg"
                                        alt={t.aboutUs.benefiti.benegit3.title}
                                        width={400}
                                        height={300}
                                        className="rounded-r-2xl w-full h-full object-cover"
                                    />
                                </div>
                            </div>

                            <div className='w-1/4 flex flex-col h-full justify-between py-16'>
                                {benefits.map(({ Icon, title, text }) => (
                                    <div key={title}>
                                        <div>
                                            <Icon size={40} />
                                        </div>
                                        {/* `font-heading` on all four — the last two
                                            were left on the body font. */}
                                        <h3 className='text-[25px] font-bold font-heading'>{title}</h3>
                                        <p>{text}</p>
                                    </div>
                                ))}
                            </div>

                            <div className='w-1/3 h-full flex flex-col justify-between'>
                                <div className='w-full h-[500px]'>
                                    <Image
                                        src="/images/about/tresnje.jpg"
                                        alt={t.aboutUs.benefiti.benegit2.title}
                                        width={400}
                                        height={300}
                                        className="rounded-l-2xl w-full h-full object-cover"
                                    />
                                </div>
                                <div className='w-full h-[500px]'>
                                    <Image
                                        src="/images/about/kruske.jpg"
                                        alt={t.aboutUs.benefiti.benegit4.title}
                                        width={400}
                                        height={300}
                                        className="rounded-l-2xl w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile */}
                <div className='flex justify-center px-4 mt-16 md:hidden'>
                    <div className='max-w-screen-sw  w-full flex flex-col gap-16'>
                        {benefits.map(({ Icon, title, text, image }) => (
                            <div key={title} className='flex flex-col'>
                                <div>
                                    <Icon size={40} />
                                </div>
                                <h3 className='text-[25px] font-bold font-heading'>{title}</h3>
                                <p>{text}</p>
                                <div className='w-full flex justify-center mt-4'>
                                    <div className='w-[80%] h-[300px] xsw:h-[400px]'>
                                        <Image
                                            src={image}
                                            alt={title}
                                            width={400}
                                            height={600}
                                            className="rounded-2xl w-full h-full object-cover"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Everything below renders once, for every screen size. In the
                    original these three sections existed twice — a copy inside
                    the desktop block and another nested inside the fourth mobile
                    benefit. */}
                <div className='flex justify-center px-4'>
                    <div className='max-w-screen-sw w-full'>

                        <VerticalVideoGallery videos={videos} t={t} />

                        <SeedlingsPath t={t} />

                        <section className='mt-24 max-md:mt-16 border-t border-primary/10 pt-14 max-md:pt-10 pb-28 max-md:pb-20'>
                            {/* Heading beside the copy, not stacked on top of a
                                140-character measure — those lines ran the full
                                1440px, close to twice a comfortable reading width. */}
                            <div className='grid grid-cols-[minmax(0,18rem)_minmax(0,1fr)] max-lsw:grid-cols-1 gap-x-16 gap-y-7'>
                                <h2 className='font-heading font-bold text-primary text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.025em] text-balance'>
                                    {t.aboutUs.sveOnamaTitle}
                                </h2>
                                <div className='flex flex-col gap-5 max-w-[70ch]'>
                                    {story.map((paragraph, index) => (
                                        <p key={index} className='text-[18px] max-md:text-[17px] leading-relaxed text-primary/75 text-pretty'>
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </>
    )
}

export default About
