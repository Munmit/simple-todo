import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Topic } from '../data/topics'

// The data layer is replaced with an in-memory store, so these tests check what the screen does
// with saves, not Supabase itself. INV-1 (row-level security) is checked on the live site.
const store: { topics: Topic[] } = { topics: [] }
let n = 0
const id = () => `id-${++n}`
const now = () => new Date(Date.now() + n).toISOString()
const stepNames = new Map<string, string>()
const stepName = (stepId: string) => stepNames.get(stepId) ?? ''

vi.mock('../data/topics', () => ({
  loadTopics: vi.fn(async () => structuredClone(store.topics)),
  addTopic: vi.fn(async (name: string) => {
    const t = { id: id(), name: name.trim(), created_at: now(), steps: [] }
    store.topics.push(t)
    return structuredClone(t)
  }),
  renameTopic: vi.fn(async (topicId: string, name: string) => ({ id: topicId, name: name.trim(), created_at: now() })),
  deleteTopic: vi.fn(async (topicId: string) => {
    store.topics = store.topics.filter((t) => t.id !== topicId)
  }),
  addStep: vi.fn(async (topicId: string, name: string) => ({
    id: id(), topic_id: topicId, name: name.trim(), ticked: false, created_at: now(),
  })),
  setStepTicked: vi.fn(async (stepId: string, ticked: boolean) => ({
    id: stepId, topic_id: 't', name: stepName(stepId), ticked, created_at: now(),
  })),
  renameStep: vi.fn(async () => ({})),
  deleteStep: vi.fn(async () => {}),
}))

const data = await import('../data/topics')
const { TopicList } = await import('./TopicList')

