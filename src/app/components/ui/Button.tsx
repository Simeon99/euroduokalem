'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  // 'md' is every existing CTA's size, unchanged. 'sm' is for a button that
  // supports the page rather than driving its main conversion — e.g. an
  // inline "ask about this" next to meta text, where the full hero-CTA size
  // would outweigh the content it sits beside.
  size?: 'md' | 'sm';
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { label, variant = 'primary', size = 'md', isLoading = false, disabled, ...props },
  ref
) {
  const sizes = {
    md: 'px-10 max-xsw:px-4 py-4 rounded-xl text-xl',
    sm: 'px-5 py-2.5 rounded-lg text-[15px]',
  };

  const baseClasses =
    `${sizes[size]} font-semibold transition-all duration-300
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
      ref={ref}
      className={`${baseClasses} ${variants[variant]} ${disabled ? disabledClasses : 'hover:cursor-pointer'}`}
      disabled={disabled}
      {...props}
    >
      <div className="flex flex-row gap-2 items-center justify-center">
        {label}
        {isLoading && (
          <div className="flex items-center justify-center">
            <div
              className={`${size === 'sm' ? 'w-4 h-4 border-2' : 'w-7 h-7 border-4'} border-t-transparent border-white rounded-full animate-spin`}
            />
          </div>
        )}
      </div>
    </button>
  );
});

export default Button;
