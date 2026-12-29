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
    'focus-visible:ring-sage/50',
    'focus-visible:ring-offset-2',
    'disabled:opacity-50',
    'disabled:cursor-not-allowed',
    'disabled:transform-none'
  ]

  const variantClasses = {
    primary: [
      'hv-btn-primary'
    ],
    secondary: [
      'bg-white/80',
      'dark:bg-dark-card',
      'hover:bg-white',
      'dark:hover:bg-dark-elevated',
      'text-ink',
      'border',
      'border-line',
      'shadow-sm',
      'backdrop-blur'
    ],
    ghost: [
      'bg-transparent',
      'hover:bg-sage/10',
      'text-ink',
    ],
    logging: [
      'hv-card',
      'hover:-translate-y-0.5',
      'text-ink',
      'flex-col',
      'h-[160px]',
      'rounded-3xl'
    ]
  }

  const sizeClasses = {
    sm: ['h-10', 'px-4', 'text-sm', 'rounded-full'],
    md: ['h-12', 'px-6', 'text-base', 'rounded-full'],
    lg: ['h-14', 'px-8', 'text-lg', 'rounded-full'],
    xl: ['h-16', 'px-10', 'text-xl', 'rounded-full']
  }

  // Special handling for logging buttons
  if (variant === 'logging') {
    sizeClasses.sm = ['w-full', 'h-[140px]', 'p-4', 'rounded-3xl']
    sizeClasses.md = ['w-full', 'h-[160px]', 'p-4', 'rounded-3xl']
    sizeClasses.lg = ['w-full', 'h-[180px]', 'p-6', 'rounded-3xl']
    sizeClasses.xl = ['w-full', 'h-[200px]', 'p-8', 'rounded-3xl']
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
          <div className="w-14 h-14 rounded-full bg-sage flex items-center justify-center text-white shadow-sm animate-[scale-in_0.2s_ease-out]">
            <span className="material-symbols-outlined text-[32px]">
              check
            </span>
          </div>
          <span className="text-sm sm:text-lg font-semibold text-sage-ink">Logged!</span>
        </>
      ) : (
        <>
          {icon && variant === 'logging' && (
            <div className="w-14 h-14 rounded-2xl bg-white dark:bg-dark-elevated flex items-center justify-center text-sage-ink shadow-sm group-hover:scale-110 transition-transform duration-300">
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