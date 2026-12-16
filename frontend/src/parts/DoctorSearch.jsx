import { useState } from 'react'
import { api } from '../api.js'
import DoctorCards from './DoctorCards.jsx'

// Used on the Doctors page and at the end of every report.
export default function DoctorSearch({ zip, setZip, savedDoctors, onSave }) {
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function search(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { doctors } = await api(`/doctors?zip=${encodeURIComponent(zip)}`)
      setResult({ doctors, zip })
    } catch (e) {
      setResult(null)
      setError(e.message)
    }
    setBusy(false)
  }

  return (
    <div className="doctor-search">
      <form className="zip" onSubmit={search}>
        <label htmlFor="zip">Your ZIP code</label>
        <input id="zip" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{5}" maxLength="5" required title="5 digits, like 32816" value={zip} onChange={(e) => setZip(e.target.value)} />
        <button className="btn" disabled={busy}>{busy ? 'Searching' : 'Search'}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <p role="status">{result && (result.doctors.length
        ? `${result.doctors.length} dermatologists around ${result.zip}. Closest ZIP codes first.`
        : `No dermatologists listed around ${result.zip}. Try a nearby ZIP code.`)}</p>
      {result?.doctors.length > 0 && (
        <>
          <DoctorCards doctors={result.doctors} savedDoctors={savedDoctors} onSave={onSave} />
          <p className="note">These come from the national provider registry and can be out of date. SkinCam doesn't recommend anyone in particular.</p>
        </>
      )}
    </div>
  )
}
