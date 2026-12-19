import { useRef, useState, type FormEvent } from 'react'
import { isValidName } from '../lib/progress'

interface Props {
  label: string
  placeholder: string
  onAdd: (name: string) => Promise<void>
}

/** A one-field form; empty or spaces-only names are not added (REQ-12). */
export function AddForm({ label, placeholder, onAdd }: Props) {
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (savingRef.current || !isValidName(name)) return
    savingRef.current = true
    setSaving(true)
    try {
      await onAdd(name)
      setName('')
    } catch {
      // Save failed: keep what the owner typed.
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  return (
    <form className="add-form" onSubmit={submit}>
      <input aria-label={label} placeholder={placeholder} value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit" disabled={saving}>
        Add
      </button>
    </form>
  )
}
