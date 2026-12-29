import type { MomentCategory } from '@/types'

export interface DemoAnswer {
  reassurance: string
  explanation: string
  suggestion: { title: string; description: string }
}

type Preset = [text: string, opening: string]

/** Same sentences as migration 004, each with the opening line of its answer. */
const PRESETS: Record<MomentCategory, Preset[]> = {
  feed: [
    ['Feeding felt harder than usual today', 'Some feeding days are simply harder than others.'],
    ["I'm not sure if my baby is eating enough", 'Wondering about this is one of the most common feelings in the early months.'],
    ['Breastfeeding is painful', "You don't have to push through pain on your own."],
    ['My baby seems fussy after feeding', 'Many babies fuss for a while after a feed.'],
    ["I'm worried about feeding schedules", 'Most young babies have not read the schedule.'],
    ['Feeding is taking longer than expected', 'Long feeds are common while you are both learning.'],
    ['I feel overwhelmed by feeding demands', 'Feeding a baby around the clock is a lot of work.'],
  ],
  sleep: [
    ["My baby didn't nap when I expected", 'Naps rarely arrive on time in the early months.'],
    ['The nap was much shorter than usual', 'Short naps are very common in young babies.'],
    ['Getting to sleep felt hard today', 'Settling can be hard work, for babies and for parents.'],
    ['Sleep feels inconsistent lately', 'Uneven sleep is a common part of the first year.'],
    ["I'm not sure if this is okay", "It's good that you're asking."],
    ['My baby woke up more than usual', 'Some nights come with extra wake-ups.'],
    ["I'm exhausted from the sleep patterns", 'Being this tired is hard, and you are still showing up.'],
  ],
  cry: [
    ['The crying feels overwhelming', 'Crying is hard to listen to, and it makes sense that it gets to you.'],
    ["I don't know why my baby is crying", 'Often there is no clear reason, even for experienced parents.'],
    ['Nothing seems to help', 'Sometimes nothing works, and that is not a failure on your part.'],
    ['I feel helpless when my baby cries', 'Feeling helpless is a sign of how much you care.'],
    ['The crying lasted longer than usual', 'Some days simply hold more crying than others.'],
    ["I'm worried something is wrong", 'You know your baby best, so trust that feeling.'],
    ['The crying is making me anxious', 'A crying baby would put anyone on edge.'],
  ],
  uncertain: [
    ["Something feels off but I can't explain it", "You don't need the right words for your feeling to matter."],
    ["I'm worried but don't know why", 'A worry without a name is still worth listening to.'],
    ['Today just feels hard', 'Hard days are part of this, and they do end.'],
    ["I don't know if I'm doing this right", 'Almost every new parent asks themselves this.'],
    ['I need reassurance', "We're glad you're here."],
    ['Everything feels overwhelming right now', "You don't have to handle everything at once."],
    ["I'm not sure what my baby needs", 'Learning what your baby needs takes time.'],
  ],
}

const ANSWERS: Record<MomentCategory, DemoAnswer> = {
  feed: {
    reassurance: 'Appetite and pace change from day to day. You are paying close attention, and that helps your baby.',
    explanation:
      'Babies often feed in clusters, slow down when they are sleepy, and want more during growth spurts. If your baby has fewer wet diapers than usual, keeps refusing feeds, or feeding hurts you, talk to your doctor, midwife or a lactation consultant.',
    suggestion: {
      title: 'Follow early hunger cues',
      description: 'Rooting, lip smacking and hands to the mouth usually come before crying. Starting then can make a feed calmer.',
    },
  },
  sleep: {
    reassurance: 'Sleep takes months to settle into a pattern. One rough stretch does not undo anything you have done.',
    explanation:
      'Young babies move through short sleep cycles and wake easily between them, so sleep can look different every day. If your baby is very hard to wake or much sleepier than usual, get medical help right away.',
    suggestion: {
      title: 'Watch for sleepy cues',
      description: 'Yawning, looking away or rubbing the eyes can mean it is time to wind down. Always lay your baby on their back in a clear crib.',
    },
  },
  cry: {
    reassurance: 'Crying is how your baby talks to the world. Being there counts, even when it does not stop the tears.',
    explanation:
      'Crying often builds over the first weeks, peaks at around six to eight weeks and then eases. Call a doctor if the cry sounds unusual to you, if your baby cannot be comforted, or if there is a fever, vomiting or trouble breathing.',
    suggestion: {
      title: 'It is okay to pause',
      description: 'If it gets too much, lay your baby safely on their back in the crib and step away for a few minutes to breathe.',
    },
  },
  uncertain: {
    reassurance: 'Not being sure is part of caring for someone new. You can take this one small step at a time.',
    explanation:
      'You and your baby are still getting to know each other, and tiredness makes everything feel heavier. If something about your baby does not seem right, or low feelings stay with you, reach out to your doctor. You never need a perfect reason to call.',
    suggestion: {
      title: 'Share it with someone',
      description: 'Tell a partner, friend or relative how today went. Saying it out loud often makes it lighter.',
    },
  },
}

