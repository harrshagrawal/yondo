'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/browser'
import { Btn, Card } from './ui'

export function useSession() {
  const [state, setState] = useState({ loading: true, session: null, access: null })
  useEffect(() => {
    const sb = supabase()
    const refresh = async (session) => {
      if (!session) return setState({ loading: false, session: null, access: null })
      const { data } = await sb.rpc('my_access')
      setState({ loading: false, session, access: data || {} })
    }
    sb.auth.getSession().then(({ data }) => refresh(data.session))
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => { setTimeout(() => refresh(session), 0) })
    return () => sub.subscription.unsubscribe()
  }, [])
  return { ...state, reload: async () => { const { data } = await supabase().rpc('my_access'); setState((s) => ({ ...s, access: data || {} })) } }
}

export function SignIn({ title, note, redirect }) {
  const [mode, setMode] = useState('in'); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg('')
    const sb = supabase(); const to = `${window.location.origin}${redirect}`
    let res
    if (mode === 'in') res = await sb.auth.signInWithPassword({ email, password })
    else if (mode === 'up') { res = await sb.auth.signUp({ email, password, options: { emailRedirectTo: to } }); if (!res.error && !res.data.session) { setMsg('Account created. We sent a confirmation link to your email (check spam too). Open it once, then come back to this page and sign in.'); setMode('in') } }
    else { res = await sb.auth.resetPasswordForEmail(email, { redirectTo: to }); if (!res.error) setMsg('If that email has an account, a reset link is on its way.') }
    setBusy(false); if (res.error) setMsg(res.error.message)
  }
  return (
    <div className="grid min-h-screen place-items-center p-5">
      <Card className="w-full max-w-sm p-6">
        <div className="flex items-center gap-2.5"><img src="/mascot/head.webp" alt="" className="h-9 w-9" /><span className="font-extrabold">Yondo Experiences</span></div>
        <h1 className="mt-5 text-xl font-extrabold">{title}</h1>{note ? <p className="mt-1 text-sm text-ink-soft">{note}</p> : null}
        <form onSubmit={submit} className="mt-5 grid gap-3">
          <div><label className="label" htmlFor="a-email">Email</label><input id="a-email" className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          {mode !== 'reset' ? <div><label className="label" htmlFor="a-pass">Password</label><input id="a-pass" className="field" type="password" required minLength={8} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} /></div> : null}
          {msg ? <p className="text-sm font-medium text-teal-deep" role="status">{msg}</p> : null}
          <button className="btn btn-primary" disabled={busy}>{mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create account' : 'Send reset link'}</button>
        </form>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {mode !== 'in' ? <button className="font-semibold text-teal-deep underline" onClick={() => setMode('in')}>Sign in</button> : null}
          {mode !== 'up' ? <button className="font-semibold text-teal-deep underline" onClick={() => setMode('up')}>Create an account</button> : null}
          {mode !== 'reset' ? <button className="font-semibold text-teal-deep underline" onClick={() => setMode('reset')}>Forgot password</button> : null}
        </div>
      </Card>
    </div>
  )
}

export function NewPassword() {
  const [show, setShow] = useState(false); const [p, setP] = useState(''); const [msg, setMsg] = useState('')
  useEffect(() => { if (window.location.hash.includes('type=recovery')) setShow(true); const { data } = supabase().auth.onAuthStateChange((e) => { if (e === 'PASSWORD_RECOVERY') setShow(true) }); return () => data.subscription.unsubscribe() }, [])
  if (!show) return null
  return (
    <Card className="mb-5 p-5"><h2 className="font-bold">Set a new password</h2>
      <div className="mt-3 flex gap-2"><input className="field max-w-xs" type="password" minLength={8} autoComplete="new-password" value={p} onChange={(e) => setP(e.target.value)} />
        <Btn kind="primary" onClick={async () => { const { error } = await supabase().auth.updateUser({ password: p }); setMsg(error?.message || 'Password updated'); if (!error) setShow(false) }}>Save password</Btn></div>
      {msg ? <p className="mt-2 text-sm">{msg}</p> : null}</Card>
  )
}
