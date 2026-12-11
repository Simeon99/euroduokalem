import WholesalePage, { wholesaleMetadata } from '@/app/components/WholesalePage';

/** Wholesale & export page, 'en' route. Pinned to its own locale so the other
 *  two 404 instead of serving a duplicate — see `WHOLESALE_SLUGS` in
 *  `@/lib/wholesale` and the calculator routes, which work the same way. */
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: 'en' }];
}

export function generateMetadata() {
  return wholesaleMetadata('en');
}

export default function Page() {
  return <WholesalePage lang="en" />;
}
