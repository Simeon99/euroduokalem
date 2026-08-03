'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Translation } from '../[lang]/dictionaries';
import type { Lang } from '@/lib/locale';
import {
  calculate,
  parseNumeric,
  recommendedSpacing,
  spacingWarning,
  varietiesForOption,
  type AreaUnit,
  type CalculatorSpecies,
  type FieldError,
} from '@/lib/plantingCalculator';
import { DEFAULT_AREA_HA } from '@/data/spacing';

/** Fills `{name}` placeholders in a dictionary string. */
function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    key in values ? String(values[key]) : match
  );
}

/**
 * Trailing zeros read as false precision on a field the grower is meant to
 * edit — "0.90" looks measured, "0.9" looks like a starting point.
 */
const trim = (n: number) => String(Math.round(n * 10) / 10);

const fieldClass =
  'w-full rounded-xl border border-primary/15 bg-white px-4 py-3 text-[16px] text-primary ' +
  'transition-colors duration-200 ease-[var(--ease-out-strong)] ' +
  'focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ' +
  'aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus-visible:ring-red-500/30';

const labelClass = 'font-heading text-[14px] font-bold text-primary/80';

export default function PlantingCalculator({
  t,
  lang,
  species: allSpecies,
}: {
  t: Translation;
  lang: Lang;
  species: CalculatorSpecies[];
}) {
  const c = t.calculator;

  const [speciesSlug, setSpeciesSlug] = useState(allSpecies[0].slug);
  const [optionIndex, setOptionIndex] = useState(0);
  const [varietyId, setVarietyId] = useState(
    varietiesForOption(allSpecies[0], 0)[0]?.id ?? ''
  );

  // Spacing is held as the raw string the grower typed, not as a number: it has
  // to survive "3," on the way to "3,5" without the field fighting the
  // keyboard. `edited` is what keeps a typed value safe — nothing derives
  // spacing during render, so no re-render can overwrite it. New defaults are
  // pushed in only by the select handlers below.
  const [rowRaw, setRowRaw] = useState('');
  const [inRowRaw, setInRowRaw] = useState('');
  const [edited, setEdited] = useState(false);
  const [areaRaw, setAreaRaw] = useState(String(DEFAULT_AREA_HA));
  const [unit, setUnit] = useState<AreaUnit>('ha');

  const species = allSpecies.find((s) => s.slug === speciesSlug) ?? allSpecies[0];
  const option = species.options[optionIndex] ?? species.options[0];
  const visibleVarieties = varietiesForOption(species, optionIndex);
  const variety =
    visibleVarieties.find((v) => v.id === varietyId) ?? visibleVarieties[0];

  const recommended = recommendedSpacing(option, variety);

  // Seed the two spacing fields on first render without an effect: an effect
  // would paint once with empty inputs, and would then need a dependency list
  // that re-runs exactly when the grower has not typed — the bug this design
  // avoids entirely.
  const rowValue = rowRaw === '' && !edited ? trim(recommended.rowSpacing) : rowRaw;
  const inRowValue =
    inRowRaw === '' && !edited ? trim(recommended.inRowSpacing) : inRowRaw;

  /** Applies a new selection and pulls the spacing back to its recommendation. */
  function applyDefaults(next: {
    speciesSlug?: string;
    optionIndex?: number;
    varietyId?: string;
  }) {
    const nextSpecies =
      next.speciesSlug !== undefined
        ? allSpecies.find((s) => s.slug === next.speciesSlug)!
        : species;
    const nextOptionIndex = next.optionIndex ?? (next.speciesSlug !== undefined ? 0 : optionIndex);
    const nextVarieties = varietiesForOption(nextSpecies, nextOptionIndex);
    const nextVariety =
      nextVarieties.find((v) => v.id === next.varietyId) ??
      // Changing species or rose type can strip the current variety out of the
      // list, so fall back to the first one that is actually selectable.
      nextVarieties.find((v) => v.id === varietyId) ??
      nextVarieties[0];

    const spacing = recommendedSpacing(
      nextSpecies.options[nextOptionIndex] ?? nextSpecies.options[0],
      nextVariety
    );

    if (next.speciesSlug !== undefined) setSpeciesSlug(next.speciesSlug);
    setOptionIndex(nextOptionIndex);
    setVarietyId(nextVariety?.id ?? '');
    setRowRaw(trim(spacing.rowSpacing));
    setInRowRaw(trim(spacing.inRowSpacing));
    setEdited(false);
  }

  function resetToRecommended() {
    setRowRaw(trim(recommended.rowSpacing));
    setInRowRaw(trim(recommended.inRowSpacing));
    setEdited(false);
  }

  const parsedRow = parseNumeric(rowValue);
  const parsedInRow = parseNumeric(inRowValue);
  const parsedArea = parseNumeric(areaRaw);

  const rowError = 'error' in parsedRow ? parsedRow.error : null;
  const inRowError = 'error' in parsedInRow ? parsedInRow.error : null;
  const areaError = 'error' in parsedArea ? parsedArea.error : null;

  const rowWarning = 'value' in parsedRow ? spacingWarning(parsedRow.value) : null;
  const inRowWarning = 'value' in parsedInRow ? spacingWarning(parsedInRow.value) : null;

  const result =
    'value' in parsedRow && 'value' in parsedInRow && 'value' in parsedArea
      ? calculate({
          area: parsedArea.value,
          unit,
          rowSpacing: parsedRow.value,
          inRowSpacing: parsedInRow.value,
        })
      : null;

  const nf = useMemo(() => new Intl.NumberFormat(lang), [lang]);
  const show = (n: number | undefined) => (n === undefined ? '—' : nf.format(n));

  const axisLabel = species.axis === 'type' ? c.typeLabel : c.rootstockLabel;

  // The contact form lives on the home page, and its `scrollTo` effect already
  // reads the query string — so the CTA is a plain link with no new route and
  // no client-side handoff.
  //
  // Targets the FORM, not the contact section. On mobile the section stacks
  // the phone/email/address details first (order-1) and the form second, so
  // landing on the section left the grower looking at a phone number with
  // their prefilled message a screen below. Contact.tsx maps this back to the
  // section on desktop, where the form is already beside the details.
  const quoteHref = (() => {
    const params = new URLSearchParams({ scrollTo: 'contact-form' });
    params.set('species', species.name);
    if (variety) params.set('variety', variety.name);
    params.set(species.axis === 'type' ? 'type' : 'rootstock', option.name);
    params.set('rowSpacing', rowValue);
    params.set('inRowSpacing', inRowValue);
    params.set('area', `${areaRaw} ${unit === 'ha' ? c.unitHa : c.unitM2}`);
    if (result) params.set('plants', String(result.plants));
    params.set(
      'message',
      fill(c.ctaMessage, {
        species: species.name,
        variety: variety?.name ?? '—',
        axisLabel,
        option: option.name,
        row: rowValue,
        inRow: inRowValue,
        area: `${areaRaw} ${unit === 'ha' ? c.unitHa : c.unitM2}`,
        plants: result ? nf.format(result.plants) : '—',
      })
    );
    return `/${lang}?${params.toString()}`;
  })();

  const errorText = (key: FieldError) => c.errors[key];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,26rem)] max-lsw:grid-cols-1 gap-8 max-md:gap-6 items-start">
      {/* ── Inputs ─────────────────────────────────────────────────────── */}
      <div className="rounded-2xl bg-white p-7 max-md:p-5 ring-1 ring-primary/8 shadow-[0_1px_2px_rgba(14,58,39,0.05),0_14px_36px_-22px_rgba(14,58,39,0.28)]">
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 max-ssw:grid-cols-1 gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="calc-species" className={labelClass}>
                {c.speciesLabel}
              </label>
              <select
                id="calc-species"
                className={fieldClass}
                value={speciesSlug}
                onChange={(e) => applyDefaults({ speciesSlug: e.target.value })}
              >
                {allSpecies.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="calc-option" className={labelClass}>
                {axisLabel}
              </label>
              <select
                id="calc-option"
                className={fieldClass}
                value={optionIndex}
                onChange={(e) => applyDefaults({ optionIndex: Number(e.target.value) })}
              >
                {species.options.map((o, i) => (
                  <option key={o.id} value={i}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="calc-variety" className={labelClass}>
              {c.varietyLabel}
            </label>
            <select
              id="calc-variety"
              className={fieldClass}
              value={variety?.id ?? ''}
              onChange={(e) => applyDefaults({ varietyId: e.target.value })}
            >
              {visibleVarieties.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="h-px bg-primary/10" />

          <div className="grid grid-cols-2 max-ssw:grid-cols-1 gap-5">
            <SpacingField
              id="calc-row"
              label={c.rowSpacingLabel}
              value={rowValue}
              onChange={(v) => {
                setRowRaw(v);
                setEdited(true);
              }}
              error={rowError ? errorText(rowError) : null}
              warning={rowWarning ? c.warnings[rowWarning] : null}
            />
            <SpacingField
              id="calc-inrow"
              label={c.inRowSpacingLabel}
              value={inRowValue}
              onChange={(v) => {
                setInRowRaw(v);
                setEdited(true);
              }}
              error={inRowError ? errorText(inRowError) : null}
              warning={inRowWarning ? c.warnings[inRowWarning] : null}
            />
          </div>

          {/* Only offered once a value has actually been changed — otherwise it
              is a button that does nothing, which teaches the grower to
              ignore it. */}
          {edited ? (
            <div className="flex flex-row flex-wrap items-baseline gap-x-3 gap-y-1">
              <button
                type="button"
                onClick={resetToRecommended}
                className="rounded-sm font-heading text-[14px] font-bold text-orange underline underline-offset-4
                           transition-colors duration-200 ease-[var(--ease-out-strong)]
                           hover:text-[var(--color-orange-deep)] hover:cursor-pointer
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
                           focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                {c.reset}
              </button>
              <span className="text-[13px] text-primary/55">
                {fill(c.recommended, {
                  row: trim(recommended.rowSpacing),
                  inRow: trim(recommended.inRowSpacing),
                })}
              </span>
            </div>
          ) : null}

          <div className="h-px bg-primary/10" />

          <div className="flex flex-row max-ssw:flex-col items-start gap-5">
            <div className="flex flex-col gap-2 flex-1 w-full">
              <label htmlFor="calc-area" className={labelClass}>
                {c.areaLabel}
              </label>
              <input
                id="calc-area"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                className={fieldClass}
                value={areaRaw}
                aria-invalid={areaError ? true : undefined}
                aria-describedby={areaError ? 'calc-area-error' : undefined}
                onChange={(e) => setAreaRaw(e.target.value)}
              />
              {areaError ? (
                <p id="calc-area-error" role="alert" className="text-[13px] text-red-600">
                  {errorText(areaError)}
                </p>
              ) : null}
            </div>

            <fieldset className="flex flex-col gap-2 max-ssw:w-full">
              <legend className={labelClass + ' mb-2'}>{c.unitLegend}</legend>
              <div
                className="flex flex-row rounded-xl bg-secondary p-1 ring-1 ring-primary/10"
                role="radiogroup"
                aria-label={c.unitLegend}
              >
                {(['ha', 'm2'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    role="radio"
                    aria-checked={unit === u}
                    onClick={() => setUnit(u)}
                    className={`rounded-lg px-5 py-2 text-[15px] font-heading font-bold
                                transition-[background-color,color,transform] duration-200 ease-[var(--ease-out-strong)]
                                active:scale-[0.97] hover:cursor-pointer
                                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
                                ${
                                  unit === u
                                    ? 'bg-white text-primary shadow-[0_1px_2px_rgba(14,58,39,0.12)]'
                                    : 'text-primary/60 hover:text-primary'
                                }`}
                  >
                    {u === 'ha' ? c.unitHa : c.unitM2}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </div>

      {/* ── Results ────────────────────────────────────────────────────── */}
      <div className="lsw:sticky lsw:top-24 flex flex-col gap-5">
        <div className="rounded-2xl bg-primary p-7 max-md:p-5 text-secondary-light shadow-[0_18px_44px_-26px_rgba(14,58,39,0.7)]">
          <h2 className="font-heading text-[15px] font-bold uppercase tracking-[0.08em] text-secondary-light/60">
            {c.resultsTitle}
          </h2>

          {/* `aria-live` on the container, not on each number: one polite
              announcement per change instead of four talking over each other.
              Nothing here animates — these values change on every keystroke,
              and a transition on that reads as lag. */}
          <div aria-live="polite" aria-atomic="true">
            <p className="mt-4 font-heading text-[15px] text-secondary-light/70">
              {c.results.plants}
            </p>
            <p className="font-heading text-[clamp(2.75rem,8vw,4rem)] font-bold leading-[0.95] tracking-[-0.03em] tabular-nums">
              {show(result?.plants)}
            </p>

            <dl className="mt-6 grid grid-cols-3 max-xsw:grid-cols-1 gap-4 border-t border-secondary-light/15 pt-5">
              <div className="flex flex-col gap-1">
                <dt className="text-[13px] text-secondary-light/60">
                  {c.results.perHectare}
                </dt>
                <dd className="font-heading text-[20px] font-bold tabular-nums">
                  {show(result?.plantsPerHectare)}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-[13px] text-secondary-light/60">{c.results.rows}</dt>
                <dd className="font-heading text-[20px] font-bold tabular-nums">
                  {show(result?.rows)}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-[13px] text-secondary-light/60">
                  {c.results.plantsPerRow}
                </dt>
                <dd className="font-heading text-[20px] font-bold tabular-nums">
                  {show(result?.plantsPerRow)}
                </dd>
              </div>
            </dl>
          </div>

          <Link
            href={quoteHref}
            className="mt-7 flex w-full items-center justify-center rounded-xl bg-[var(--color-orange-deep)] px-5 py-3.5
                       text-center font-heading text-[16px] font-bold text-white
                       transition-[background-color,transform] duration-200 ease-[var(--ease-out-strong)]
                       hover:bg-[var(--color-orange-deep-hover)] active:scale-[0.98]
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70
                       focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-primary)]"
          >
            {c.cta}
          </Link>
        </div>

        <p className="text-[13px] leading-relaxed text-primary/60 text-pretty">
          {c.disclaimer}
        </p>
      </div>
    </div>
  );
}

function SpacingField({
  id,
  label,
  value,
  onChange,
  error,
  warning,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error: string | null;
  warning: string | null;
}) {
  const describedBy = error ? `${id}-error` : warning ? `${id}-warning` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className={fieldClass}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-red-600">
          {error}
        </p>
      ) : warning ? (
        // A warning, not a block: the value is still used in the calculation
        // above, so the results always match what is in the field.
        <p id={`${id}-warning`} className="text-[13px] text-[var(--color-orange-deep)]">
          {warning}
        </p>
      ) : null}
    </div>
  );
}
