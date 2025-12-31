'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface MobileInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  icon?: string
  error?: string
  helperText?: string
  variant?: 'default' | 'floating'
}

export function MobileInput({
  label,
  icon,
  error,
  helperText,
  variant = 'default',
  className,
  ...props
}: MobileInputProps) {
  const [focused, setFocused] = React.useState(false)
  const [hasValue, setHasValue] = React.useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasValue(e.target.value.length > 0)
    props.onChange?.(e)
  }

  const inputClasses = cn(
    'no-zoom', // Prevent zoom on iOS
    'w-full',
    'h-14',
    'rounded-xl',
    'border',
    'bg-white',
    'text-base',
    'text-[#4A4A4A]',
    'placeholder:text-[#9a9a9a]',
    'transition-all',
    'duration-200',
    'focus:outline-none',
    'focus:ring-2',
    'focus:ring-[#a8c2b5]/30',
    'disabled:opacity-50',
    'disabled:cursor-not-allowed',
    {
      'border-red-300 focus:border-red-300 focus:ring-red-200': error,
      'border-[#e8e5e1] focus:border-[#a8c2b5]': !error,
      'pl-12': icon,
      'pl-4': !icon,
      'pr-4': true
    },
    className
  )

  const labelClasses = cn(
    'block',
    'text-base',
    'font-medium',
    'mb-2',
    'transition-colors',
    {
      'text-red-600': error,
      'text-[#4A4A4A]': !error
    }
  )

  return (
    <div className="w-full">
      {label && variant === 'default' && (
        <label className={labelClasses}>
          {label}
        </label>
      )}
      
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a8c2b5] pointer-events-none">
            <span className="material-symbols-outlined text-xl">
              {icon}
            </span>
          </div>
        )}
        
        <input
          className={inputClasses}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={handleChange}
          {...props}
        />
        
        {label && variant === 'floating' && (
          <label
            className={cn(
              'absolute',
              'left-4',
              'transition-all',
              'duration-200',
              'pointer-events-none',
              'text-[#9a9a9a]',
              {
                'top-1/2 -translate-y-1/2 text-base': !focused && !hasValue,
                'top-2 text-xs text-[#a8c2b5]': focused || hasValue,
                'left-12': icon && (!focused && !hasValue),
                'left-4': !icon || focused || hasValue
              }
            )}
          >
            {label}
          </label>
        )}
      </div>
      
      {error && (
        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">error</span>
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p className="mt-2 text-sm text-[#757575]">
          {helperText}
        </p>
      )}
    </div>
  )
}