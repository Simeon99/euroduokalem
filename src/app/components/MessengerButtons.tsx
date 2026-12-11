'use client'

import React, { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { FaWhatsapp, FaTelegramPlane } from 'react-icons/fa'
import { Translation } from '../[lang]/dictionaries'
import { telegramUrl, whatsappUrl } from '@/lib/contactChannels'
import { trackContactClick } from '@/lib/analytics'

/**
 * Floating WhatsApp (and, once the account exists, Telegram) buttons on every
 * page: the channels buyers in the target markets actually use, one tap away.
 *
 * They step aside while the contact section is on screen: it has its own
 * WhatsApp/Telegram buttons, and on a phone the floating pair sat on top of
 * the form's fields and its submit button.
 */
const MessengerButtons = ({ t }: { t: Translation }) => {
  const copy = t.messengers
  const telegram = telegramUrl()
  const pathname = usePathname()
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const section = document.getElementById('contact')
    if (!section) {
      setHidden(false)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), {
      rootMargin: '0px 0px -15% 0px',
    })
    observer.observe(section)
    return () => observer.disconnect()
  }, [pathname])

  const base =
    'grid place-items-center h-14 w-14 max-md:h-12 max-md:w-12 rounded-full text-white ' +
    'shadow-[0_2px_4px_rgba(14,58,39,0.12),0_12px_24px_-8px_rgba(14,58,39,0.45)] ' +
    'transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-95 ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary/60'

  return (
    <div
      inert={hidden}
      className={`fixed right-5 bottom-5 max-md:right-4 max-md:bottom-4 z-40 flex flex-col gap-3
                  pb-[env(safe-area-inset-bottom)] transition-[opacity,transform] duration-300 ease-out
                  ${hidden ? 'pointer-events-none translate-y-4 opacity-0' : 'translate-y-0 opacity-100'}`}
    >
      {telegram && (
        <a
          href={telegram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={copy.telegram}
          title={copy.telegram}
          onClick={() => trackContactClick('telegram', 'floating')}
          className={base + ' bg-[#229ED9]'}
        >
          <FaTelegramPlane size={24} aria-hidden />
        </a>
      )}
      <a
        href={whatsappUrl(copy.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={copy.whatsapp}
        title={copy.whatsapp}
        onClick={() => trackContactClick('whatsapp', 'floating')}
        className={base + ' bg-[#25D366]'}
      >
        <FaWhatsapp size={28} aria-hidden />
      </a>
    </div>
  )
}

export default MessengerButtons
