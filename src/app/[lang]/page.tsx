import Contact from "../components/Contact";
import Faq from "../components/Faq";
import HeaderLabel from "../components/HeaderLabel";
import HeadingHome from "../components/HeadingHome";
import HomeBlog from "../components/HomeBlog";
import HomeMessage from "../components/HomeMessage";
import HomeProducts from "../components/HomeProducts";
import HomeSeedlings from "../components/HomeSeedlings";
import CalculatorCta from "../components/CalculatorCta";
import HomeWholesale from "../components/HomeWholesale";
import Landing from "../components/Landing";
import OrchardResults from "../components/OrchardResults";
import YouTubeVideo from "../components/YouTubeVideo";
import Reveal from "../components/ui/Reveal";

import { getDictionary, Locale } from "./dictionaries";

export interface PageProps {
  params: Promise<{
    lang: Locale;
  }>;
}

export default async function Home({ params }: PageProps) {
  const { lang } = await params;
  const t = await getDictionary(lang);

  // The FAQ answers are the page's clearest statements of minimum order,
  // rootstocks and delivery season: marked up, search engines and AI answer
  // engines can quote them directly. Built from the same strings the
  // accordion renders, so markup and visible text always match.
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.home.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }}
      />
      <div className="top-0 w-full h-[100dvh]">
        <Landing t={t} />
      </div>
      <HeaderLabel t={t} />
      <Reveal>
        <HeadingHome t={t} />
      </Reveal>
      {/* Real proof, placed right after the "Built on tradition" heading:
          the visitor has just read the nursery's pitch, so this is where a
          real harvest video backs it up before they see anything else. */}
      <Reveal>
        <OrchardResults t={t} />
      </Reveal>
      {/* The four facts a wholesale buyer needs (minimum order, rootstocks,
          season, documents), right after the orchard proof and before the
          catalog teaser. */}
      <Reveal>
        <HomeWholesale t={t} lang={lang} />
      </Reveal>
      <Reveal className="overflow-hidden py-[60px] bg-white md:py-[140px]">
        <HomeProducts t={t} />
      </Reveal>
      <Reveal>
        <HomeSeedlings t={t} lang={lang} />
      </Reveal>
      {/* Straight after the seedlings teaser: the visitor has just seen what we
          grow, and "how many do I need" is the next thing they ask. This band
          owns the top padding of the white block that HomeMessage continues. */}
      <Reveal className="pt-[140px] max-md:pt-[70px] bg-white px-4">
        <div className="max-w-screen-sw w-full mx-auto">
          <CalculatorCta t={t} lang={lang} />
        </div>
      </Reveal>
      <Reveal className="pt-[100px] max-md:pt-[70px] pb-[140px] bg-white">
        <HomeMessage t={t} />
      </Reveal>
      <Reveal className="pb-[140px] bg-white">
        <YouTubeVideo t={t}/>
      </Reveal>
      <Reveal className="py-[140px] bg-white">
        <Faq t={t} />
      </Reveal>
      <Reveal>
        <Contact t={t} />
      </Reveal>
      <Reveal className="py-[140px] bg-white px-4">
        <div className="max-w-screen-sw w-full mx-auto flex flex-col gap-8">
          <h2 className='section-heading'>
            {t.home.blog.title}
          </h2>
          <HomeBlog />
        </div>
      </Reveal>
    </div>
  );
}
