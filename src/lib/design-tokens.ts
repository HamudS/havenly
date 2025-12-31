/**
 * Havenly Design System Tokens
 * Unified design tokens for consistent styling across the app
 */

export const colors = {
  // Primary brand color - sage green (calming, nurturing)
  primary: '#a8c2b5',
  primaryHover: '#97b3a4',
  primaryLight: 'rgba(168, 194, 181, 0.1)',
  primaryMuted: 'rgba(168, 194, 181, 0.2)',

  // Background colors
  background: '#FAF9F7', // Warm white - main background
  backgroundCard: '#FFFFFF',
  backgroundMuted: '#f5f5f3', // Slightly darker for sections

  // Text colors
  textPrimary: '#4A4A4A', // Main text
  textSecondary: '#757575', // Muted/secondary text
  textMuted: '#9a9a9a', // Very muted text

  // Accent colors for different event types
  accentSleep: '#ebe7f3', // Soft lavender
  accentSleepText: '#7d7293',
  accentFeed: '#e5f2f3', // Soft teal
  accentFeedText: '#6e8579',
  accentCry: '#f5e8e8', // Soft pink
  accentCryText: '#8c7979',

  // UI colors
  border: '#e8e5e1',
  borderLight: '#f0ede9',
  shadow: 'rgba(168, 194, 181, 0.15)',

  // Status colors
  success: '#a8c2b5',
  error: '#d4a5a5',
  warning: '#e6ddd3',
} as const

export const fonts = {
  // Use Inter as the primary font throughout
  primary: "'Inter', sans-serif",
  display: "'Inter', sans-serif",
} as const

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
} as const

export const borderRadius = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  full: '9999px',
} as const

export const shadows = {
  sm: '0 2px 8px rgba(0, 0, 0, 0.04)',
  md: '0 4px 16px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 30px -5px rgba(0, 0, 0, 0.08)',
  soft: '0 20px 40px -10px rgba(168, 194, 181, 0.2)',
} as const

// CSS class helpers for consistent styling
export const styles = {
  // Page backgrounds
  pageBackground: 'bg-[#FAF9F7]',
  
  // Card styles
  card: 'bg-white rounded-2xl shadow-sm border border-[#e8e5e1]',
  cardHover: 'hover:shadow-md transition-shadow',
  
  // Text styles
  heading: 'text-[#4A4A4A] font-semibold',
  body: 'text-[#4A4A4A]',
  muted: 'text-[#757575]',
  
  // Button styles
  buttonPrimary: 'bg-[#a8c2b5] hover:bg-[#97b3a4] text-white',
  buttonSecondary: 'bg-white hover:bg-gray-50 text-[#4A4A4A] border border-[#e8e5e1]',
  
  // Input styles
  input: 'border-[#e8e5e1] focus:border-[#a8c2b5] focus:ring-[#a8c2b5]/20',
} as const
