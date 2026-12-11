"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type WholesaleStep = { id: string; label: string; content: ReactNode };

/**
 * The scroll-linked body of "Wholesale at a glance" (desktop, ≥ 1080 px):
 * a sticky index on the left marks the topic being read, and the other
 * topics on the right are dimmed. Nothing is pinned or hijacked — the page
 * scrolls normally, so a buyer can still skim all four terms in one pass.
 *
 * Below 1080 px it is a plain list: no index, no dimming. Dimming only starts
 * once the scroll tracking runs, so without JavaScript every topic stays readable.
 */
export default function HomeWholesaleSteps({
  steps,
  navLabel,
  actions,
}: {
  steps: WholesaleStep[];
  navLabel: string;
  actions: ReactNode;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("[data-step]") ?? [],
    );
    if (!items.length) return;
    // The topic being read is the last one whose top has passed a line a
    // little above the middle of the viewport. Computed from positions on
    // every frame that scrolls, so a fast scroll or a jump can't skip one
    // (an IntersectionObserver band can).
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.45;
      let next = 0;
      items.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= line) next = i;
      });
      setActive(next);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    setTracking(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const goTo = (i: number) => {
    const el = listRef.current?.querySelectorAll<HTMLElement>("[data-step]")[i];
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    const y =
      el.getBoundingClientRect().top +
      window.scrollY -
      window.innerHeight * 0.3;
    window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-x-20 max-sw:gap-x-14 max-lsw:grid-cols-1">
      <aside className="self-start pt-10 lsw:sticky lsw:top-[120px] max-lsw:hidden">
        <nav aria-label={navLabel}>
          <ol className="flex flex-col">
            {steps.map((step, i) => {
              const on = i === active;
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={on ? "step" : undefined}
                    className={`flex w-full items-baseline gap-4 border-l-2 py-3.5 pl-6 text-left
                                transition-colors duration-300 ease-[var(--ease-out-strong)]
                                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B263] rounded-r-sm
                                ${on ? "border-[#F2B263] text-white" : "border-white/15 text-secondary-light/45 hover:text-secondary-light/80"}`}
                  >
                    <span className="font-heading text-[14px] font-medium tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-heading text-[21px] font-bold leading-tight">
                      {step.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <div className="mt-12">{actions}</div>
      </aside>

      <div>
        <div ref={listRef}>
          {steps.map((step, i) => (
            <div
              key={step.id}
              data-step
              className={`border-b border-white/15 py-10 last:border-b-0 max-md:py-8 lsw:min-h-[34vh] lsw:last:min-h-0
                        motion-safe:transition-opacity motion-safe:duration-500
                        ${tracking && i !== active ? "lsw:opacity-40" : ""}`}
            >
              <h3 className="font-heading text-[24px] font-bold leading-tight text-white max-md:text-[21px]">
                {step.label}
              </h3>
              <div className="mt-6 max-md:mt-5">{step.content}</div>
            </div>
          ))}
        </div>
        <div className="pt-4 lsw:hidden">{actions}</div>
      </div>
    </div>
  );
}
