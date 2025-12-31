'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface TouchButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'logging'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  icon?: string
  children: React.ReactNode
  loading?: boolean
  confirmed?: boolean
}

export function TouchButton({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  loading = false,
  confirmed = false,
  className,
  disabled,
  ...props
}: TouchButtonProps) {
  const baseClasses = [
    'touch-target',
    'touch-feedback',
    'mobile-bounce',
    'no-select',
    'inline-flex',
    'items-center',
    'justify-center',
    'gap-2',
    'font-medium',
    'transition-all',
    'duration-200',
    'focus:outline-none',
    'focus-visible:ring-2',
    'focus-visible:ring-[#a8c2b5]/50',
    'focus-visible:ring-offset-2',
    'disabled:opacity-50',
    'disabled:cursor-not-allowed',
    'disabled:transform-none'
  ]

  const variantClasses = {
    primary: [
      'bg-[#a8c2b5]',
      'hover:bg-[#97b3a4]',
      'text-white',
      'shadow-[0_4px_20px_-2px_rgba(168,194,181,0.3)]',
      'active:shadow-[0_2px_10px_-2px_rgba(168,194,181,0.4)]'
    ],
    secondary: [
      'bg-white',
      'hover:bg-gray-50',
      'text-[#4A4A4A]',
      'border',
      'border-[#e8e5e1]',
      'shadow-sm'
    ],
    ghost: [
      'bg-transparent',
      'hover:bg-[#a8c2b5]/10',
      'text-[#4A4A4A]'
    ],
    logging: [
      'bg-[#a8c2b5]/10',
      'hover:bg-[#a8c2b5]/15',
      'text-[#4A4A4A]',
      'flex-col',
      'h-[160px]',
      'rounded-xl'
    ]
  }

  const sizeClasses = {
    sm: ['h-10', 'px-4', 'text-sm', 'rounded-lg'],
    md: ['h-12', 'px-6', 'text-base', 'rounded-xl'],
    lg: ['h-14', 'px-8', 'text-lg', 'rounded-xl'],
    xl: ['h-16', 'px-10', 'text-xl', 'rounded-2xl']
  }

  // Special handling for logging buttons
  if (variant === 'logging') {
    sizeClasses.sm = ['w-full', 'h-[140px]', 'p-4', 'rounded-xl']
    sizeClasses.md = ['w-full', 'h-[160px]', 'p-4', 'rounded-xl']
    sizeClasses.lg = ['w-full', 'h-[180px]', 'p-6', 'rounded-xl']
    sizeClasses.xl = ['w-full', 'h-[200px]', 'p-8', 'rounded-xl']
  }

  const classes = cn(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    className
  )

  return (
    <button
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span>Loading...</span>
        </>
      ) : confirmed && variant === 'logging' ? (
        <>
          <div className="w-14 h-14 rounded-full bg-[#a8c2b5] flex items-center justify-center text-white shadow-sm animate-[scale-in_0.2s_ease-out]">
            <span className="material-symbols-outlined text-[32px]">
              check
            </span>
          </div>
          <span className="text-sm sm:text-lg font-semibold text-[#a8c2b5]">Logged!</span>
        </>
      ) : (
        <>
          {icon && variant === 'logging' && (
            <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-[#a8c2b5] shadow-sm group-hover:scale-110 transition-transform duration-300">
              <span className="material-symbols-outlined text-[32px]">
                {icon}
              </span>
            </div>
          )}
          {icon && variant !== 'logging' && (
            <span className="material-symbols-outlined text-current">
              {icon}
            </span>
          )}
          {children}
        </>
      )}
    </button>
  )
}