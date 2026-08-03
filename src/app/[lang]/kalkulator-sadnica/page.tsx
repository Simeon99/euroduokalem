import CalculatorPage, { calculatorMetadata } from '@/app/components/CalculatorPage';

/**
 * Serbian route for the planting calculator.
 *
 * `generateStaticParams` returns only `sr`, and `dynamicParams = false` turns
 * every other locale into a 404 at the framework level — without it this
 * folder would also answer `/en/kalkulator-sadnica` and `/ru/kalkulator-sadnica`
 * with a copy of the page, which is three URLs of duplicate content per
 * language. See `CALCULATOR_SLUGS` in `@/lib/plantingCalculator`.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: 'sr' }];
}

export function generateMetadata() {
  return calculatorMetadata('sr');
}

export default function Page() {
  return <CalculatorPage lang="sr" />;
}
