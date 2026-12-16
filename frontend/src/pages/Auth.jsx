import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Auth({ signup, setUser }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function submit(event) {
    event.preventDefault()
    const json = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      const { user } = await api(signup ? '/auth/register' : '/auth/login', { method: 'POST', json })
      setUser(user)
      navigate('/saved')
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <section className="page narrow">
      <h1>{signup ? 'Create an account' : 'Log in'}</h1>
      <p className="lead">{signup ? 'Keep your reports and look back at them later.' : 'See the reports you saved.'}</p>
      <form className="stack" onSubmit={submit}>
        {signup && <label>First name<input name="first_name" autoComplete="given-name" maxLength="60" required /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : undefined} required />
          {signup && <span className="hint">At least 8 characters</span>}</label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn wide" disabled={busy}>{signup ? 'Create account' : 'Log in'}</button>
      </form>
      <p>{signup ? <>Have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/signup">Create an account</Link></>}</p>
    </section>
  )
}
