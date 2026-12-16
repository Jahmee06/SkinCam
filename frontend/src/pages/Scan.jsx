import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

const SYMPTOMS = ['Itching', 'Redness', 'Dry or flaky', 'Swelling', 'Blisters', 'Burning', 'Pain', 'Oozing', 'Color change']
const AREAS = ['Face', 'Scalp', 'Neck', 'Arms', 'Hands', 'Torso', 'Back', 'Legs', 'Feet']
const DURATIONS = ['Days', 'Weeks', 'Months', 'Years']
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

function Choices({ legend, name, options, type = 'checkbox' }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="chips">
        {options.map((option) => (
          <label key={option}><input type={type} name={name} value={option} /><span>{option}</span></label>
        ))}
      </div>
    </fieldset>
  )
}

export default function Scan({ setPhoto }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const picker = useRef()
  const camera = useRef()
  const alert = useRef()
  const navigate = useNavigate()

  useEffect(() => { if (error) alert.current?.scrollIntoView({ block: 'center' }) }, [error])

  function choose(next) {
    if (!next) return
    if (!TYPES.includes(next.type)) return setError('Use a JPG, PNG or WebP photo.')
    if (next.size > 10 * 1024 * 1024) return setError('That photo is over 10 MB. Choose a smaller one.')
    setError('')
    setFile(next)
    setPreview(URL.createObjectURL(next))
  }

  async function submit(event) {
    event.preventDefault()
    if (!file) return setError('Add a photo first.')
    const form = new FormData(event.currentTarget)
    form.set('photo', file)
    setError('')
    setBusy(true)
    try {
      const { scan } = await api('/scans', { method: 'POST', form })
      if (!scan.id) {
        setError(scan.report.summary || "We couldn't read that photo. Try a closer, brighter one.")
        setBusy(false)
        return
      }
      setPhoto({ id: scan.id, url: preview })
      navigate(`/scans/${scan.id}`)
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <form className="page scan" onSubmit={submit}>
      <div>
        <h1>Scan a photo</h1>
        <p className="lead">Get close, use daylight, and keep the area in focus.</p>
        <button
          type="button" disabled={busy} onClick={() => picker.current.click()}
          className={`drop ${dragging ? 'over' : ''} ${busy ? 'busy' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); if (!busy) choose(e.dataTransfer.files[0]) }}
        >
          {preview ? <img src={preview} alt="The photo you chose. Press to change it." /> : <span>Add a photo</span>}
        </button>
        <div className="actions">
          <button type="button" className="btn quiet" disabled={busy} onClick={() => picker.current.click()}>{file ? 'Change photo' : 'Choose a photo'}</button>
          <button type="button" className="btn quiet camera" disabled={busy} onClick={() => camera.current.click()}>Use camera</button>
        </div>
        <input ref={picker} hidden type="file" accept={TYPES.join(',')} onChange={(e) => choose(e.target.files[0])} />
        <input ref={camera} hidden type="file" accept={TYPES.join(',')} capture="environment" onChange={(e) => choose(e.target.files[0])} />
      </div>
      {!file && error && <p className="error" role="alert" ref={alert}>{error}</p>}
      {file && <div className="notes">
        <h2>Add what you've noticed</h2>
        <p>All optional, but it helps.</p>
        <Choices legend="Symptoms" name="symptoms" options={SYMPTOMS} />
        <Choices legend="Where is it?" name="area" options={AREAS} />
        <Choices legend="How long have you had it?" name="duration" options={DURATIONS} type="radio" />
        <label className="agree">
          <input type="checkbox" required />
          <span>I understand this isn't a diagnosis, and that my photo is sent to Anthropic's Claude AI to be analyzed. <Link to="/privacy">How your photo is handled</Link></span>
        </label>
        {error && <p className="error" role="alert" ref={alert}>{error}</p>}
        <button className="btn wide" disabled={busy}>{busy ? 'Scanning your photo' : 'Scan this photo'}</button>
        <p className="hint" role="status">{busy ? 'This can take up to a minute. Keep this page open.' : ''}</p>
      </div>}
    </form>
  )
}
