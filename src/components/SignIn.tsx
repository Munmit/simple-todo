import { supabase } from '../lib/supabase'

export function SignIn() {
  const signIn = () =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      // Come back to the page the owner started from (the GitHub Pages address, or localhost in development).
      options: { redirectTo: window.location.origin + window.location.pathname },
    })

  return (
    <main className="app sign-in">
      <h1>Learning Tracker</h1>
      <button type="button" className="primary" onClick={signIn}>
        Sign in with Google
      </button>
    </main>
  )
}
