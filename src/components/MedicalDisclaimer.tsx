/**
 * Medical disclaimer component for Havenly
 * Displays appropriate medical disclaimers in a calming, non-alarming way
 */

import { getMedicalDisclaimer, formatDisclaimerForUI, DisclaimerOptions } from '@/lib/medical-disclaimers'

interface MedicalDisclaimerProps {
  context?: DisclaimerOptions['context']
  placement?: DisclaimerOptions['placement']
  tone?: DisclaimerOptions['tone']
  uiContext?: 'card' | 'modal' | 'tooltip' | 'footer' | 'inline'
  className?: string
  showIcon?: boolean
}

export function MedicalDisclaimer({
  context = 'general',
  placement = 'inline',
  tone = 'gentle',
  uiContext = 'inline',
  className = '',
  showIcon = true
}: MedicalDisclaimerProps) {
  const disclaimer = getMedicalDisclaimer({ context, placement, tone })
  const formatted = formatDisclaimerForUI(disclaimer, uiContext)

  return (
    <div className={`${formatted.className} ${className}`}>
      <div className="flex items-start gap-2">
        {showIcon && formatted.icon && (
          <span className="material-symbols-outlined text-base mt-0.5 opacity-60 flex-shrink-0">
            {formatted.icon}
          </span>
        )}
        <p className="flex-1">{formatted.text}</p>
      </div>
    </div>
  )
}

/**
 * Compact disclaimer for footers
 */
export function FooterDisclaimer({ className = '' }: { className?: string }) {
  return (
    <MedicalDisclaimer
      context="general"
      placement="footer"
      tone="brief"
      uiContext="footer"
      showIcon={false}
      className={className}
    />
  )
}

/**
 * AI-specific disclaimer for reassurance responses
 */
export function AIDisclaimerCard({ className = '' }: { className?: string }) {
  return (
    <MedicalDisclaimer
      context="ai-reassurance"
      placement="inline"
      tone="gentle"
      uiContext="card"
      showIcon={true}
      className={className}
    />
  )
}

/**
 * Emergency guidance component
 */
interface EmergencyGuidanceProps {
  type: 'baby-emergency' | 'postpartum-crisis' | 'general'
  className?: string
}

export function EmergencyGuidance({ type, className = '' }: EmergencyGuidanceProps) {
  const getGuidanceText = () => {
    switch (type) {
      case 'baby-emergency':
        return "If your baby is having difficulty breathing, is unresponsive, or you believe they need immediate medical attention, call 911 or go to your nearest emergency room immediately."
      case 'postpartum-crisis':
        return "If you're experiencing thoughts of harming yourself or your baby, please reach out for help immediately. Contact your healthcare provider, call 988 (Suicide & Crisis Lifeline), or go to your nearest emergency room."
      case 'general':
      default:
        return "For non-emergency medical concerns, contact your pediatrician's office. Many practices have 24-hour nurse lines for after-hours questions."
    }
  }

  const getIconColor = () => {
    switch (type) {
      case 'baby-emergency':
      case 'postpartum-crisis':
        return 'text-red-600'
      case 'general':
      default:
        return 'text-blue-600'
    }
  }

  return (
    <div className={`p-4 rounded-lg border-l-4 ${
      type === 'baby-emergency' || type === 'postpartum-crisis' 
        ? 'bg-red-50 border-red-200' 
        : 'bg-blue-50 border-blue-200'
    } ${className}`}>
      <div className="flex items-start gap-3">
        <span className={`material-symbols-outlined text-xl mt-0.5 ${getIconColor()}`}>
          {type === 'baby-emergency' || type === 'postpartum-crisis' ? 'emergency' : 'medical_information'}
        </span>
        <div className="flex-1">
          <p className="text-sm font-medium text-[#4A4A4A] leading-relaxed">
            {getGuidanceText()}
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Inline disclaimer for AI responses (minimal styling)
 */
export function InlineAIDisclaimer({ className = '' }: { className?: string }) {
  return (
    <p className={`text-xs text-[#757575] italic mt-3 opacity-80 ${className}`}>
      This guidance is for emotional support only and is not medical advice. Trust your instincts and contact your pediatrician if you have concerns.
    </p>
  )
}