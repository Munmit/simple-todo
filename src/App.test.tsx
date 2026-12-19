import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

type Listener = (event: string, session: unknown) => void
const auth = vi.hoisted(() => ({
  session: null as unknown,
  listener: null as null | ((event: string, session: unknown) => void),
}))

vi.mock('./lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(async () => ({ data: { session: auth.session } })),
      onAuthStateChange: vi.fn((cb: Listener) => {
        auth.listener = cb
        return { data: { subscription: { unsubscribe: vi.fn() } } }
      }),
      signInWithOAuth: vi.fn(async () => ({})),
      signOut: vi.fn(async () => {
        auth.session = null
        auth.listener?.('SIGNED_OUT', null)
      }),
    },
  },
}))

vi.mock('./data/topics', () => ({
  loadTopics: vi.fn(async () => [{ id: 't1', name: 'TypeScript', created_at: '2026-12-19T00:00:00Z', steps: [] }]),
}))

const { supabase } = await import('./lib/supabase')
const { default: App } = await import('./App')

afterEach(() => {
  cleanup()
  auth.session = null
})

describe('App', () => {
  it('REQ-01: signed out, shows only the sign-in screen', async () => {
    render(<App />)
    expect(await screen.findByRole('button', { name: 'Sign in with Google' })).toBeInTheDocument()
    expect(screen.queryByText('TypeScript')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
  })

  it('REQ-02: choosing sign-in starts Google sign-in', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(await screen.findByRole('button', { name: 'Sign in with Google' }))
    expect(supabase.auth.signInWithOAuth).toHaveBeenCalledWith(expect.objectContaining({ provider: 'google' }))
  })

  it('REQ-03, REQ-04: signed in shows the topics; signing out removes them and shows sign-in', async () => {
    auth.session = { user: { id: 'u1' } }
    const user = userEvent.setup()
    render(<App />)
    expect(await screen.findByText('TypeScript')).toBeInTheDocument()
    await act(() => user.click(screen.getByRole('button', { name: 'Sign out' })))
    expect(screen.queryByText('TypeScript')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in with Google' })).toBeInTheDocument()
  })
})