beforeEach(() => {
  store.topics = []
  vi.clearAllMocks()
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

async function addTopic(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.type(screen.getByLabelText('New topic'), name)
  await user.click(screen.getByRole('button', { name: 'Add' }))
}

describe('TopicList', () => {
  it('REQ-11: adds a topic at 0% and Not started', async () => {
    const user = userEvent.setup()
    render(<TopicList />)
    await screen.findByLabelText('New topic')
    await addTopic(user, 'TypeScript')
    const topic = await screen.findByRole('listitem', { name: 'Topic TypeScript' })
    expect(within(topic).getByText('0%')).toBeInTheDocument()
    expect(within(topic).getByText('Not started')).toBeInTheDocument()
  })

  it('REQ-12: does not add an empty or spaces-only topic or step', async () => {
    const user = userEvent.setup()
    store.topics = [{ id: 't1', name: 'Git', created_at: now(), steps: [] }]
    render(<TopicList />)
    await screen.findByRole('listitem', { name: 'Topic Git' })
    await user.click(screen.getAllByRole('button', { name: 'Add' })[0])
    await user.type(screen.getByLabelText('New topic'), '   ')
    await user.click(screen.getAllByRole('button', { name: 'Add' })[0])
    await user.type(screen.getByLabelText('New step for Git'), '   ')
    await user.click(screen.getAllByRole('button', { name: 'Add' })[1])
    expect(data.addTopic).not.toHaveBeenCalled()
    expect(data.addStep).not.toHaveBeenCalled()
  })

  it('REQ-16, REQ-17, REQ-20 – REQ-22: adding and ticking steps updates progress and status', async () => {
    const user = userEvent.setup()
    store.topics = [{ id: 't1', name: 'TypeScript', created_at: now(), steps: [] }]
    render(<TopicList />)
    const topic = await screen.findByRole('listitem', { name: 'Topic TypeScript' })
    vi.mocked(data.addStep).mockImplementation(async (topicId: string, name: string) => {
      const s = { id: id(), topic_id: topicId, name: name.trim(), ticked: false, created_at: now() }
      stepNames.set(s.id, s.name)
      return s
    })
    for (const s of ['Basic types', 'Generics', 'Utility types', 'Decorators']) {
      await user.type(within(topic).getByLabelText('New step for TypeScript'), s)
      await user.click(within(topic).getByRole('button', { name: 'Add' }))
    }
    expect(within(topic).getByLabelText('Tick Basic types')).not.toBeChecked()
    await user.click(within(topic).getByLabelText('Tick Basic types'))
    expect(data.setStepTicked).toHaveBeenCalledWith(expect.any(String), true)
    expect(within(topic).getByText('25%')).toBeInTheDocument()
    expect(within(topic).getByText('In progress')).toBeInTheDocument()
  })

  it('REQ-14: cancelling a topic delete keeps the topic', async () => {
    const user = userEvent.setup()
    store.topics = [{ id: 't1', name: 'Git', created_at: now(), steps: [] }]
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<TopicList />)
    await user.click(await screen.findByRole('button', { name: 'Delete topic' }))
    expect(window.confirm).toHaveBeenCalled()
    expect(data.deleteTopic).not.toHaveBeenCalled()
    expect(screen.getByRole('listitem', { name: 'Topic Git' })).toBeInTheDocument()
  })

  it('REQ-15: confirming a topic delete removes the topic and its steps', async () => {
    const user = userEvent.setup()
    store.topics = [
      { id: 't1', name: 'Git', created_at: now(), steps: [{ id: 's1', topic_id: 't1', name: 'Commit', ticked: false, created_at: now() }] },
    ]
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<TopicList />)
    await user.click(await screen.findByRole('button', { name: 'Delete topic' }))
    expect(data.deleteTopic).toHaveBeenCalledWith('t1')
    expect(screen.queryByRole('listitem', { name: 'Topic Git' })).not.toBeInTheDocument()
    expect(screen.queryByText('Commit')).not.toBeInTheDocument()
  })

  it('REQ-19: deleting a step asks for no confirmation', async () => {
    const user = userEvent.setup()
    store.topics = [
      { id: 't1', name: 'Git', created_at: now(), steps: [{ id: 's1', topic_id: 't1', name: 'Commit', ticked: false, created_at: now() }] },
    ]
    const confirm = vi.spyOn(window, 'confirm')
    render(<TopicList />)
    await user.click(await screen.findByRole('button', { name: 'Delete step Commit' }))
    expect(confirm).not.toHaveBeenCalled()
    expect(data.deleteStep).toHaveBeenCalledWith('s1')
    expect(screen.queryByText('Commit')).not.toBeInTheDocument()
  })

  it('REQ-13: a confirmed rename saves the new name', async () => {
    const user = userEvent.setup()
    store.topics = [{ id: 't1', name: 'Git', created_at: now(), steps: [] }]
    render(<TopicList />)
    await user.click(await screen.findByRole('button', { name: 'Rename topic Git' }))
    const input = screen.getByLabelText('New name for topic Git')
    await user.clear(input)
    await user.type(input, 'Git basics{Enter}')
    expect(data.renameTopic).toHaveBeenCalledWith('t1', 'Git basics')
    expect(await screen.findByRole('listitem', { name: 'Topic Git basics' })).toBeInTheDocument()
  })

  it('a rejected save leaves the screen unchanged', async () => {
    const user = userEvent.setup()
    store.topics = [
      { id: 't1', name: 'Git', created_at: now(), steps: [{ id: 's1', topic_id: 't1', name: 'Commit', ticked: false, created_at: now() }] },
    ]
    vi.mocked(data.setStepTicked).mockRejectedValueOnce(new Error('rejected'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<TopicList />)
    await user.click(await screen.findByLabelText('Tick Commit'))
    expect(screen.getByLabelText('Tick Commit')).not.toBeChecked()
    expect(screen.getByText('0%')).toBeInTheDocument()
  })

  it('a rejected add keeps what the owner typed', async () => {
    const user = userEvent.setup()
    vi.mocked(data.addTopic).mockRejectedValueOnce(new Error('rejected'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<TopicList />)
    await screen.findByLabelText('New topic')
    await addTopic(user, 'TypeScript')
    expect(screen.getByLabelText('New topic')).toHaveValue('TypeScript')
    expect(screen.queryByRole('listitem', { name: 'Topic TypeScript' })).not.toBeInTheDocument()
  })

  it('a rejected rename stays in edit mode with the new name', async () => {
    const user = userEvent.setup()
    store.topics = [{ id: 't1', name: 'Git', created_at: now(), steps: [] }]
    vi.mocked(data.renameTopic).mockRejectedValueOnce(new Error('rejected'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<TopicList />)
    await user.click(await screen.findByRole('button', { name: 'Rename topic Git' }))
    const input = screen.getByLabelText('New name for topic Git')
    await user.clear(input)
    await user.type(input, 'Git basics{Enter}')
    expect(screen.getByLabelText('New name for topic Git')).toHaveValue('Git basics')
  })

  it('a second submit while adding saves only once', async () => {
    const user = userEvent.setup()
    let finish: () => void = () => {}
    vi.mocked(data.addTopic).mockImplementationOnce(
      (name: string) =>
        new Promise((resolve) => {
          finish = () => resolve({ id: id(), name, created_at: now(), steps: [] })
        }),
    )
    render(<TopicList />)
    await user.type(await screen.findByLabelText('New topic'), 'TypeScript{Enter}{Enter}')
    expect(data.addTopic).toHaveBeenCalledTimes(1)
    finish()
    expect(await screen.findByRole('listitem', { name: 'Topic TypeScript' })).toBeInTheDocument()
  })

  it('a failed load shows a message instead of loading forever', async () => {
    vi.mocked(data.loadTopics).mockRejectedValueOnce(new Error('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<TopicList />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load your topics')
  })
})
