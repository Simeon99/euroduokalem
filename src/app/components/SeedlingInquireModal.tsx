'use client'

import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiX } from 'react-icons/fi'
import Input from './ui/Input'
import Button from './ui/Button'
import CountryCodeSelector from './ui/CountryCodeSelector'
import InquiryQualifiers from './ui/InquiryQualifiers'
import { OTHER_COUNTRY, inquiryPriority, isPhonePrefixOnly, isQuantityKey } from '@/lib/inquiry'
import { trackEvent } from '@/lib/analytics'
import { useParams } from 'next/navigation'
import { Translation } from '../[lang]/dictionaries'
import { fill } from '@/lib/fill'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type StatusType = 'idle' | 'sending' | 'success' | 'error';

const emptyForm = { name: '', email: '', phone: '', message: '', country: '', quantity: '' };

/**
 * Trigger button + on-page modal for asking about one specific seedling,
 * without leaving the catalog page for the homepage contact section. Posts
 * to the same `/api/sendEmail` the homepage form uses — the seedling name is
 * folded into `message` rather than added as a new field, so the API and the
 * email template stay unchanged.
 */
const SeedlingInquireModal = ({ t, seedlingName }: { t: Translation; seedlingName: string }) => {
  const copy = t.seedling.inquire;
  const params = useParams();
  const lang = params?.lang as string;
  const contactCopy = t.home.contact;

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  // Calling-code country; follows the delivery country until a number is typed.
  const [phoneIso, setPhoneIso] = useState('RS');
  const [status, setStatus] = useState<{ type: StatusType; message: string }>({ type: 'idle', message: '' });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const isValid =
    formData.name.trim() !== '' &&
    formData.message.trim() !== '' &&
    formData.country !== '' &&
    formData.quantity !== '' &&
    EMAIL_REGEX.test(formData.email);

  const openModal = () => {
    setStatus({ type: 'idle', message: '' });
    setFormData({ ...emptyForm, message: fill(copy.messageTemplate, { seedling: seedlingName }) });
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    // Give focus back to the button that opened the dialog, the way a
    // keyboard or screen-reader user expects after dismissing it.
    triggerRef.current?.focus();
  };

  // Body-scroll lock + Escape-to-close, both scoped to while the dialog is open.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onKeyDown);

    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim() || !formData.country || !formData.quantity) {
      setStatus({ type: 'error', message: contactCopy.status.error });
      return;
    }

    if (!EMAIL_REGEX.test(formData.email)) {
      setStatus({ type: 'error', message: contactCopy.status.validationEmailError });
      return;
    }

    setStatus({ type: 'sending', message: contactCopy.status.sending });

    try {
      const res = await fetch('/api/sendEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, lang }),
      });

      if (res.ok) {
        trackEvent('generate_lead', {
          form: 'seedling',
          seedling: seedlingName,
          country: formData.country,
          quantity: formData.quantity,
          priority: isQuantityKey(formData.quantity) ? inquiryPriority(formData.quantity) : undefined,
        });
        setStatus({ type: 'success', message: contactCopy.status.success });
      } else {
        // See Contact.tsx: the mail provider's spam filter rejects some
        // messages outright, which isn't a transient failure worth retrying
        // blindly — tell the visitor what actually happened.
        const data = await res.json().catch(() => null);
        setStatus({
          type: 'error',
          message: data?.error === 'spam_rejected'
            ? contactCopy.status.spamRejected
            : contactCopy.status.error,
        });
      }
    } catch (error) {
      console.error('Error sending seedling inquiry:', error);
      setStatus({ type: 'error', message: contactCopy.status.error });
    }
  };

  return (
    <>
      <Button ref={triggerRef} label={copy.button} onClick={openModal} size="sm" />

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-100 flex items-center justify-center px-4 py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Backdrop */}
            <button
              type="button"
              aria-label={copy.close}
              tabIndex={-1}
              onClick={closeModal}
              className="absolute inset-0 bg-primary/40 backdrop-blur-sm hover:cursor-default"
            />

            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="seedling-inquire-title"
              tabIndex={-1}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-[520px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-8 max-md:p-6
                         shadow-[0_2px_4px_rgba(14,58,39,0.06),0_28px_56px_-24px_rgba(14,58,39,0.4)]
                         focus:outline-none"
            >
              <button
                type="button"
                onClick={closeModal}
                aria-label={copy.close}
                className="absolute right-5 top-5 grid place-items-center h-9 w-9 rounded-full text-primary/70
                           transition-colors duration-200 hover:bg-primary/8 hover:text-primary hover:cursor-pointer
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <FiX size={20} />
              </button>

              <h2
                id="seedling-inquire-title"
                className="font-heading text-[28px] max-md:text-2xl leading-tight text-primary font-bold pr-10"
              >
                {fill(copy.title, { seedling: seedlingName })}
              </h2>

              <p className="mt-1 text-[13px] text-red-600">{contactCopy.requiredHint}</p>

              <form onSubmit={handleSubmit} className="mt-2">
                <Input label={contactCopy.name} name="name" value={formData.name} onChange={handleChange} required />
                <Input label={contactCopy.email} name="email" type="email" value={formData.email} onChange={handleChange} required />
                <div className="flex flex-row gap-4 items-end justify-center">
                  <CountryCodeSelector
                    iso={phoneIso}
                    onIsoChange={setPhoneIso}
                    onSelect={(code) =>
                      setFormData((prev) => ({ ...prev, phone: code + ' ' }))
                    }
                  />
                  <Input label={contactCopy.phone} name="phone" type="tel" value={formData.phone} onChange={handleChange} />
                </div>
                <p className="mt-1.5 text-[13px] text-gray-500">{contactCopy.phoneHint}</p>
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
                  label={contactCopy.message}
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  isTextarea
                  required
                />

                <div className="w-full pt-6">
                  <Button
                    type="submit"
                    label={contactCopy.button}
                    disabled={!isValid || status.type === 'sending'}
                    isLoading={status.type === 'sending'}
                  />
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
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SeedlingInquireModal;
