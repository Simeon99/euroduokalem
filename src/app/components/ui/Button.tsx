'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  isLoading?: boolean;
}

export default function Button({
  label,
  variant = 'primary',
  isLoading = false,
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses =
    `px-10 max-xsw:px-4 py-4 rounded-xl text-xl font-semibold transition-all duration-300
     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-orange-deep)]
     ${disabled ? '' : 'active:scale-95 hover:-translate-y-0.5 hover:shadow-lg'}`;

  const variants = {
    // #D7740A (--color-orange) only measures ~3.3:1 with white text; the
    // deep/deep-hover pair keeps the same hue at AA-passing contrast.
    primary: `bg-[var(--color-orange-deep)] text-white ${disabled ? '' : 'hover:bg-[var(--color-orange-deep-hover)]'}`,
    secondary: `text-[var(--color-primary)] border border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-secondary-light)]`,
    // Light/glass button for use over photography (the hero), not tied to
    // any specific section — kept visually distinct from the solid CTAs.
    ghost: `bg-gray-100 text-[var(--color-primary)] hover:bg-gray-200 border border-gray-300 shadow-sm`,
  };

  const disabledClasses = `opacity-50 cursor-not-allowed ${disabled ? '' : 'hover:scale-100 hover:bg-inherit'}`;

  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${disabled ? disabledClasses : 'hover:cursor-pointer'}`}
      disabled={disabled}
      {...props}
    >
      <div className="flex flex-row gap-2 items-center justify-center">
        {label}
        {isLoading && (
          <div className="flex items-center justify-center">
            <div className="w-7 h-7 border-4 border-t-transparent border-white rounded-full animate-spin"></div>
          </div>
        )}
      </div>
    </button>
  );
}
