import { useEffect, useState } from 'react'
import * as data from '../data/topics'
import type { Topic } from '../data/topics'
import { AddForm } from './AddForm'
import { TopicCard } from './TopicCard'

/**
 * Save first, then update the screen: each handler awaits the data call and changes local state only on success,
 * so a rejected save leaves the screen as it was. The failure still reaches the caller, so forms keep what was typed.
 * Story 2 (Same data everywhere) adds the error message here.
 */
function saveThen<A extends unknown[]>(save: (...args: A) => Promise<void>) {
  return async (...args: A) => {
    try {
      await save(...args)
    } catch (err) {
      console.error('Save failed', err)
      throw err
    }
  }
}

export function TopicList() {
  const [topics, setTopics] = useState<Topic[] | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    let live = true
    data
      .loadTopics()
      .then((loaded) => live && setTopics(loaded))
      .catch((err) => {
        console.error('Load failed', err)
        if (live) setLoadFailed(true)
      })
    return () => {
      live = false
    }
  }, [])

  const updateTopic = (id: string, change: (t: Topic) => Topic) =>
    setTopics((list) => list && list.map((t) => (t.id === id ? change(t) : t)))

  const addTopic = saveThen(async (name: string) => {
    const topic = await data.addTopic(name)
    setTopics((list) => [...(list ?? []), topic])
  })

  if (loadFailed) return <p role="alert">Could not load your topics. Reload the page to try again.</p>
  if (topics === null) return <p className="muted">Loading…</p>

  return (
    <section>
      <AddForm label="New topic" placeholder="What are you learning?" onAdd={addTopic} />
      {topics.length === 0 ? (
        <p className="muted">No topics yet. Add the first thing you are learning.</p>
      ) : (
        <ul className="topics">
          {topics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              onRenameTopic={saveThen(async (name) => {
                const saved = await data.renameTopic(topic.id, name)
                updateTopic(topic.id, (t) => ({ ...t, name: saved.name }))
              })}
              onDeleteTopic={saveThen(async () => {
                await data.deleteTopic(topic.id)
                setTopics((list) => list && list.filter((t) => t.id !== topic.id))
              })}
              onAddStep={saveThen(async (name) => {
                const step = await data.addStep(topic.id, name)
                updateTopic(topic.id, (t) => ({ ...t, steps: [...t.steps, step] }))
              })}
              onTickStep={saveThen(async (stepId, ticked) => {
                const saved = await data.setStepTicked(stepId, ticked)
                updateTopic(topic.id, (t) => ({ ...t, steps: t.steps.map((s) => (s.id === stepId ? saved : s)) }))
              })}
              onRenameStep={saveThen(async (stepId, name) => {
                const saved = await data.renameStep(stepId, name)
                updateTopic(topic.id, (t) => ({ ...t, steps: t.steps.map((s) => (s.id === stepId ? saved : s)) }))
              })}
              onDeleteStep={saveThen(async (stepId) => {
                await data.deleteStep(stepId)
                updateTopic(topic.id, (t) => ({ ...t, steps: t.steps.filter((s) => s.id !== stepId) }))
              })}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
