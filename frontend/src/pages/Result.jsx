import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import DoctorSearch from '../parts/DoctorSearch.jsx'
import sample from '../sample.js'

const URGENCY = { routine: 'No rush', soon: 'Get this looked at soon', urgent: 'Get care today' }
const MATCH = { low: 'Weak match', medium: 'Possible match', high: 'Strong match' }
const SPREADS = { yes: 'Can spread to other people', no: "Doesn't spread to other people", sometimes: 'Sometimes spreads to other people' }
const LEVEL = { low: 1, medium: 2, high: 3 }

export default function Result({ sample: isSample, photo, user, doctorProps }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [scan, setScan] = useState(isSample ? sample : null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isSample) api(`/scans/${id}`).then((data) => setScan(data.scan)).catch((e) => setError(e.message))
  }, [id, isSample])

  async function remove() {
    if (!window.confirm('Delete this report? This cannot be undone.')) return
    try {
      await api(`/scans/${id}`, { method: 'DELETE' })
      navigate(user ? '/saved' : '/scan')
    } catch (e) {
      setError(e.message)
    }
  }

  if (!scan) return (
    <section className="page narrow">
      {error ? <><h1>We can't open this report</h1><p role="alert">{error}</p><Link className="btn" to="/scan">Scan a photo</Link></> : <p>Loading your report</p>}
    </section>
  )

  const { report, details } = scan
  const told = [details.symptoms, details.area, details.duration].filter(Boolean).join(', ')
  return (
    <article className="page report">
      <header>
        {photo?.id === id && id && <img src={photo.url} alt="The photo you scanned" />}
        <div>
          <h1>{isSample ? 'Sample report' : 'Your report'}</h1>
          <p className="lead">{report.summary}</p>
          {told && <p className="hint">You told us: {told}</p>}
        </div>
      </header>

      <section className={`urgency ${report.urgency}`}>
        <h2>{URGENCY[report.urgency]}</h2>
        <p>{report.urgency_reason}</p>
        <a href="#near">See who's nearby</a>
      </section>

      <div className="columns">
        <section>
          <h2>What it could be</h2>
          {report.conditions.length === 0 && <p>Nothing stood out in this photo.</p>}
          <ul className="conditions">
            {report.conditions.map((c) => (
              <li key={c.name}>
                <h3>{c.name}</h3>
                <p className="match"><span className="meter" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= LEVEL[c.match] ? 'on' : ''} />)}</span>{MATCH[c.match]}</p>
                <p>{c.why}</p>
                <p className="hint">{SPREADS[c.contagious]}</p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>What you can do now</h2>
          {report.self_care.length ? <ul>{report.self_care.map((s) => <li key={s}>{s}</li>)}</ul> : <p>No home steps suggested. Ask a clinician what to do next.</p>}
          {!['unknown', 'none'].includes(report.severity) && <p>It looks <strong>{report.severity}</strong> in this photo.</p>}
        </section>
      </div>

      <p className="note">An AI wrote this from one photo, and it can be wrong. Only a clinician can tell you what this is.</p>
      {error && <p className="error" role="alert">{error}</p>}
      {!isSample && !scan.saved && <p className="note save">This report disappears in 24 hours. <Link to="/signup">Create an account to keep it</Link> or <Link to="/login">log in</Link>.</p>}
      <section className="near" id="near">
        <h2>Dermatologists near you</h2>
        <DoctorSearch {...doctorProps} />
      </section>
      <div className="actions">
        <Link className="btn" to="/scan">{isSample ? 'Scan a photo' : 'Scan another photo'}</Link>
        {!isSample && <button className="btn quiet" onClick={remove}>Delete this report</button>}
      </div>
    </article>
  )
}
