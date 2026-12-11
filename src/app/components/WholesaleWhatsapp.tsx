'use client';

import { FaWhatsapp } from 'react-icons/fa';
import { trackContactClick } from '@/lib/analytics';
import { whatsappUrl } from '@/lib/contactChannels';

/** The wholesale page's WhatsApp button. A client component only so the click
 *  can be sent to GA4 as a `contact_click`. */
export default function WholesaleWhatsapp({
  label,
  message,
  location = 'wholesale_hero',
  onDark = false,
}: {
  label: string;
  message: string;
  location?: string;
  /** Glass style for use over the hero photo. */
  onDark?: boolean;
}) {
  return (
    <a
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackContactClick('whatsapp', location)}
      className={`inline-flex h-[52px] items-center gap-2.5 rounded-xl border px-5 font-heading text-[16px] font-bold
                  transition-colors duration-200 ease-[var(--ease-out-strong)] focus-visible:outline-none focus-visible:ring-4
                  ${onDark
                    ? 'border-white/30 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 focus-visible:ring-white/30'
                    : 'border-primary/15 text-primary hover:border-[#25D366] hover:bg-[#25D366]/10 focus-visible:ring-primary/15'}`}
    >
      <FaWhatsapp aria-hidden className={`text-[20px] ${onDark ? 'text-[#25D366]' : 'text-[#1DA851]'}`} />
      {label}
    </a>
  );
}
