export type Status = 'Not started' | 'In progress' | 'Done'

export interface StepLike {
  ticked: boolean
}

/** Ticked steps over all steps, rounded down to a whole percent; 0 for a topic with no steps (REQ-20). */
export function progressPercent(steps: readonly StepLike[]): number {
  if (steps.length === 0) return 0
  const ticked = steps.filter((s) => s.ticked).length
  return Math.floor((ticked * 100) / steps.length)
}

/** Status computed from the steps only (INV-2, REQ-21 – REQ-23). */
export function topicStatus(steps: readonly StepLike[]): Status {
  const ticked = steps.filter((s) => s.ticked).length
  if (ticked === 0) return 'Not started'
  if (ticked === steps.length) return 'Done'
  return 'In progress'
}

/** A name is valid when it holds at least one non-space character (REQ-12). */
export function isValidName(name: string): boolean {
  return name.trim().length > 0
}
