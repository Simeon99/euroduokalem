'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useParams } from 'next/navigation';
import { FaWhatsapp } from 'react-icons/fa';
import { FiAlertCircle, FiCheck, FiChevronDown, FiInfo } from 'react-icons/fi';
import countries from 'country-calling-code';
import { Translation } from '../[lang]/dictionaries';
import {
  OTHER_COUNTRIES,
  OTHER_COUNTRY,
  QUANTITY_KEYS,
  TARGET_COUNTRIES,
  countryName,
  inquiryPriority,
  isBelowUsualForDistance,
  isQuantityKey,
} from '@/lib/inquiry';
import { trackContactClick, trackEvent } from '@/lib/analytics';
import { whatsappUrl } from '@/lib/contactChannels';
import { fill } from '@/lib/fill';

/**
 * The inquiry form, shared by the contact section (home and wholesale pages)
 * and the per-seedling modal. Posts to `/api/sendEmail`.
 *
 * Built to the usual form guidance (GOV.UK, Baymard, WCAG 2.2):
 * - the two easy, tap-only questions (country, quantity) come first; personal
 *   details after
 * - one column, labels above the fields (never inside them), optional fields
 *   marked as optional instead of every required one starred
 * - every field is a real <label>-associated control with `autocomplete`, so
 *   autofill and screen readers work, and 16px text so iOS doesn't zoom
 * - the submit button is never disabled: pressing it shows what is missing
 *   next to each field and moves focus to the first one
 * - the phone number is typed without its calling code, which sits in its
 *   own picker and follows the delivery country until a number is typed
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldName = 'country' | 'quantity' | 'name' | 'email';
type Errors = Partial<Record<FieldName, string>>;
type Status = 'idle' | 'sending' | 'success' | 'error';

const withPlus = (s: string) => (s.startsWith('+') ? s : `+${s}`);

/** ISO code -> calling code, e.g. RS -> +381. */
const CALLING_CODES: Record<string, string> = Object.fromEntries(
  countries
    .filter((c) => c.countryCodes[0])
    .map((c) => [c.isoCode2, withPlus(c.countryCodes[0])])
);

const DEFAULT_PHONE_ISO: Record<string, string> = { sr: 'RS', ru: 'RU', en: 'RS' };

const fieldBase =
  'w-full rounded-xl border bg-white px-4 text-[16px] text-primary placeholder:text-primary/40 ' +
  'outline-none transition-[border-color,box-shadow] duration-150 ' +
  'focus:border-primary focus:ring-4 focus:ring-primary/10';
const fieldOk = 'border-primary/20 hover:border-primary/40';
const fieldErr = 'border-red-600 focus:border-red-600 focus:ring-red-600/15';

export interface InquiryFormProps {
  t: Translation;
  /** Which form this is, for analytics. */
  form: 'contact' | 'seedling';
  /** Text the message starts with (the seedling's name, or the calculator's summary). */
  initialMessage?: string;
  /** Sent to GA4 with the lead, for seedling inquiries. */
  seedling?: string;
  /** Heading shown above the form, if any. */
  heading?: React.ReactNode;
}

