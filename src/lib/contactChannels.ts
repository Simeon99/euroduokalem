/**
 * Messenger channels for international buyers. In Uzbekistan, Kazakhstan and
 * Russia business is done on Telegram and WhatsApp far more than by email.
 *
 * Both run on the company phone number. Telegram links by phone number
 * (t.me/+<number>) until the account has a username; once it does, set
 * TELEGRAM_USERNAME (without the @) and links switch to t.me/<username>,
 * which works regardless of the account's phone-number privacy setting.
 */
export const COMPANY_PHONE = '38163684953'; // +381 63 684 953, digits only
export const TELEGRAM_USERNAME: string | null = null;

export const whatsappUrl = (text?: string) =>
  `https://wa.me/${COMPANY_PHONE}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const telegramUrl = () =>
  TELEGRAM_USERNAME ? `https://t.me/${TELEGRAM_USERNAME}` : `https://t.me/+${COMPANY_PHONE}`;
