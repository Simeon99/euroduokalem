'use client'

import React from 'react'
import { useParams } from 'next/navigation'
import { Translation } from '../../[lang]/dictionaries'
import {
  OTHER_COUNTRIES,
  OTHER_COUNTRY,
  QUANTITY_KEYS,
  TARGET_COUNTRIES,
  countryName,
} from '@/lib/inquiry'

const selectClasses =
  'w-full border-0 border-b-2 border-gray-300 focus:border-[#0E3A27] bg-transparent text-gray-900 pt-1 pb-1.5 focus:outline-none transition hover:cursor-pointer'

/**
 * Delivery country + estimated quantity: the two qualifying questions both
 * inquiry forms ask before the message. Styled to sit with the floating-label
 * inputs around it (label in its raised position, underline field).
 */
const InquiryQualifiers = ({
  t,
  country,
  quantity,
  onChange,
}: {
  t: Translation
  country: string
  quantity: string
  onChange: (field: 'country' | 'quantity', value: string) => void
}) => {
  const params = useParams()
  const lang = (params?.lang as string) ?? 'en'
  const copy = t.home.contact

  return (
    <div className="mt-6 grid grid-cols-2 max-ssw:grid-cols-1 gap-x-6 gap-y-6">
      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-500">
          {copy.country}
          <span className="text-red-600"> *</span>
        </span>
        <select
          name="country"
          value={country}
          required
          onChange={(e) => onChange('country', e.target.value)}
          className={selectClasses + (country ? '' : ' text-gray-400')}
        >
          <option value="" disabled>
            {copy.countryPlaceholder}
          </option>
          {/* Names come from the browser's Intl data, which can word a few
              of them differently from the server's — hence the hydration
              warning is suppressed on the text, not the values. */}
          {TARGET_COUNTRIES.map((code) => (
            <option key={code} value={code} className="text-gray-900" suppressHydrationWarning>
              {countryName(code, lang)}
            </option>
          ))}
          <option disabled>──────────</option>
          {OTHER_COUNTRIES.map((code) => (
            <option key={code} value={code} className="text-gray-900" suppressHydrationWarning>
              {countryName(code, lang)}
            </option>
          ))}
          <option value={OTHER_COUNTRY} className="text-gray-900">
            {copy.countryOther}
          </option>
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-500">
          {copy.quantity}
          <span className="text-red-600"> *</span>
        </span>
        <select
          name="quantity"
          value={quantity}
          required
          onChange={(e) => onChange('quantity', e.target.value)}
          className={selectClasses + (quantity ? '' : ' text-gray-400')}
        >
          <option value="" disabled>
            {copy.quantityPlaceholder}
          </option>
          {QUANTITY_KEYS.map((key) => (
            <option key={key} value={key} className="text-gray-900">
              {copy.quantityOptions[key]}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

export default InquiryQualifiers