export default function InquiryForm({ t, form, initialMessage = '', seedling, heading }: InquiryFormProps) {
  const copy = t.home.contact;
  const params = useParams();
  const lang = (params?.lang as string) ?? 'en';
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;

  const [country, setCountry] = useState('');
  const [quantity, setQuantity] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneIso, setPhoneIso] = useState(DEFAULT_PHONE_ISO[lang] ?? 'RS');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState(initialMessage);
  const [website, setWebsite] = useState(''); // honeypot

  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState('');
  const [sentTo, setSentTo] = useState({ name: '', email: '' });

  const started = useRef(false);
  const fieldRefs = useRef<Partial<Record<FieldName, HTMLElement | null>>>({});

  // The calculator fills the message after mount (it comes from the URL).
  useEffect(() => {
    if (initialMessage) setMessage(initialMessage);
  }, [initialMessage]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!country) e.country = copy.errors.country;
    if (!quantity) e.quantity = copy.errors.quantity;
    if (!name.trim()) e.name = copy.errors.name;
    if (!email.trim()) e.email = copy.errors.email;
    else if (!EMAIL_REGEX.test(email.trim())) e.email = copy.errors.emailInvalid;
    return e;
  };

  // After the first submit attempt, errors update as the visitor fixes them.
  useEffect(() => {
    if (submitted) setErrors(validate());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country, quantity, name, email, submitted]);

  const onFirstInteraction = () => {
    if (started.current) return;
    started.current = true;
    trackEvent('form_start', { form });
  };

  const chooseCountry = (value: string) => {
    setCountry(value);
    // A buyer shipping to Uzbekistan most likely has a +998 number.
    if (value !== OTHER_COUNTRY && !phone.trim() && CALLING_CODES[value]) setPhoneIso(value);
  };

  /** The number as the team should see it: with its calling code, unless typed in full. */
  const fullPhone = () => {
    const n = phone.trim();
    if (!n) return '';
    if (n.startsWith('+') || n.startsWith('00')) return n;
    return `${CALLING_CODES[phoneIso] ?? ''} ${n.replace(/^0+/, '')}`.trim();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validate();
    setErrors(found);

    const order: FieldName[] = ['country', 'quantity', 'name', 'email'];
    const first = order.find((f) => found[f]);
    if (first) {
      fieldRefs.current[first]?.focus();
      return;
    }

    setStatus('sending');
    setServerError('');
    try {
      const res = await fetch('/api/sendEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: fullPhone(),
          message: message.trim(),
          country,
          quantity,
          lang,
          website,
          form,
          ...(seedling ? { seedling } : {}),
        }),
      });

      if (res.ok) {
        const priority = isQuantityKey(quantity) ? inquiryPriority(quantity) : undefined;
        trackEvent('generate_lead', {
          form,
          ...(seedling ? { seedling } : {}),
          country,
          quantity,
          priority,
        });
        // A 20,000+ inquiry also gets its own event, so Google Ads can import
        // it as the primary conversion and bid for big buyers specifically.
        if (priority === 'A') trackEvent('qualified_lead', { form, country, quantity });
        setSentTo({ name: name.trim().split(/\s+/)[0], email: email.trim() });
        setStatus('success');
      } else {
        // The mail provider's own spam filter rejects some messages outright;
        // that is not a transient failure, so it gets its own explanation.
        const data = await res.json().catch(() => null);
        setServerError(data?.error === 'spam_rejected' ? copy.status.spamRejected : copy.status.error);
        setStatus('error');
      }
    } catch (error) {
      console.error('Error sending inquiry:', error);
      setServerError(copy.status.error);
      setStatus('error');
    }
  };

  const reset = () => {
    setCountry('');
    setQuantity('');
    setName('');
    setEmail('');
    setPhone('');
    setMessage(initialMessage);
    setErrors({});
    setSubmitted(false);
    setStatus('idle');
  };

  const errorCount = Object.keys(errors).length;
  const orderDone = !!country && !!quantity;
  const contactDone = !!name.trim() && EMAIL_REGEX.test(email.trim());

  if (status === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        role="status"
        aria-live="polite"
        className="flex flex-col items-start gap-5 rounded-2xl bg-white p-8 max-md:p-6 max-xsw:p-5 ring-1 ring-primary/10"
      >
        <span className="grid size-14 place-items-center rounded-full bg-primary text-secondary-light">
          <FiCheck size={28} aria-hidden />
        </span>
        <div className="flex flex-col gap-2">
          <h3 className="font-heading text-[28px] max-md:text-[24px] font-bold leading-tight text-primary">
            {fill(copy.successTitle, { name: sentTo.name })}
          </h3>
          <p className="text-[17px] leading-relaxed text-primary/75 break-words">
            {fill(copy.successText, { email: sentTo.email })}
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 border-t border-primary/10 pt-5">
          <p className="text-[15px] text-primary/65">{copy.successFaster}</p>
          <div className="flex flex-row flex-wrap items-center gap-3">
            <a
              href={whatsappUrl(t.messengers.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContactClick('whatsapp', `${form}_success`)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-center text-[15px] font-semibold text-white max-xsw:w-full
                         transition-transform duration-200 hover:-translate-y-0.5 active:scale-95
                         focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/30"
            >
              <FaWhatsapp size={20} aria-hidden />
              {t.messengers.whatsapp}
            </a>
            <button
              type="button"
              onClick={reset}
              className="h-11 rounded-full px-4 text-[15px] font-semibold text-primary underline decoration-primary/30
                         underline-offset-4 transition-colors hover:decoration-primary hover:cursor-pointer
                         focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
            >
              {copy.sendAnother}
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} onFocus={onFirstInteraction} className="flex flex-col">
      {heading}

      {/* ── 1. What you need ─────────────────────────────────────────── */}
      <StepHeading number={1} done={orderDone} label={copy.stepOrder} />

      <Field id={id('country')} label={copy.country} error={errors.country}>
        <div className="relative">
          <select
            id={id('country')}
            ref={(el) => { fieldRefs.current.country = el; }}
            name="country"
            autoComplete="country"
            value={country}
            onChange={(e) => chooseCountry(e.target.value)}
            aria-invalid={!!errors.country}
            aria-describedby={errors.country ? id('country-error') : undefined}
            className={`${fieldBase} ${errors.country ? fieldErr : fieldOk} h-[52px] appearance-none pr-11 hover:cursor-pointer
                        ${country ? '' : 'text-primary/45'}`}
          >
            <option value="" disabled>
              {copy.countryPlaceholder}
            </option>
            {/* Names come from the browser's Intl data, which can word a few
                differently from the server's, hence the suppressed warning. */}
            {TARGET_COUNTRIES.map((code) => (
              <option key={code} value={code} className="text-primary" suppressHydrationWarning>
                {countryName(code, lang)}
              </option>
            ))}
            <option disabled>──────────</option>
            {OTHER_COUNTRIES.map((code) => (
              <option key={code} value={code} className="text-primary" suppressHydrationWarning>
                {countryName(code, lang)}
              </option>
            ))}
            <option value={OTHER_COUNTRY} className="text-primary">
              {copy.countryOther}
            </option>
          </select>
          <FiChevronDown
            aria-hidden
            size={20}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-primary/60"
          />
        </div>
      </Field>

      <fieldset
        className="mt-5"
        aria-invalid={!!errors.quantity}
        aria-describedby={errors.quantity ? id('quantity-error') : undefined}
      >
        <legend className="mb-2 text-[15px] font-semibold text-primary">{copy.quantity}</legend>
        <div className="grid grid-cols-2 gap-2 ssw:flex ssw:flex-row ssw:flex-wrap">
          {QUANTITY_KEYS.map((key, i) => (
            <label key={key} className={`relative ${i === QUANTITY_KEYS.length - 1 ? 'col-span-2' : ''}`}>
              <input
                type="radio"
                name="quantity"
                value={key}
                checked={quantity === key}
                onChange={() => setQuantity(key)}
                ref={i === 0 ? (el) => { fieldRefs.current.quantity = el; } : undefined}
                className="peer sr-only"
              />
              <span
                className={`flex h-12 items-center justify-center whitespace-nowrap rounded-full border px-4 text-[15px] font-semibold tabular-nums
                            transition-[background-color,border-color,color,box-shadow] duration-150 hover:cursor-pointer
                            peer-checked:border-primary peer-checked:bg-primary peer-checked:text-secondary-light
                            peer-focus-visible:ring-4 peer-focus-visible:ring-primary/15
                            ${errors.quantity
                              ? 'border-red-600 bg-white text-primary'
                              : 'border-primary/20 bg-white text-primary hover:border-primary/45'}`}
              >
                {copy.quantityOptions[key]}
              </span>
            </label>
          ))}
        </div>
        <ErrorText id={id('quantity-error')} message={errors.quantity} />
        {/* A note, not a block: a distant buyer wanting 15,000 can still ask. */}
        <AnimatePresence initial={false}>
          {isBelowUsualForDistance(country, quantity) && (
            <motion.p
              role="note"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <span className="mt-3 flex items-start gap-2.5 rounded-xl bg-amber-50 px-4 py-3 text-[14px] leading-relaxed text-amber-900 ring-1 ring-amber-200">
                <FiInfo aria-hidden size={17} className="mt-0.5 shrink-0" />
                {copy.distantSmallNote}
              </span>
            </motion.p>
          )}
        </AnimatePresence>
      </fieldset>

      {/* ── 2. How to reach you ──────────────────────────────────────── */}
      <StepHeading number={2} done={contactDone} label={copy.stepContact} className="mt-9" />

      <Field id={id('name')} label={copy.name} error={errors.name}>
        <input
          id={id('name')}
          ref={(el) => { fieldRefs.current.name = el; }}
          name="name"
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="next"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? id('name-error') : undefined}
          className={`${fieldBase} ${errors.name ? fieldErr : fieldOk} h-[52px]`}
        />
      </Field>

      <Field id={id('email')} label={copy.email} error={errors.email}>
        <input
          id={id('email')}
          ref={(el) => { fieldRefs.current.email = el; }}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="next"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => {
            // Point out a typo as soon as they leave the field, not only on submit.
            if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
              setErrors((prev) => ({ ...prev, email: copy.errors.emailInvalid }));
            }
          }}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? id('email-error') : undefined}
          className={`${fieldBase} ${errors.email ? fieldErr : fieldOk} h-[52px]`}
        />
      </Field>

      <Field id={id('phone')} label={copy.phone} optional={copy.optional} hint={copy.phoneHint}>
        <PhoneInput
          id={id('phone')}
          lang={lang}
          iso={phoneIso}
          onIsoChange={setPhoneIso}
          value={phone}
          onChange={setPhone}
          codeLabel={copy.callingCode}
          describedBy={id('phone-hint')}
        />
      </Field>

      <Field id={id('message')} label={copy.message} optional={copy.optional}>
        <textarea
          id={id('message')}
          name="message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={copy.messagePlaceholder}
          className={`${fieldBase} ${fieldOk} min-h-[120px] resize-y py-3 leading-relaxed`}
        />
      </Field>

      {/* Honeypot: invisible to people, filled in by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id('website')}>Website</label>
        <input
          id={id('website')}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div aria-live="polite" className="empty:hidden">
        {submitted && errorCount > 0 && (
          <p className="mt-6 flex items-center gap-2 text-[15px] font-medium text-red-700">
            <FiAlertCircle aria-hidden size={18} className="shrink-0" />
            {copy.errors.summary}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === 'sending'}
        className="mt-7 inline-flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[var(--color-orange-deep)]
                   px-8 font-heading text-[18px] font-bold text-white transition-[background-color,transform] duration-200
                   ease-[var(--ease-out-strong)] hover:bg-[var(--color-orange-deep-hover)] hover:cursor-pointer
                   active:scale-[0.99] disabled:cursor-wait disabled:opacity-80
                   focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-orange-deep)]/30
                   ssw:w-auto ssw:self-start"
      >
        {status === 'sending' && (
          <span aria-hidden className="size-5 animate-spin rounded-full border-[3px] border-white border-t-transparent" />
        )}
        {status === 'sending' ? copy.status.sending : copy.button}
      </button>

      <p className="mt-3 text-[13px] leading-relaxed text-primary/55">{copy.privacy}</p>

      <AnimatePresence>
        {status === 'error' && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-[15px] text-red-800"
          >
            <p className="flex items-start gap-2 font-medium">
              <FiAlertCircle aria-hidden size={18} className="mt-0.5 shrink-0" />
              {serverError}
            </p>
            <a
              href={whatsappUrl(t.messengers.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContactClick('whatsapp', `${form}_error`)}
              className="inline-flex w-fit items-center gap-2 font-semibold text-red-900 underline underline-offset-4"
            >
              <FaWhatsapp aria-hidden size={18} />
              {copy.errorAlternative}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

/* ─── Pieces ─────────────────────────────────────────────────────────── */

function StepHeading({
  number,
  done,
  label,
  className = 'mt-6',
}: {
  number: number;
  done: boolean;
  label: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-row items-center gap-3 ${className}`}>
      <span
        aria-hidden
        className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-bold transition-colors duration-200
                    ${done ? 'bg-primary text-secondary-light' : 'bg-primary/10 text-primary'}`}
      >
        {done ? <FiCheck size={15} /> : number}
      </span>
      <span className="font-heading text-[19px] font-bold tracking-[-0.01em] text-primary">{label}</span>
    </div>
  );
}

function Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5 flex flex-col gap-2">
      <label htmlFor={id} className="text-[15px] font-semibold text-primary">
        {label}
        {optional && <span className="font-normal text-primary/50"> ({optional})</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[13px] leading-snug text-primary/55">
          {hint}
        </p>
      )}
      <ErrorText id={`${id}-error`} message={error} />
    </div>
  );
}

function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-[14px] font-medium text-red-700">
      <FiAlertCircle aria-hidden size={16} className="shrink-0" />
      {message}
    </p>
  );
}

/**
 * Calling-code picker + number, drawn as one field. The picker is a native
 * <select> laid invisibly over its visible "+381" label, so phones open their
 * own country wheel/list; the number field keeps the rest of the width.
 */
function PhoneInput({
  id,
  lang,
  iso,
  onIsoChange,
  value,
  onChange,
  codeLabel,
  describedBy,
}: {
  id: string;
  lang: string;
  iso: string;
  onIsoChange: (iso: string) => void;
  value: string;
  onChange: (v: string) => void;
  codeLabel: string;
  describedBy: string;
}) {
  // The 240-country list is built after mount, in the visitor's language. On
  // the server only the selected country is rendered, so the localized,
  // locale-sorted list can never disagree with the server's HTML.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const options = useMemo(() => {
    if (!mounted) return [];
    const collator = new Intl.Collator(lang === 'sr' ? 'sr-Latn' : lang);
    return Object.keys(CALLING_CODES)
      .map((code) => ({ code, label: `${countryName(code, lang)} (${CALLING_CODES[code]})` }))
      .sort((a, b) => collator.compare(a.label, b.label));
  }, [mounted, lang]);

  return (
    <div
      className="flex h-[52px] w-full flex-row items-stretch rounded-xl border border-primary/20 bg-white
                 transition-[border-color,box-shadow] duration-150 hover:border-primary/40
                 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10"
    >
      <div className="relative flex shrink-0 items-center gap-1.5 border-r border-primary/15 pl-4 pr-3 hover:bg-primary/[0.03] rounded-l-xl">
        <span aria-hidden className="text-[12px] font-bold tracking-wide text-primary/50">{iso}</span>
        <span aria-hidden className="text-[16px] font-semibold text-primary tabular-nums">{CALLING_CODES[iso]}</span>
        <FiChevronDown aria-hidden size={16} className="text-primary/50" />
        <select
          aria-label={codeLabel}
          value={iso}
          onChange={(e) => onIsoChange(e.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        >
          {mounted ? (
            options.map((o) => (
              <option key={o.code} value={o.code}>
                {o.label}
              </option>
            ))
          ) : (
            <option value={iso}>{CALLING_CODES[iso]}</option>
          )}
        </select>
      </div>
      <input
        id={id}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        enterKeyHint="next"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={describedBy}
        className="min-w-0 flex-1 rounded-r-xl bg-transparent px-4 text-[16px] text-primary outline-none tabular-nums"
      />
    </div>
  );
}
