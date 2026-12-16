import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api.js'
import DoctorCards from '../parts/DoctorCards.jsx'

const URGENCY = { routine: 'No rush', soon: 'See someone soon', urgent: 'Get care today' }

export default function Saved({ user, logOut, savedDoctors, onSave }) {
  const [scans, setScans] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) api('/scans').then((data) => setScans(data.scans)).catch((e) => setError(e.message))
  }, [user])

  async function deleteAccount() {
    if (!window.confirm('Delete your account and everything you saved? This cannot be undone.')) return
    try {
      await api('/auth/account', { method: 'DELETE' })
      window.location.assign('/')
    } catch (e) {
      setError(e.message)
    }
  }

  if (user === null) return <Navigate to="/login" replace />
  return (
    <section className="page">
      <h1>Saved</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <h2>Your reports</h2>
      {!scans && !error && <p>Loading your reports</p>}
      {scans?.length === 0 && <><p>Your reports will show up here after your first scan.</p><Link className="btn" to="/scan">Scan a photo</Link></>}
      {scans?.length > 0 && (
        <ul className="history">
          {scans.map((s) => (
            <li key={s.id}>
              <Link to={`/scans/${s.id}`}>
                <time dateTime={s.created_at}>{new Date(s.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time>
                <strong>{s.report.conditions[0]?.name || 'Nothing stood out'}</strong>
                <span>{s.details.area}</span>
                <span className={`tag ${s.report.urgency}`}>{URGENCY[s.report.urgency]}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <h2>Your doctors</h2>
      {savedDoctors.length
        ? <DoctorCards doctors={savedDoctors} savedDoctors={savedDoctors} onSave={onSave} />
        : <><p>Save a dermatologist to find their number here.</p><Link className="btn quiet" to="/doctors">Find a dermatologist</Link></>}
      {user && <p className="account">Signed in as {user.email}. <button className="link" onClick={logOut}>Log out</button> <button className="link danger" onClick={deleteAccount}>Delete my account</button></p>}
    </section>
  )
}
