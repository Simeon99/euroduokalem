import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { getDictionary, Locale } from "./dictionaries";
import ClientLayout from "./ClientLayout";
import Script from "next/script";
import JsonLd from "../components/JsonLd";
import { SITE_URL, buildAlternates, ogLocale, organizationSchema, websiteSchema } from "@/lib/structuredData";
import { LOCALES, isValidLang } from "@/lib/locale";

interface PageProps {
  params: Promise<{
    lang: Locale;
  }>;
  children: React.ReactNode;
}

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/**
 * Nothing downstream validates `lang`, and an unknown one used to blow up the
 * dictionary lookup with a 500. Middleware normally prevents that, but it can
 * be bypassed, so the check lives here too.
 */
async function dictionaryFor(lang: Locale) {
  if (!isValidLang(lang)) notFound();
  return getDictionary(lang);
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await dictionaryFor(lang);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t.seo.home.title,
      template: '%s | Euro Duo Kalem',
    },
    description: t.seo.home.description,
    keywords: t.seo.home.keywords,
    alternates: buildAlternates(lang, ''),
    robots: {
      index: true,
      follow: true,
      googleBot: {
        'max-image-preview': 'large',
      },
    },
    openGraph: {
      title: t.seo.home.title,
      description: t.seo.home.description,
      locale: ogLocale(lang),
      url: `${SITE_URL}/${lang}`,
      siteName: 'Euro Duo Kalem',
      type: 'website',
      images: [
        {
          url: `${SITE_URL}/images/seo/thumbnail.jpg`,
          secureUrl: `${SITE_URL}/images/seo/thumbnail.jpg`,
          width: 1200,
          height: 630,
          alt: t.seo.home.title,
          type: "image/jpeg",
        },
      ],
    },
    other: {
      "google-site-verification": "drf4T76obhgDpCAD-9RvPsnj502SfCzxS_pJuI9He84", // ✅ Add your verification code here
      "yandex-verification": "028a80ecf2fbfe89",
    },
  };
}

export default async function RootLayout({ children, params }: PageProps) {
  const { lang } = await params;
  const t = await dictionaryFor(lang);

  return (
    <html lang={lang}>
      <head>
        {/* Google tag (gtag.js) */}
        <Script
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=G-G2Y2T899PT`} // 👈 zameni svojim Measurement ID-jem
        />
        <Script id="ms-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${process.env.NEXT_PUBLIC_CLARITY_ID}");
          `}
        </Script>
        <Script
          id="gtag-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-G2Y2T899PT', { page_path: window.location.pathname });
            `,
          }}
        />
      </head>
      <body className="antialiased">
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <ClientLayout t={t}>
          {children}
        </ClientLayout>
      </body>
    </html>
  );
}

