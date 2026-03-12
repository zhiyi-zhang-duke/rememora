import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AppFrame } from '../components/AppFrame'
import { useAuth } from '../context/AuthContext'

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      <path
        fill="#EA4335"
        d="M12.24 10.285v3.821h5.445c-.228 1.234-.935 2.28-1.993 2.982l3.225 2.5c1.879-1.733 2.963-4.282 2.963-7.303 0-.707-.063-1.389-.18-2.045z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.965-.894 6.62-2.412l-3.225-2.5c-.894.6-2.038.955-3.395.955-2.607 0-4.817-1.76-5.607-4.125H3.06v2.59A9.997 9.997 0 0 0 12 22z"
      />
      <path
        fill="#4A90E2"
        d="M6.393 13.918A5.997 5.997 0 0 1 6.08 12c0-.666.114-1.314.313-1.918V7.492H3.06A9.997 9.997 0 0 0 2 12c0 1.611.384 3.134 1.06 4.508z"
      />
      <path
        fill="#FBBC05"
        d="M12 5.957c1.467 0 2.782.504 3.818 1.493l2.864-2.864C16.96 2.986 14.695 2 12 2A9.997 9.997 0 0 0 3.06 7.492l3.333 2.59C7.183 7.717 9.393 5.957 12 5.957z"
      />
    </svg>
  )
}

export function AuthPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, signup, loginWithGoogle, authMode } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const redirectTo = (location.state as { redirectTo?: string } | null)?.redirectTo ?? '/home'
  const showDemoBypass =
    authMode === 'demo' &&
    new URLSearchParams(location.search).get('mode') === 'demo'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')

    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        await signup(email, password)
      }
      navigate(redirectTo, { replace: true })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to authenticate.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDemoEntry() {
    setBusy(true)
    setError('')

    try {
      await login('demo@rememora.local', 'demo-mode')
      navigate('/home', { replace: true })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to open demo mode.')
    } finally {
      setBusy(false)
    }
  }

  async function handleGoogleLogin() {
    setBusy(true)
    setError('')

    try {
      await loginWithGoogle()
      navigate(redirectTo, { replace: true })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to sign in with Google.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AppFrame>
      <div className="grid min-h-[calc(100vh-9rem)] gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <section className="rounded-[2rem] border border-[var(--line)] bg-[linear-gradient(135deg,rgba(255,246,218,0.88),rgba(245,221,201,0.78))] p-8 shadow-[var(--shadow)]">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
            Memorization workflow
          </p>
          <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight sm:text-5xl">
            Recall the text before the text appears.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[var(--muted)]">
            Rememora keeps your prompt visible, then lets you swipe through five hint stages.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ['Collect', 'Save titled passages with preserved line breaks.'],
              ['Practice', 'Swipe between blank, counts, initials, keywords, and full text.'],
              ['Repeat', 'Run short sessions on desktop now, mobile first when ready.'],
            ].map(([title, body]) => (
              <div key={title} className="rounded-[1.5rem] border border-[var(--line)] bg-white/70 p-4">
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[2rem] border border-[var(--line)] bg-[var(--paper-strong)] p-6 shadow-[var(--shadow)] sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
                {authMode === 'demo' ? 'Demo mode' : 'Firebase auth'}
              </p>
              <h2 className="mt-2 text-3xl font-semibold">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
            </div>
            <button
              type="button"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
              onClick={() => setMode((current) => (current === 'login' ? 'signup' : 'login'))}
            >
              {mode === 'login' ? 'Need an account?' : 'Already registered?'}
            </button>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-2xl border border-[var(--line)] bg-white/80 px-4 py-3 outline-none focus:border-[var(--accent)]"
                placeholder="you@example.com"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Password</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-[var(--line)] bg-white/80 px-4 py-3 outline-none focus:border-[var(--accent)]"
                placeholder="At least 6 characters"
              />
            </label>

            {error ? <p className="text-sm text-[var(--accent-deep)]">{error}</p> : null}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-70"
            >
              {busy ? 'Working…' : mode === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>

          {authMode === 'firebase' ? (
            <>
              <div className="mt-5 flex items-center gap-3 text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                <span className="h-px flex-1 bg-[var(--line)]" />
                <span>Or continue with</span>
                <span className="h-px flex-1 bg-[var(--line)]" />
              </div>
              <button
                type="button"
                className="mt-5 flex w-full items-center justify-center gap-3 rounded-full border border-[var(--line)] bg-white/90 px-5 py-3 text-sm font-semibold disabled:opacity-70"
                onClick={() => void handleGoogleLogin()}
                disabled={busy}
              >
                <GoogleIcon />
                Google
              </button>
            </>
          ) : null}

          <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
            {authMode === 'demo'
              ? 'Firebase environment variables are not set, so this runs in local demo mode with data stored in your browser.'
              : 'Firebase is configured. Email/password, Google sign-in, and passage data will use your project settings.'}
          </p>
          {showDemoBypass ? (
            <button
              type="button"
              className="mt-5 w-full rounded-full border border-[var(--line)] bg-white/80 px-5 py-3 text-sm font-semibold"
              onClick={() => void handleDemoEntry()}
              disabled={busy}
            >
              Continue with demo passages
            </button>
          ) : null}
        </section>
      </div>
    </AppFrame>
  )
}
