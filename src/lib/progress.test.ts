import { describe, expect, it } from 'vitest'
import { isValidName, progressPercent, topicStatus } from './progress'

const steps = (ticked: number, total: number) =>
  Array.from({ length: total }, (_, i) => ({ ticked: i < ticked }))

describe('progressPercent (REQ-20)', () => {
  it.each([
    [1, 4, 25],
    [2, 3, 66],
    [299, 300, 99],
    [0, 0, 0],
    [3, 3, 100],
  ])('%i of %i ticked shows %i%%', (ticked, total, expected) => {
    expect(progressPercent(steps(ticked, total))).toBe(expected)
  })
})

describe('topicStatus (REQ-21 – REQ-23, INV-2)', () => {
  it('0 of 3 ticked is Not started', () => expect(topicStatus(steps(0, 3))).toBe('Not started'))
  it('1 of 3 ticked is In progress', () => expect(topicStatus(steps(1, 3))).toBe('In progress'))
  it('3 of 3 ticked is Done', () => expect(topicStatus(steps(3, 3))).toBe('Done'))
  it('a topic with no steps is Not started, never Done', () =>
    expect(topicStatus([])).toBe('Not started'))
  it('unticking a step of a Done topic gives In progress', () =>
    expect(topicStatus(steps(2, 3))).toBe('In progress'))
  it('adding an unticked step to a Done topic gives In progress', () =>
    expect(topicStatus([...steps(3, 3), { ticked: false }])).toBe('In progress'))
})

describe('isValidName (REQ-12)', () => {
  it.each(['', '   ', '\t \n'])('rejects %j', (name) => expect(isValidName(name)).toBe(false))
  it('accepts a real name', () => expect(isValidName(' TypeScript ')).toBe(true))
})
