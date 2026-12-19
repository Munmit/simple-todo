import { supabase } from '../lib/supabase'

// Every call writes first and returns the saved rows, so the screen only changes after a save succeeds.
// Row-level security in Supabase limits every query to the signed-in account (INV-1); the app never filters by user.

export interface Step {
  id: string
  topic_id: string
  name: string
  ticked: boolean
  created_at: string
}

export interface Topic {
  id: string
  name: string
  created_at: string
  steps: Step[]
}

function sortSteps(topic: Topic): Topic {
  return { ...topic, steps: [...topic.steps].sort((a, b) => a.created_at.localeCompare(b.created_at)) }
}

export async function loadTopics(): Promise<Topic[]> {
  const { data, error } = await supabase
    .from('topics')
    .select('id, name, created_at, steps(id, topic_id, name, ticked, created_at)')
    .order('created_at')
  if (error) throw error
  return (data as Topic[]).map(sortSteps)
}

export async function addTopic(name: string): Promise<Topic> {
  const { data, error } = await supabase
    .from('topics')
    .insert({ name: name.trim() })
    .select('id, name, created_at')
    .single()
  if (error) throw error
  return { ...data, steps: [] }
}

const TOPIC = 'id, name, created_at'
const STEP = 'id, topic_id, name, ticked, created_at'

// .single() fails when no row matched (deleted elsewhere, or hidden by row-level security),
// so the screen never shows a change the data service did not save.

export async function renameTopic(id: string, name: string): Promise<Omit<Topic, 'steps'>> {
  const { data, error } = await supabase.from('topics').update({ name: name.trim() }).eq('id', id).select(TOPIC).single()
  if (error) throw error
  return data
}

export async function deleteTopic(id: string): Promise<void> {
  // Steps go with their topic through the foreign key's on delete cascade (REQ-15).
  const { error } = await supabase.from('topics').delete().eq('id', id).select('id').single()
  if (error) throw error
}

export async function addStep(topicId: string, name: string): Promise<Step> {
  const { data, error } = await supabase
    .from('steps')
    .insert({ topic_id: topicId, name: name.trim() })
    .select('id, topic_id, name, ticked, created_at')
    .single()
  if (error) throw error
  return data
}

export async function setStepTicked(id: string, ticked: boolean): Promise<Step> {
  const { data, error } = await supabase.from('steps').update({ ticked }).eq('id', id).select(STEP).single()
  if (error) throw error
  return data
}

export async function renameStep(id: string, name: string): Promise<Step> {
  const { data, error } = await supabase.from('steps').update({ name: name.trim() }).eq('id', id).select(STEP).single()
  if (error) throw error
  return data
}

export async function deleteStep(id: string): Promise<void> {
  const { error } = await supabase.from('steps').delete().eq('id', id).select('id').single()
  if (error) throw error
}
