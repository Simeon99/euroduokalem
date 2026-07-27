import type { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

    return res.status(200).json({ success: true });
  } catch (error) {
    // Log the real error server-side, but don't leak internals to the client.
    console.error('Error while sending email:', error);
    return res.status(500).json({ success: false, error: 'Failed to send email' });
  }
}