/** The demo cannot read a visitor's own words, so it must not sound as if it did. */
const OWN_WORDS: DemoAnswer = {
  reassurance: "This demo can't read what you wrote. Its answers are prewritten, so it only responds to the ready-made sentences.",
  explanation:
    'If you are concerned about a real baby, please contact your doctor or local health line. For trouble breathing, a baby who is very hard to wake, or a fever in a baby under three months, get medical help right away.',
  suggestion: {
    title: 'Try a ready-made sentence',
    description: 'Go back, tap "What just happened?" and choose one of the sentences to see how Havenly answers.',
  },
}

export const TODAY_ANSWER: DemoAnswer = {
  reassurance: 'You made it through today, and that counts. Days with a new baby rarely go to plan, and yours does not need to.',
  explanation:
    'Feeds, naps and moods shift from one day to the next in the early months. This demo gives everyone the same answer, so it is not a check on your baby. If something does not seem right, your doctor is the person to ask.',
  suggestion: {
    title: 'Notice one good moment',
    description: 'Think of one small thing that went well today, however small it was.',
  },
}

export function sentencesFor(category: MomentCategory) {
  return PRESETS[category].map(([text], index) => ({
    id: `${category}_${index + 1}`,
    category,
    text,
    displayOrder: index + 1,
  }))
}

export function answerFor(category: MomentCategory, text: string): DemoAnswer {
  const preset = PRESETS[category].find(([sentence]) => sentence === text.trim())
  if (!preset) return OWN_WORDS
  const answer = ANSWERS[category]
  return { ...answer, reassurance: `${preset[1]} ${answer.reassurance}` }
}

/** Same text as create-age-contexts-table.sql: [last day of the range, body]. */
const AGE_CONTEXTS: [number, string][] = [
  [6, "Many newborns are still adjusting to life outside the womb. It's common to notice lots of sleeping, feeding, and quiet alertness mixed together. Every baby finds their own rhythm in these early days. There's no schedule to follow — just being present with your baby is exactly what they need."],
  [20, "Babies at this stage often have unpredictable patterns. You might notice periods of cluster feeding or fussiness that come and go. This doesn't mean anything is wrong — it's simply your baby communicating their needs in the only way they know how."],
  [41, "Many parents notice their baby becoming more alert during this time. Fussy periods, especially in the evening, are incredibly common. This phase passes. Your patience and presence are more valuable than any technique or schedule."],
  [62, "It's common to see your baby starting to engage more with the world around them. Some babies may seem more unsettled as they process new sensations. Others may appear calmer. Every baby's journey looks different, and yours is finding their way beautifully."],
  [90, "Many babies around this time start showing more social smiles and sounds. Some days will feel easier than others — this ebb and flow is completely expected. Your baby is learning about the world through you, and simply being there is enough."],
  [118, "This period often brings changes in sleep and feeding patterns. It's common for things that worked before to feel different now. Your baby is growing and changing, which sometimes means temporary disruptions. This doesn't reflect anything you're doing wrong."],
  [174, "Many babies become more curious and engaged at this stage. You might notice your baby wanting more interaction or stimulation. Some babies become more easily distracted during feeds. These shifts are signs of healthy development unfolding naturally."],
  [244, "It's common for babies to show preferences and express themselves more clearly now. You may see separation awareness emerging, which can feel intense but is a sign of healthy attachment. Your calm presence helps your baby feel secure as they explore their growing world."],
  [365, "Many babies at this stage are busy exploring, testing boundaries, and communicating in new ways. Some days will feel challenging, others will surprise you with joy. Every parent-child relationship develops at its own pace. Trust the connection you've been building."],
  [730, "Your little one is becoming more independent while still needing you deeply. It's common for this age to bring big emotions and new challenges. The foundation you've built together continues to support them through every new phase."],
]

export function ageContextFor(ageInDays: number) {
  const index = AGE_CONTEXTS.findIndex(([lastDay]) => ageInDays <= lastDay)
  const position = index === -1 ? AGE_CONTEXTS.length - 1 : index
  return { id: `demo_${position}`, title: 'Right now', body: AGE_CONTEXTS[position][1] }
}
