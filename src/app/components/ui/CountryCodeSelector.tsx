'use client';

import React, { useMemo, useEffect } from 'react';
import countries from 'country-calling-code';

const withPlus = (s: string) => (s.startsWith('+') ? s : `+${s}`);

/**
 * Calling-code picker. Controlled by `iso` so the form can move it along with
 * the delivery country (a buyer shipping to Uzbekistan most likely has a +998
 * number); whenever `iso` changes, including on mount, `onSelect` receives
 * that country's code to prefill the phone field with.
 */
const CountryCodeSelector = ({
    iso,
    onIsoChange,
    onSelect,
}: {
    iso: string;
    onIsoChange: (iso: string) => void;
    onSelect: (code: string) => void;
}) => {
    const list = useMemo(
        () =>
            countries
                .map(c => ({
                    name: c.country,
                    iso: c.isoCode2,
                    code: withPlus(c.countryCodes[0] || '')
                }))
                .sort((a, b) => a.name.localeCompare(b.name)),
        []
    );

    const selected = list.find(c => c.iso === iso) || list.find(c => c.iso === 'RS') || list[0];

    useEffect(() => {
        if (selected) onSelect(selected.code);
        // Only a change of country should rewrite the phone prefix, not a new
        // `onSelect` identity on every parent render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selected?.iso]);

    return (
        <div className="relative inline-block w-64 max-ssw:w-[70%]">
            <select
                value={selected?.iso}
                onChange={(e) => onIsoChange(e.target.value)}
                className="peer w-full border-0 border-b-2 border-gray-300 focus:border-[#0E3A27] bg-transparent text-gray-900 placeholder-transparent focus:outline-none transition"
            >
                {list.map(c => (
                    <option key={c.iso} value={c.iso}>
                        {c.name} ({c.code})
                    </option>
                ))}
            </select>
        </div>
    );
};

export default CountryCodeSelector;
