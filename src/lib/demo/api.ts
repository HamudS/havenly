import { MomentCategorySchema, type MomentCategory } from '@/types'
import { DEMO_MODE } from './config'
import { ageContextFor, answerFor, sentencesFor, TODAY_ANSWER, type DemoAnswer } from './content'

/**
 * Answers the app's own /api calls in the browser, with the same response
 * shapes as the routes in src/app/api, so the screens work unchanged.
 */

const STORAGE_KEY = 'havenly-demo'
const DAY = 24 * 60 * 60 * 1000
const HOUR = 60 * 60 * 1000

export const DEMO_USER = { id: 'demo-user', email: 'Demo visitor' }

interface DemoMoment {
  id: string
  baby_id: string
  user_id: string
  category: MomentCategory
  preset_id: string | null
  text_snapshot: string
  timestamp: string
  created_at: string
}

interface DemoEvent {
  id: string
  babyId: string
  userId: string
  type: 'feed' | 'nap_start' | 'nap_end' | 'cry'
  timestamp: string
  duration?: number
}

interface DemoData {
  baby: { id: string; name: string | null; birth_date: string; feeding_type: string; created_at: string }
  moments: DemoMoment[]
  events: DemoEvent[]
  reassurances: Record<string, unknown>[]
}

const newId = () => `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

function createMoment(category: MomentCategory, text: string, at: number, presetId: string | null): DemoMoment {
  const timestamp = new Date(at).toISOString()
  return {
    id: newId(),
    baby_id: 'demo-baby',
    user_id: DEMO_USER.id,
    category,
    preset_id: presetId,
    text_snapshot: text,
    timestamp,
    created_at: timestamp,
  }
}

function createEvent(type: DemoEvent['type'], at: number, duration?: number): DemoEvent {
  return {
    id: newId(),
    babyId: 'demo-baby',
    userId: DEMO_USER.id,
    type,
    timestamp: new Date(at).toISOString(),
    duration,
  }
}

function sampleData(now: number): DemoData {
  return {
    baby: {
      id: 'demo-baby',
      name: 'Noor',
      birth_date: new Date(now - 50 * DAY).toISOString().split('T')[0],
      feeding_type: 'mixed',
      created_at: new Date(now - 30 * DAY).toISOString(),
    },
    moments: [
      createMoment('feed', 'Feeding is taking longer than expected', now - 2 * HOUR, 'feed_6'),
      createMoment('sleep', 'The nap was much shorter than usual', now - 5 * HOUR, 'sleep_2'),
      createMoment('uncertain', 'Today just feels hard', now - 26 * HOUR, 'uncertain_3'),
    ],
    events: [
      createEvent('feed', now - 2 * HOUR),
      createEvent('nap_end', now - 5 * HOUR, 25),
      createEvent('nap_start', now - 5 * HOUR - 25 * 60 * 1000),
      createEvent('feed', now - 6 * HOUR),
      createEvent('cry', now - 27 * HOUR),
    ],
    reassurances: [],
  }
}

let memory: DemoData | null = null

function load(): DemoData {
  if (memory) return memory
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) memory = JSON.parse(saved) as DemoData
  } catch {
    // Storage is blocked or damaged: start from the sample.
  }
  if (!memory?.baby) {
    memory = sampleData(Date.now())
    save(memory)
  }
  return memory
}

function save(data: DemoData) {
  memory = data
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Without storage the demo still works until the page is closed.
  }
}

/** Remove everything the visitor added and go back to the sample. */
export function resetDemo() {
  memory = null
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing was stored.
  }
}

const ageInDays = (data: DemoData) =>
  Math.max(0, Math.floor((Date.now() - new Date(data.baby.birth_date).getTime()) / DAY))

function countLastDay(data: DemoData, type: DemoEvent['type']) {
  return data.events.filter((e) => e.type === type && Date.now() - new Date(e.timestamp).getTime() < DAY).length
}

function respond(data: DemoData, answer: DemoAnswer) {
  return {
    success: true,
    // The app's usual "All is well" would be a claim that a prewritten answer can't make
    label: 'A gentle word',
    closing: "You don't have to do this alone.",
    ...answer,
    disclaimer: {
      title: 'Demo answer',
      message:
        'This is a prewritten example, not live AI and not medical advice. Always ask your pediatrician about health concerns.',
    },
    context: {
      babyAgeWeeks: Math.floor(ageInDays(data) / 7),
      feedingType: data.baby.feeding_type,
      recentPatterns: {
        feedsLast24h: countLastDay(data, 'feed'),
        napsLast24h: countLastDay(data, 'nap_start'),
        criesLast24h: countLastDay(data, 'cry'),
      },
    },
  }
}

function giveAnswer(data: DemoData, answer: DemoAnswer) {
  const response = respond(data, answer)
  const saved = {
    id: newId(),
    reassurance: answer.reassurance,
    explanation: answer.explanation,
    suggestionTitle: answer.suggestion.title,
    suggestionDescription: answer.suggestion.description,
    babyAgeWeeks: response.context.babyAgeWeeks,
    ...response.context.recentPatterns,
    createdAt: new Date().toISOString(),
  }
  save({ ...data, reassurances: [saved, ...data.reassurances].slice(0, 50) })
  return response
}

function lastAnswer(data: DemoData): DemoAnswer {
  const last = data.reassurances[0] as Record<string, string> | undefined
  if (!last) return TODAY_ANSWER
  return {
    reassurance: last.reassurance,
    explanation: last.explanation,
    suggestion: { title: last.suggestionTitle, description: last.suggestionDescription },
  }
}

interface DemoResult {
  status: number
  body: unknown
}

const ok = (body: unknown): DemoResult => ({ status: 200, body })
const fail = (status: number, error: string): DemoResult => ({ status, body: { error } })

export function handleDemoRequest(method: string, url: URL, body: Record<string, unknown> = {}): DemoResult {
  const data = load()
  const path = url.pathname.replace(/^\/api/, '')
  const limit = Number(url.searchParams.get('limit')) || 20

  switch (`${method} ${path}`) {
    case 'GET /baby/profile':
      return ok({ baby: data.baby, hasProfile: true })

    case 'PUT /baby/update': {
      const baby = {
        ...data.baby,
        ...(body.name !== undefined && { name: body.name as string | null }),
        ...(body.feedingType !== undefined && { feeding_type: body.feedingType as string }),
      }
      save({ ...data, baby })
      return ok({ success: true, baby })
    }

    case 'GET /age-context':
      return ok({ success: true, ageContext: ageContextFor(ageInDays(data)), ageInDays: ageInDays(data) })

    case 'GET /moments/history':
      return ok({ success: true, moments: data.moments.slice(0, limit) })

    case 'POST /moments/create': {
      const category = MomentCategorySchema.safeParse(body.category)
      const text = String(body.textSnapshot ?? '').trim()
      if (!category.success || !text || text.length > 500) return fail(400, 'Invalid input')
      const moment = createMoment(category.data, text, Date.now(), (body.presetId as string) ?? null)
      save({ ...data, moments: [moment, ...data.moments] })
      return ok({ success: true, moment, message: 'Moment captured successfully' })
    }

    case 'GET /events/history':
      return ok({ events: data.events.slice(0, limit) })

    case 'GET /reassurance/history':
      return ok({ reassurances: data.reassurances })

    case 'GET /reassurance/generate':
      return ok(respond(data, lastAnswer(data)))

    case 'POST /reassurance/generate': {
      const category = MomentCategorySchema.safeParse(body.category)
      if (!category.success) return ok(giveAnswer(data, TODAY_ANSWER))
      return ok(giveAnswer(data, answerFor(category.data, String(body.textSnapshot ?? ''))))
    }

    case 'POST /reassurance/secondary':
      return ok(giveAnswer(data, TODAY_ANSWER))

    case 'GET /user/export':
      return ok({ note: 'Everything the Havenly demo keeps in this browser.', ...data })

    case 'POST /analytics/track':
      return ok({ success: true })
  }

  if (method === 'GET' && path.startsWith('/sentences/')) {
    const category = MomentCategorySchema.safeParse(path.split('/')[2])
    if (!category.success) return fail(400, 'Invalid category')
    return ok({ success: true, sentences: sentencesFor(category.data), category: category.data })
  }

  return fail(404, 'This part of Havenly is not in the demo')
}

function installDemoApi() {
  const realFetch = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const request = input instanceof Request ? input : null
    const url = new URL(request ? request.url : String(input), window.location.origin)
    if (url.origin !== window.location.origin || !url.pathname.startsWith('/api/')) {
      return realFetch(input, init)
    }
    const method = (init?.method ?? request?.method ?? 'GET').toUpperCase()
    const text = typeof init?.body === 'string' ? init.body : ''
    const result = handleDemoRequest(method, url, text ? JSON.parse(text) : {})
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

if (DEMO_MODE && typeof window !== 'undefined') {
  installDemoApi()
}
