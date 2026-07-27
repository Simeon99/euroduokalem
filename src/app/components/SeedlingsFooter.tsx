import React from 'react'
import { Translation } from '../[lang]/dictionaries';

const SeedlingsFooter = ({ t }: { t: Translation }) => {

    return (
        <section className='border-t border-primary/10 pt-16 pb-36 max-md:pt-12 max-md:pb-24'>
            {/* Heading above, copy across the full container width — no columns
                and no measure cap. Wide lines are compensated for with a taller
                line-height (1.8) and slightly larger paragraph gaps, so the eye
                still finds the start of the next line on a 1440px page. */}
            <h2 className='font-heading font-bold text-primary text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.1] tracking-[-0.025em] text-balance mb-10 max-md:mb-8'>
                {t.seedlings.footer.title}
            </h2>

            <div className='flex flex-col gap-7 max-md:gap-6'>
                {t.seedlings.footer.texts.map((para, index) => (
                    <p
                        key={index}
                        className='text-[19px] max-md:text-[17px] leading-[1.8] text-primary/80 [&_strong]:font-semibold [&_strong]:text-primary'
                        dangerouslySetInnerHTML={{ __html: para }}
                    />
                ))}
            </div>
        </section>
    );
}

export default SeedlingsFooter
