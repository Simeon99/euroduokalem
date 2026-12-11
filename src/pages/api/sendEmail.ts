import type { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';
import { OTHER_COUNTRY, countryName, inquiryPriority, isBelowUsualForDistance, isInquiryCountry, isPhonePrefixOnly, isQuantityKey, type QuantityKey } from '@/lib/inquiry';
import { isValidLang } from '@/lib/locale';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Internal: these labels are for the sales team reading the email and the
// Sheet, not for the visitor, so they are in Serbian only.
const QUANTITY_LABEL_SR: Record<QuantityKey, string> = {
  lt10k: 'do 10.000',
  '10to20k': '10.000–20.000',
  '20to50k': '20.000–50.000',
  '50to100k': '50.000–100.000',
  gt100k: 'više od 100.000',
};

const PRIORITY_NOTE_SR = { A: '20.000+ sadnica', B: '10.000–20.000 sadnica', C: 'manje od 10.000 sadnica' } as const;

/**
 * Logs one successfully-sent inquiry to the Google Sheet, via the Apps
 * Script Web App webhook (see CLAUDE.md for the deployed script + setup).
 * Called only after `sendMail` resolves, so a row is added if and only if
 * the visitor's email actually went out.
 *
 * Never allowed to fail the request: the email already sent by the time
 * this runs, so a webhook hiccup is logged and swallowed rather than turning
 * a successful send into an error response for the visitor. Silently
 * no-ops if the webhook isn't configured, so this is safe to deploy before
 * the Sheet exists.
 */
interface SheetRow {
  name: string;
  email: string;
  phone: string;
  /** Message with the priority tag on line 1, for the original Apps Script. */
  message: string;
  /** The current script (scripts/sheets-webhook.gs) has a column for each of these. */
  messageText: string;
  priority: string;
  country: string;
  quantity: string;
  source: string;
  lang: string;
}

async function logToSheet(data: SheetRow) {
  const webhookUrl = process.env.SHEETS_WEBHOOK_URL;
  const secret = process.env.SHEETS_WEBHOOK_SECRET;
  if (!webhookUrl || !secret) return;

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, secret }),
    });
    if (!res.ok) {
      console.error('Sheets webhook responded with', res.status, await res.text());
    }
  } catch (error) {
    console.error('Error logging inquiry to Google Sheet:', error);
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Only POST requests allowed' });
  }

  const { name, email, message, phone, country, quantity, lang, website, form, seedling } = req.body ?? {};

  // Honeypot: a field people never see. Anything in it came from a bot, so
  // answer as if it worked and send nothing — a bot that sees an error retries.
  if (typeof website === 'string' && website.trim()) {
    return res.status(200).json({ success: true });
  }

  // Server-side validation — never trust the client form. The message is
  // optional: country and quantity already say what the inquiry is about.
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof message !== 'string' ||
    typeof phone !== 'string' ||
    !name.trim() ||
    !EMAIL_REGEX.test(email.trim())
  ) {
    return res.status(400).json({ success: false, error: 'Invalid form data' });
  }

  // Country and quantity are required by both forms, but a page open from
  // before they existed can still post without them: accept that, just
  // without a priority. A value that IS sent must be one the form offers.
  if ((country !== undefined && !isInquiryCountry(country)) || (quantity !== undefined && !isQuantityKey(quantity))) {
    return res.status(400).json({ success: false, error: 'Invalid form data' });
  }

  // The form sends the calling code only with a number, but an older open
  // page prefilled it ("+381 "), so a bare prefix still means no phone.
  const phoneNumber = isPhonePrefixOnly(phone) ? '' : phone.trim();

  const countryLabel = country
    ? country === OTHER_COUNTRY ? 'druga zemlja' : countryName(country, 'sr')
    : null;
  const priority = quantity ? inquiryPriority(quantity) : null;
  const siteLang = isValidLang(lang) ? lang : null;

  // Where the inquiry came from, for the Sheet: the contact section or a
  // seedling's page. The seedling name is the visitor's page title, capped.
  const source =
    form === 'seedling' && typeof seedling === 'string' && seedling.trim()
      ? `Sadnica: ${seedling.trim().slice(0, 80)}`
      : form === 'contact'
        ? 'Kontakt forma'
        : '';

  // e.g. "[A] Uzbekistan · 20.000–50.000" — what the team triages by, so it
  // leads the subject line and the Sheet row.
  const tag = priority && countryLabel
    ? `[${priority}] ${countryLabel} · ${QUANTITY_LABEL_SR[quantity as QuantityKey]}`
    : null;

  const details = [
    `Ime: ${name}`,
    `Email: ${email}`,
    `Telefon: ${phoneNumber || '(nije ostavljen)'}`,
    ...(countryLabel ? [`Zemlja isporuke: ${countryLabel}`] : []),
    ...(quantity ? [`Procenjena količina: ${QUANTITY_LABEL_SR[quantity as QuantityKey]}`] : []),
    ...(priority ? [`Prioritet: ${priority} (${PRIORITY_NOTE_SR[priority]})`] : []),
    ...(country && quantity && isBelowUsualForDistance(country, quantity)
      ? ['Napomena: manje od uobičajenih 30.000 za udaljeno tržište']
      : []),
    ...(siteLang ? [`Jezik sajta: ${siteLang} (odgovoriti na tom jeziku)`] : []),
  ].join('\n');

  const transporter = nodemailer.createTransport({
    host: 'mailcluster.loopia.se',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL,
      to: process.env.EMAIL,
      replyTo: email.trim(),
      subject: tag ? `Upit sa sajta ${tag}` : 'Upit sa sajta',
      text: `${details}\n\n${message.trim() || '(bez poruke)'}`,
    });

    // Only reached once the email has actually sent — the "successfully
    // sent" moment the spreadsheet is meant to record.
    // The Apps Script appends name/email/phone/message; the tag rides at the
    // top of the message so priority shows in the Sheet with no script change.
    await logToSheet({
      name: name.trim(),
      email: email.trim(),
      phone: phoneNumber,
      message: [tag, message.trim()].filter(Boolean).join('\n'),
      messageText: message.trim(),
      priority: priority ?? '',
      country: countryLabel ?? '',
      quantity: quantity ? QUANTITY_LABEL_SR[quantity as QuantityKey] : '',
      source,
      lang: siteLang ?? '',
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    // Log the real error server-side, but don't leak internals to the client.
    console.error('Error while sending email:', error);

    // Loopia's own content-based spam filter (SMTP 554 5.7.1) rejects the
    // message itself rather than failing the connection — this is not a bug
    // in the app, so the client shouldn't be told to "try again later" as if
    // it were a transient outage. It's surfaced as a distinct error code so
    // the form can tell the visitor what's actually wrong.
    const isSpamRejection =
      (error as { responseCode?: number })?.responseCode === 554 &&
      /spam/i.test((error as { response?: string })?.response ?? '');

    return res.status(500).json({
      success: false,
      error: isSpamRejection ? 'spam_rejected' : 'Failed to send email',
    });
  }
}
