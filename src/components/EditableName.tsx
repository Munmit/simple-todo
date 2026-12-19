import { useRef, useState, type FormEvent } from 'react'
import { isValidName } from '../lib/progress'

interface Props {
  name: string
  label: string
  onRename: (name: string) => Promise<void>
  className?: string
}

/** Shows a name with a Rename button; the new name is saved only when the owner confirms it (REQ-13, REQ-18). */
export function EditableName({ name, label, onRename, className }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(name)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)

  const confirm = async (e: FormEvent) => {
    e.preventDefault()
    if (savingRef.current || !isValidName(draft)) return
    savingRef.current = true
    setSaving(true)
    try {
      await onRename(draft)
      setEditing(false)
    } catch {
      // Save failed: stay in edit mode with the draft.
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  if (!editing) {
    return (
      <span className={`editable ${className ?? ''}`}>
        <span className="name">{name}</span>
        <button
          type="button"
          className="link"
          aria-label={`Rename ${label} ${name}`}
          onClick={() => {
            setDraft(name)
            setEditing(true)
          }}
        >
          Rename
        </button>
      </span>
    )
  }

  return (
    <form className="inline-form" onSubmit={confirm}>
      <input
        aria-label={`New name for ${label} ${name}`}
        value={draft}
        autoFocus
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
      />
      <button type="submit" disabled={saving}>
        Save
      </button>
      <button type="button" onClick={() => setEditing(false)}>
        Cancel
      </button>
    </form>
  )
}
