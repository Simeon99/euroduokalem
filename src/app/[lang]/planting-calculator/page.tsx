import CalculatorPage, { calculatorMetadata } from '@/app/components/CalculatorPage';

/** English route for the planting calculator. See the Serbian route for why
 *  each locale gets its own folder and pins `generateStaticParams`. */
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: 'en' }];
}

export function generateMetadata() {
  return calculatorMetadata('en');
}

export default function Page() {
  return <CalculatorPage lang="en" />;
}
