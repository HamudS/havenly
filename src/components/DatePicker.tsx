'use client'

import React, { useState, useRef, useEffect } from 'react'

interface DatePickerProps {
  value: string
  onChange: (date: string) => void
  maxDate?: string
  minDate?: string
  placeholder?: string
  error?: boolean
  label?: string
  helperText?: string
  errorText?: string
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function DatePicker({
  value,
  onChange,
  maxDate,
  minDate,
  placeholder = 'Select date',
  error = false,
  label,
  helperText,
  errorText,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => {
    if (value) return new Date(value)
    if (maxDate) return new Date(maxDate)
    return new Date()
  })
  const containerRef = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedDate = value ? new Date(value) : null

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay()
  }

  const isDateDisabled = (date: Date) => {
    // Normalize dates to compare only year, month, day (ignore time)
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    
    if (maxDate) {
      const max = new Date(maxDate + 'T00:00:00')
      const maxOnly = new Date(max.getFullYear(), max.getMonth(), max.getDate())
      if (dateOnly > maxOnly) return true
    }
    if (minDate) {
      const min = new Date(minDate + 'T00:00:00')
      const minOnly = new Date(min.getFullYear(), min.getMonth(), min.getDate())
      if (dateOnly < minOnly) return true
    }
    return false
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelected = (date: Date) => {
    if (!selectedDate) return false
    return date.toDateString() === selectedDate.toDateString()
  }

  const handleDateSelect = (day: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day)
    if (isDateDisabled(newDate)) return
    
    const year = newDate.getFullYear()
    const month = String(newDate.getMonth() + 1).padStart(2, '0')
    const dayStr = String(day).padStart(2, '0')
    const dateStr = `${year}-${month}-${dayStr}`
    
    onChange(dateStr)
    setIsOpen(false)
  }

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))
  }

  const handleYearChange = (year: number) => {
    setViewDate(new Date(year, viewDate.getMonth(), 1))
  }

  const formatDisplayDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const renderCalendar = () => {
    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()
    const daysInMonth = getDaysInMonth(year, month)
    const firstDay = getFirstDayOfMonth(year, month)
    const days: React.ReactNode[] = []

    // Empty cells for days before the first day of month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10" />)
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      const disabled = isDateDisabled(date)
      const selected = isSelected(date)
      const today = isToday(date)

          days.push(
        <button
          key={day}
          type="button"
          disabled={disabled}
          onClick={() => handleDateSelect(day)}
          className={`
            h-10 w-10 rounded-lg flex items-center justify-center text-sm font-medium
            transition-all duration-150
            ${disabled 
              ? 'text-[#d0d0d0] cursor-not-allowed' 
              : 'hover:bg-[#a8c2b5]/20 cursor-pointer'
            }
            ${selected 
              ? 'bg-[#a8c2b5] text-white hover:bg-[#97b3a4]' 
              : ''
            }
            ${today && !selected 
              ? 'border-2 border-[#a8c2b5] text-[#a8c2b5]' 
              : ''
            }
            ${!selected && !today && !disabled 
              ? 'text-[#4A4A4A]' 
              : ''
            }
          `}
        >
          {day}
        </button>
      )
    }

    return days
  }

  // Generate year options (last 5 years)
  const currentYear = new Date().getFullYear()
  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i)

  return (
    <div className="flex flex-col gap-3" ref={containerRef}>
      {label && (
        <label className="text-lg font-semibold text-[#4A4A4A] pl-1">
          {label}
        </label>
      )}
      
      <div className="relative">
        {/* Input Field */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`
            w-full rounded-xl border-0 bg-white py-4 pl-12 pr-4 text-lg text-left
            shadow-[0_4px_20px_-2px_rgba(168,194,181,0.08)]
            focus:ring-2 focus:ring-[#a8c2b5]/50 focus:outline-none
            transition-all duration-200
            ${error ? 'ring-2 ring-red-300' : ''}
            ${isOpen ? 'ring-2 ring-[#a8c2b5]/50' : ''}
          `}
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#757575]">
            <span className="material-symbols-outlined">calendar_today</span>
          </div>
          <span className={value ? 'text-[#4A4A4A]' : 'text-[#757575]'}>
            {value ? formatDisplayDate(value) : placeholder}
          </span>
          <div className="absolute inset-y-0 right-0 flex items-center pr-4 text-[#757575]">
            <span className={`material-symbols-outlined transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
              expand_more
            </span>
          </div>
        </button>

        {/* Calendar Dropdown */}
        {isOpen && (
          <div className="absolute z-50 mt-2 w-full bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-[#e8e5e1] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Header */}
            <div className="p-4 border-b border-[#e8e5e1] bg-[#FAF9F7]">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-2 rounded-lg hover:bg-[#a8c2b5]/10 text-[#757575] hover:text-[#a8c2b5] transition-colors"
                >
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-[#4A4A4A]">
                    {MONTHS[viewDate.getMonth()]}
                  </span>
                  <select
                    value={viewDate.getFullYear()}
                    onChange={(e) => handleYearChange(Number(e.target.value))}
                    className="bg-transparent text-lg font-semibold text-[#4A4A4A] cursor-pointer focus:outline-none hover:text-[#a8c2b5] transition-colors"
                  >
                    {yearOptions.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-2 rounded-lg hover:bg-[#a8c2b5]/10 text-[#757575] hover:text-[#a8c2b5] transition-colors"
                >
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            </div>

            {/* Days Header */}
            <div className="grid grid-cols-7 gap-1 px-4 pt-3 pb-2">
              {DAYS.map(day => (
                <div key={day} className="h-10 flex items-center justify-center text-xs font-medium text-[#757575] uppercase">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 px-4 pb-4">
              {renderCalendar()}
            </div>

            {/* Quick Actions */}
            <div className="p-3 border-t border-[#e8e5e1] bg-[#FAF9F7] flex justify-between">
              <button
                type="button"
                onClick={() => {
                  const today = new Date()
                  const year = today.getFullYear()
                  const month = String(today.getMonth() + 1).padStart(2, '0')
                  const day = String(today.getDate()).padStart(2, '0')
                  const todayStr = `${year}-${month}-${day}`
                  
                  // Check if today is disabled
                  if (!isDateDisabled(today)) {
                    onChange(todayStr)
                    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1))
                    setIsOpen(false)
                  }
                }}
                className="text-sm font-medium text-[#a8c2b5] hover:text-[#97b3a4] transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange('')
                  setIsOpen(false)
                }}
                className="text-sm font-medium text-[#757575] hover:text-[#4A4A4A] transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Helper/Error Text */}
      {error && errorText ? (
        <p className="text-sm text-red-600 pl-1 flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">error</span>
          {errorText}
        </p>
      ) : helperText ? (
        <p className="text-sm text-[#757575] pl-1">
          {helperText}
        </p>
      ) : null}
    </div>
  )
}
