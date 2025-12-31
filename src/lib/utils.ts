import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Date utilities for baby age calculations
export function calculateBabyAge(birthDate: Date): number {
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - birthDate.getTime())
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

export function formatBabyAge(ageInDays: number): string {
  if (ageInDays < 7) {
    return `${ageInDays} day${ageInDays === 1 ? '' : 's'} old`
  } else if (ageInDays < 30) {
    const weeks = Math.floor(ageInDays / 7)
    const days = ageInDays % 7
    if (days === 0) {
      return `${weeks} week${weeks === 1 ? '' : 's'} old`
    }
    return `${weeks} week${weeks === 1 ? '' : 's'}, ${days} day${days === 1 ? '' : 's'} old`
  } else {
    const months = Math.floor(ageInDays / 30)
    const remainingDays = ageInDays % 30
    if (remainingDays < 7) {
      return `${months} month${months === 1 ? '' : 's'} old`
    }
    const weeks = Math.floor(remainingDays / 7)
    return `${months} month${months === 1 ? '' : 's'}, ${weeks} week${weeks === 1 ? '' : 's'} old`
  }
}

// Time of day utilities for AI context
export function getTimeOfDay(): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 21) return 'evening'
  return 'night'
}

// Validation utilities
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function isValidBirthDate(date: Date): boolean {
  const now = new Date()
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
  return date <= now && date >= oneYearAgo
}