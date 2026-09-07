import type { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
async function logToSheet(data: { name: string; email: string; phone: string; message: string }) {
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

  const { name, email, message, phone } = req.body ?? {};

  // Server-side validation — never trust the client form.
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof message !== 'string' ||
    typeof phone !== 'string' ||
    !name.trim() ||
    !message.trim() ||
    !EMAIL_REGEX.test(email)
  ) {
    return res.status(400).json({ success: false, error: 'Invalid form data' });
  }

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
      replyTo: email,
      subject: 'Upit sa sajta',
      text: `Ime: ${name}\nEmail: ${email}\nPhone: ${phone}\n\n${message}`,
    });

    // Only reached once the email has actually sent — the "successfully
    // sent" moment the spreadsheet is meant to record.
    await logToSheet({ name, email, phone, message });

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
