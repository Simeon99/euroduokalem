'use client'

import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiX } from 'react-icons/fi'
import Button from './ui/Button'
import InquiryForm from './InquiryForm'
import { Translation } from '../[lang]/dictionaries'
import { fill } from '@/lib/fill'

/**
 * Trigger button + on-page modal for asking about one specific seedling,
 * without leaving the catalog page for the homepage contact section. Posts
 * to the same `/api/sendEmail` through the same `InquiryForm` the contact
 * section uses — the seedling name is folded into `message` rather than added
 * as a new field, so the API and the email template stay unchanged.
 */
const SeedlingInquireModal = ({ t, seedlingName }: { t: Translation; seedlingName: string }) => {
  const copy = t.seedling.inquire;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // The form unmounts with the dialog, so every opening starts fresh.
  const openModal = () => setOpen(true);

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
              className="relative w-full max-w-[520px] max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-8 max-md:p-6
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

              <InquiryForm
                t={t}
                form="seedling"
                seedling={seedlingName}
                initialMessage={fill(copy.messageTemplate, { seedling: seedlingName })}
                heading={
                  <h2
                    id="seedling-inquire-title"
                    className="font-heading text-[28px] max-md:text-2xl leading-tight text-primary font-bold pr-10"
                  >
                    {fill(copy.title, { seedling: seedlingName })}
                  </h2>
                }
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SeedlingInquireModal;
