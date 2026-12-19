import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import { SignIn } from './components/SignIn'
import { TopicList } from './components/TopicList'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!ready) return null
  // REQ-01: while signed out, only the sign-in screen shows.
  if (!session) return <SignIn />

  return (
    <main className="app">
      <header className="app-header">
        <h1>Learning Tracker</h1>
        <button type="button" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </header>
      {/* Keyed by account: a new sign-in never shows the previous account's topics (REQ-03, REQ-04). */}
      <TopicList key={session.user.id} />
    </main>
  )
}
