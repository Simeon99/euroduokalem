import Contact from "../components/Contact";
import Faq from "../components/Faq";
import HeaderLabel from "../components/HeaderLabel";
import HeadingHome from "../components/HeadingHome";
import HomeBlog from "../components/HomeBlog";
import HomeMessage from "../components/HomeMessage";
import HomeProducts from "../components/HomeProducts";
import HomeSeedlings from "../components/HomeSeedlings";
import CalculatorCta from "../components/CalculatorCta";
import WholesaleCta from "../components/WholesaleCta";
import Landing from "../components/Landing";
import OrchardResults from "../components/OrchardResults";
import WhyChooseUs from "../components/WhyChooseUs";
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

  return (
    <div>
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
      <Reveal className="overflow-hidden py-[60px] bg-white md:py-[140px]">
        <HomeProducts t={t} />
      </Reveal>
      <Reveal>
        <WhyChooseUs t={t} />
      </Reveal>
      <Reveal>
        <HomeSeedlings t={t} />
      </Reveal>
      {/* Straight after the seedlings teaser: the visitor has just seen what we
          grow, and "how do I order in bulk" and "how many do I need" are the
          next things they ask. This band
          owns the top padding of the white block that HomeMessage continues. */}
      <Reveal className="pt-[140px] max-md:pt-[70px] bg-white px-4">
        <div className="max-w-screen-sw w-full mx-auto flex flex-col gap-4">
          <WholesaleCta t={t} lang={lang} />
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
