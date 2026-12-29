/**
 * The medical disclaimer must be visible with every reassurance,
 * without hover (spec task 11.2).
 */
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ReassuranceDisclaimer } from '@/components/MedicalDisclaimer'
import { MEDICAL_DISCLAIMERS } from '@/lib/medical-disclaimers'

describe('ReassuranceDisclaimer', () => {
  it('shows the gentle disclaimer and the emergency note by default', () => {
    render(<ReassuranceDisclaimer />)
    const box = screen.getByTestId('reassurance-disclaimer')
    expect(box).toBeVisible()
    expect(box).toHaveTextContent(MEDICAL_DISCLAIMERS.AI_REASSURANCE_GENTLE)
    expect(box).toHaveTextContent(MEDICAL_DISCLAIMERS.EMERGENCY)
  })

  it('uses the message from the reassurance response when one is given', () => {
    render(<ReassuranceDisclaimer message="Custom disclaimer from the API." />)
    const box = screen.getByTestId('reassurance-disclaimer')
    expect(box).toHaveTextContent('Custom disclaimer from the API.')
    expect(box).not.toHaveTextContent(MEDICAL_DISCLAIMERS.AI_REASSURANCE_GENTLE)
    expect(box).toHaveTextContent(MEDICAL_DISCLAIMERS.EMERGENCY)
  })

  it('is labelled for screen readers', () => {
    render(<ReassuranceDisclaimer />)
    expect(screen.getByRole('complementary', { name: 'Not medical advice' })).toBeInTheDocument()
  })
})
