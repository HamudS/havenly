/**
 * Medical advice disclaimers for Havenly
 * Ensures clear communication that content is not medical advice
 */

export interface DisclaimerOptions {
  context?: 'ai-reassurance' | 'general' | 'baby-guidance' | 'feeding' | 'sleep'
  placement?: 'inline' | 'footer' | 'modal'
  tone?: 'gentle' | 'formal' | 'brief'
}

/**
 * Standard medical disclaimers for different contexts
 */
export const MEDICAL_DISCLAIMERS = {
  // AI Reassurance specific disclaimers
  AI_REASSURANCE_GENTLE: "This guidance is for emotional support only and is not medical advice. Trust your instincts and contact your pediatrician if you have concerns about your baby's health.",
  
  AI_REASSURANCE_BRIEF: "Not medical advice. Contact your pediatrician with health concerns.",
  
  AI_REASSURANCE_INLINE: "Please remember, this is emotional support, not medical advice.",
  
  // General baby guidance disclaimers
  GENERAL_GENTLE: "This information is for educational and emotional support purposes only. It is not intended as medical advice. Always consult with your pediatrician for medical concerns about your baby.",
  
  GENERAL_FORMAL: "IMPORTANT: This content is not medical advice and should not replace professional medical consultation. Always seek the advice of your pediatrician or other qualified healthcare provider with any questions about your baby's health.",
  
  // Context-specific disclaimers
  FEEDING_GUIDANCE: "Feeding guidance provided is for general support only. Consult your pediatrician or lactation consultant for specific feeding concerns or medical advice.",
  
  SLEEP_GUIDANCE: "Sleep information is for general guidance only. Safe sleep practices should always follow your pediatrician's recommendations and current medical guidelines.",
  
  // Emergency disclaimer
  EMERGENCY: "If you believe your baby needs immediate medical attention, contact your pediatrician or emergency services right away. This app is not for medical emergencies.",
  
  // Footer disclaimers
  FOOTER_BRIEF: "Not medical advice • Consult your pediatrician for health concerns",
  
  FOOTER_DETAILED: "Havenly provides emotional support and general information only. This is not medical advice. Always consult your pediatrician for medical concerns about your baby's health and development."
} as const

/**
 * Get appropriate medical disclaimer based on context and options
 */
export function getMedicalDisclaimer(options: DisclaimerOptions = {}): string {
  const { context = 'general', placement = 'inline', tone = 'gentle' } = options
  
  // AI Reassurance context
  if (context === 'ai-reassurance') {
    if (placement === 'footer') {
      return MEDICAL_DISCLAIMERS.FOOTER_BRIEF
    }
    if (tone === 'brief') {
      return MEDICAL_DISCLAIMERS.AI_REASSURANCE_BRIEF
    }
    if (placement === 'inline') {
      return MEDICAL_DISCLAIMERS.AI_REASSURANCE_INLINE
    }
    return MEDICAL_DISCLAIMERS.AI_REASSURANCE_GENTLE
  }
  
  // Context-specific disclaimers
  if (context === 'feeding') {
    return MEDICAL_DISCLAIMERS.FEEDING_GUIDANCE
  }
  
  if (context === 'baby-guidance' || context === 'sleep') {
    return MEDICAL_DISCLAIMERS.SLEEP_GUIDANCE
  }
  
  // General disclaimers
  if (placement === 'footer') {
    return tone === 'brief' 
      ? MEDICAL_DISCLAIMERS.FOOTER_BRIEF 
      : MEDICAL_DISCLAIMERS.FOOTER_DETAILED
  }
  
  if (tone === 'formal') {
    return MEDICAL_DISCLAIMERS.GENERAL_FORMAL
  }
  
  return MEDICAL_DISCLAIMERS.GENERAL_GENTLE
}

/**
 * Add medical disclaimer to AI response content
 */
export function addDisclaimerToAIResponse(
  content: string, 
  options: DisclaimerOptions = {}
): string {
  const disclaimer = getMedicalDisclaimer({
    context: 'ai-reassurance',
    tone: 'gentle',
    ...options
  })
  
  // Add disclaimer as a separate paragraph with gentle formatting
  return `${content}\n\n*${disclaimer}*`
}

/**
 * Check if content needs a medical disclaimer
 */
export function needsMedicalDisclaimer(content: string): boolean {
  const medicalKeywords = [
    'health', 'medical', 'doctor', 'pediatrician', 'symptom', 'concern',
    'development', 'growth', 'feeding', 'sleep', 'crying', 'behavior',
    'milestone', 'normal', 'typical', 'unusual', 'problem', 'issue'
  ]
  
  const contentLower = content.toLowerCase()
  return medicalKeywords.some(keyword => contentLower.includes(keyword))
}

/**
 * Format disclaimer for different UI contexts
 */
export function formatDisclaimerForUI(
  disclaimer: string,
  uiContext: 'card' | 'modal' | 'tooltip' | 'footer' | 'inline' = 'inline'
): {
  text: string
  className: string
  icon?: string
} {
  const baseClasses = "text-sm leading-relaxed"
  
  switch (uiContext) {
    case 'card':
      return {
        text: disclaimer,
        className: `${baseClasses} text-[#757575] bg-[#f8fcfc] p-4 rounded-lg border border-[#e0e7f1] italic`,
        icon: 'info'
      }
    
    case 'modal':
      return {
        text: disclaimer,
        className: `${baseClasses} text-[#4A4A4A] p-4 bg-blue-50 border-l-4 border-blue-200 rounded`,
        icon: 'medical_information'
      }
    
    case 'tooltip':
      return {
        text: disclaimer,
        className: `${baseClasses} text-[#757575] max-w-xs`,
        icon: 'info'
      }
    
    case 'footer':
      return {
        text: disclaimer,
        className: `text-xs text-[#757575] opacity-80`,
        icon: 'medical_information'
      }
    
    case 'inline':
    default:
      return {
        text: disclaimer,
        className: `${baseClasses} text-[#757575] italic mt-4 p-3 bg-[#f8fcfc] rounded-lg border border-[#e0e7f1]`,
        icon: 'info'
      }
  }
}

/**
 * Emergency contact information for critical situations
 */
export const EMERGENCY_CONTACTS = {
  PEDIATRIC_EMERGENCY: "If your baby is having difficulty breathing, is unresponsive, or you believe they need immediate medical attention, call 911 or go to your nearest emergency room immediately.",
  
  PEDIATRICIAN_GUIDANCE: "For non-emergency medical concerns, contact your pediatrician's office. Many practices have 24-hour nurse lines for after-hours questions.",
  
  POSTPARTUM_SUPPORT: "If you're experiencing thoughts of harming yourself or your baby, please reach out for help immediately. Contact your healthcare provider, call 988 (Suicide & Crisis Lifeline), or go to your nearest emergency room."
}

/**
 * Get emergency contact information based on context
 */
export function getEmergencyGuidance(context: 'baby-emergency' | 'postpartum-crisis' | 'general' = 'general'): string {
  switch (context) {
    case 'baby-emergency':
      return EMERGENCY_CONTACTS.PEDIATRIC_EMERGENCY
    case 'postpartum-crisis':
      return EMERGENCY_CONTACTS.POSTPARTUM_SUPPORT
    case 'general':
    default:
      return EMERGENCY_CONTACTS.PEDIATRICIAN_GUIDANCE
  }
}