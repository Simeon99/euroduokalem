import CalculatorPage, { calculatorMetadata } from '@/app/components/CalculatorPage';

/** Russian route for the planting calculator. See the Serbian route for why
 *  each locale gets its own folder and pins `generateStaticParams`. */
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: 'ru' }];
}

export function generateMetadata() {
  return calculatorMetadata('ru');
}

export default function Page() {
  return <CalculatorPage lang="ru" />;
}
