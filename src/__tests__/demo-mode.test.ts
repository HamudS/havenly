import { handleDemoRequest, resetDemo } from '@/lib/demo/api'
import { sentencesFor } from '@/lib/demo/content'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const call = (method: string, path: string, body?: Record<string, unknown>): any => {
  const { status, body: data } = handleDemoRequest(method, new URL(path, 'http://localhost'), body)
  expect(status).toBe(200)
  return data
}

describe('demo mode', () => {
  beforeEach(() => {
    localStorage.clear()
    resetDemo()
  })

  it('starts with a sample baby and moments', () => {
    expect(call('GET', '/api/baby/profile')).toMatchObject({ hasProfile: true, baby: { name: 'Noor' } })
    expect(call('GET', '/api/moments/history?limit=2').moments).toHaveLength(2)
    expect(call('GET', '/api/age-context').ageContext.body).toMatch(/engage more/)
  })

  it('saves a moment, answers it and keeps both in history', () => {
    const [sentence] = sentencesFor('sleep')
    const input = { category: 'sleep', textSnapshot: sentence.text }
    call('POST', '/api/moments/create', { ...input, presetId: sentence.id })
    const answer = call('POST', '/api/reassurance/generate?generate=true', input)

    expect(answer.reassurance).toMatch(/^Naps rarely arrive on time/)
    expect(call('GET', '/api/moments/history').moments[0].text_snapshot).toBe(sentence.text)
    expect(call('GET', '/api/reassurance/history').reassurances[0].reassurance).toBe(answer.reassurance)
    expect(JSON.parse(localStorage.getItem('havenly-demo')!).moments).toHaveLength(4)
  })

  it('never reassures about words it cannot read', () => {
    const answer = call('POST', '/api/reassurance/generate', {
      category: 'uncertain',
      textSnapshot: 'My baby has a fever',
    })
    expect(answer.reassurance).toMatch(/can't read what you wrote/)
    expect(answer.explanation).toMatch(/get medical help right away/)
    expect(answer.label).not.toMatch(/well/)
  })

  it('has an answer for every sentence', () => {
    for (const category of ['feed', 'sleep', 'cry', 'uncertain'] as const) {
      const { sentences } = call('GET', `/api/sentences/${category}`)
      expect(sentences).toHaveLength(7)
      for (const { text } of sentences) {
        const answer = call('POST', '/api/reassurance/generate', { category, textSnapshot: text })
        expect(answer.reassurance).not.toMatch(/can't read/)
      }
    }
  })

  it('rejects bad input and unknown routes', () => {
    const url = (path: string) => new URL(path, 'http://localhost')
    expect(handleDemoRequest('POST', url('/api/moments/create'), { category: 'x' }).status).toBe(400)
    expect(handleDemoRequest('POST', url('/api/baby/share')).status).toBe(404)
  })
})
