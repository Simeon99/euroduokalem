/**
 * Scrolls to a section so that its first heading sits just below the sticky
 * navbar, instead of hidden under it.
 *
 * The target comes from `offsetTop`, which ignores CSS transforms. The home
 * page wraps its sections in `<Reveal>`, which starts each one 40px low and
 * lifts it as it enters the viewport. A target read from
 * `getBoundingClientRect` or `scrollIntoView` was therefore 40px too far down,
 * and once the section had risen its heading ended up under the navbar.
 */
export function scrollToSection(id: string, gap = 24): boolean {
  const section = document.getElementById(id);
  if (!section) return false;

  const anchor = section.querySelector<HTMLElement>('h2, h3') ?? section;
  let top = 0;
  for (let node: HTMLElement | null = anchor; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop;
  }

  const navBottom = document.querySelector('nav')?.getBoundingClientRect().bottom ?? 0;
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: Math.max(0, top - navBottom - gap), behavior: smooth ? 'smooth' : 'auto' });
  return true;
}
