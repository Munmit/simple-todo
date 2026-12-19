import type { Topic } from '../data/topics'
import { progressPercent, topicStatus } from '../lib/progress'
import { AddForm } from './AddForm'
import { EditableName } from './EditableName'

interface Props {
  topic: Topic
  onRenameTopic: (name: string) => Promise<void>
  onDeleteTopic: () => Promise<void>
  onAddStep: (name: string) => Promise<void>
  onTickStep: (stepId: string, ticked: boolean) => Promise<void>
  onRenameStep: (stepId: string, name: string) => Promise<void>
  onDeleteStep: (stepId: string) => Promise<void>
}

export function TopicCard({ topic, onRenameTopic, onDeleteTopic, onAddStep, onTickStep, onRenameStep, onDeleteStep }: Props) {
  // INV-2: progress and status come from the steps on every render, never from stored values.
  const progress = progressPercent(topic.steps)
  const status = topicStatus(topic.steps)

  const confirmDelete = async () => {
    // REQ-14: ask first; REQ-15: on confirm, remove the topic and its steps.
    if (window.confirm(`Delete "${topic.name}" and all its steps?`)) await onDeleteTopic().catch(() => {})
  }

  return (
    <li className="topic" aria-label={`Topic ${topic.name}`}>
      <div className="topic-head">
        <EditableName className="topic-name" name={topic.name} label="topic" onRename={onRenameTopic} />
        <span className="topic-meta">
          <span className="progress">{progress}%</span>
          <span className={`status status-${status.replace(' ', '-').toLowerCase()}`}>{status}</span>
        </span>
      </div>
      <div className="bar" aria-hidden="true">
        <div className="bar-fill" style={{ width: `${progress}%` }} />
      </div>
      <ul className="steps">
        {topic.steps.map((step) => (
          <li key={step.id} className="step">
            <input
              type="checkbox"
              aria-label={`Tick ${step.name}`}
              checked={step.ticked}
              onChange={(e) => onTickStep(step.id, e.target.checked).catch(() => {})}
            />
            <EditableName name={step.name} label="step" onRename={(name) => onRenameStep(step.id, name)} />
            {/* REQ-19: a step is deleted without confirmation. */}
            <button type="button" className="link danger" aria-label={`Delete step ${step.name}`} onClick={() => onDeleteStep(step.id).catch(() => {})}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      <AddForm label={`New step for ${topic.name}`} placeholder="Add a step" onAdd={onAddStep} />
      <button type="button" className="link danger" onClick={confirmDelete}>
        Delete topic
      </button>
    </li>
  )
}
